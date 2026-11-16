"""Package one real W05 Playwright run without changing its outcome.

Usage: python package_w05_evidence.py --run-id ID --round 1
       python package_w05_evidence.py --run-id ID --round 1 --development
"""

from __future__ import annotations

import argparse
import hashlib
import html
import json
import re
import shutil
import subprocess
import zipfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
WEB = ROOT.parent / "pbl6" / "Wolfari-web"
TZ = timezone(timedelta(hours=7))
SECRET_KEYS = {"password", "access_token", "refresh_token", "csrf_token", "authorization", "cookie", "set-cookie", "x-csrf-token", "csrf"}


def digest(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def scrub_text(raw: str) -> str:
    raw = re.sub(r"(?:D1|W0[1-5])-[0-9a-f-]{36}-9!", "[REDACTED_TEST_PASSWORD]", raw, flags=re.I)
    raw = re.sub(r"([?&](?:token|code)=)[A-Za-z0-9._~%-]+", r"\1[REDACTED]", raw, flags=re.I)
    raw = re.sub(r"Bearer [A-Za-z0-9._~%+-]+", "Bearer [REDACTED]", raw, flags=re.I)
    raw = re.sub(r"\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b", "[REDACTED_TOKEN]", raw)
    raw = re.sub(r"\b(?:123456789|987654321)\b", "[REDACTED_TEST_ACCOUNT]", raw)
    return raw


def scrub(value, context: str = ""):
    if isinstance(value, dict):
        named_secret = str(value.get("name", "")).lower() in SECRET_KEYS
        cookie_context = context.lower() in {"cookies", "cookie"}
        return {
            key: "[REDACTED]" if key.lower() in SECRET_KEYS or (key == "value" and (named_secret or cookie_context))
            else scrub(item, key if key.lower() == "cookies" else context)
            for key, item in value.items()
        }
    if isinstance(value, list):
        return [scrub(item, context) for item in value]
    if isinstance(value, str):
        safe = scrub_text(value)
        if safe.lstrip().startswith(("{", "[")):
            try:
                return json.dumps(scrub(json.loads(safe)), ensure_ascii=False, separators=(",", ":"))
            except (ValueError, RecursionError):
                pass
        return safe
    return value


def safe_bytes(raw: bytes) -> bytes:
    if raw.startswith((b"\xff\xfe", b"\xfe\xff")):
        raw = raw.decode("utf-16").encode("utf-8")
    if b"\0" in raw:
        return raw
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError:
        return raw
    try:
        value = json.loads(text)
        return (json.dumps(scrub(value), ensure_ascii=False, indent=2) + "\n").encode("utf-8")
    except ValueError:
        lines = text.splitlines(keepends=True)
        output = []
        for line in lines:
            try:
                output.append(json.dumps(scrub(json.loads(line)), ensure_ascii=False, separators=(",", ":")) + "\n")
            except ValueError:
                output.append(scrub_text(line))
        return "".join(output).encode("utf-8")


def sanitize_zip(source: Path, target: Path) -> dict:
    changed = 0
    remaining = {"passwordPatterns": 0, "jwtPatterns": 0, "unredactedBearer": 0}
    with zipfile.ZipFile(source) as before, zipfile.ZipFile(target, "w", compression=zipfile.ZIP_DEFLATED) as after:
        for info in before.infolist():
            raw = before.read(info.filename)
            safe = safe_bytes(raw)
            changed += safe != raw
            after.writestr(info, safe)
    with zipfile.ZipFile(target) as check:
        if check.testzip() is not None:
            raise RuntimeError("Packaged trace ZIP integrity check failed")
        for info in check.infolist():
            try:
                text = check.read(info.filename).decode("utf-8")
            except UnicodeDecodeError:
                continue
            remaining["passwordPatterns"] += len(re.findall(r"(?:D1|W0[1-5])-[0-9a-f-]{36}-9!", text, re.I))
            remaining["jwtPatterns"] += len(re.findall(r"\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b", text))
            remaining["unredactedBearer"] += len(re.findall(r"Bearer [A-Za-z0-9._~%+-]+", text, re.I))
    return {"textEntriesChanged": changed, "zipIntegrity": "passed", "binaryImagesUnchanged": True, "sensitivePatternsRemaining": remaining}


def time_local(raw: str | None) -> str:
    if not raw:
        return "Chưa ghi nhận"
    return datetime.fromisoformat(raw.replace("Z", "+00:00")).astimezone(TZ).strftime("%d/%m/%Y %H:%M:%S +07:00")


def specs(suites):
    for suite in suites:
        yield from suite.get("specs", [])
        yield from specs(suite.get("suites", []))


def video_check(path: Path, expected_size=None) -> dict:
    candidates = list((Path.home() / "AppData/Local/ms-playwright").glob("ffmpeg-*/ffmpeg-win64.exe"))
    binary = shutil.which("ffmpeg") or (str(sorted(candidates)[-1]) if candidates else None)
    if not binary:
        return {"status": "not-checked", "reason": "ffmpeg unavailable", "bytes": path.stat().st_size}
    metadata = subprocess.run([binary, "-hide_banner", "-i", str(path)], capture_output=True, text=True, timeout=15)
    duration = re.search(r"Duration: ([0-9:.]+)", metadata.stderr)
    size = re.search(r"Video:[^\r\n]*?\b([0-9]{2,5})x([0-9]{2,5})\b", metadata.stderr)
    width, height = (int(size.group(1)), int(size.group(2))) if size else (None, None)
    duration_value = duration.group(1) if duration else None
    duration_seconds = sum(float(part) * multiplier for part, multiplier in zip(duration_value.split(":"), [3600, 60, 1])) if duration_value else 0
    # Playwright's small ffmpeg build has no null muxer, but it does support
    # VP9 decoding and PNG/image2. Decode every frame into Windows' NUL sink.
    result = subprocess.run([binary, "-v", "error", "-xerror", "-i", str(path), "-progress", "pipe:1", "-f", "image2", "-c:v", "png", "-compression_level", "0", "-update", "1", "-y", "NUL"], capture_output=True, text=True, timeout=120)
    frames = re.findall(r"^frame=([0-9]+)$", result.stdout, re.M)
    decoded_frames = int(frames[-1]) if frames else 0
    valid = result.returncode == 0 and not result.stderr.strip() and duration_seconds > 0 and decoded_frames > 0 and (expected_size is None or (width, height) == expected_size)
    return {"status": "passed" if valid else "failed", "method": "ffmpeg -xerror full frame decode via uncompressed PNG/image2 to NUL", "duration": duration_value, "durationSeconds": duration_seconds, "width": width, "height": height, "decodedFrames": decoded_frames, "decoderErrors": bool(result.stderr.strip()), "exitCode": result.returncode, "bytes": path.stat().st_size, "decoder": Path(binary).name}


def render_fault_log(destination: Path, round_number: int) -> None:
    source = destination / "run" / f"W05-R{round_number}-fault.json"
    if not source.is_file():
        return
    fault = json.loads(source.read_text(encoding="utf-8"))
    rows = [("Run / round", f"W05 / R{round_number}"), ("Thời điểm", time_local(fault.get("at"))), ("Trip ID", fault["tripId"]), ("Request", f"{fault['method']} {fault['path']}"), ("Backend response", f"HTTP {fault['serverStatus']}"), ("Sau response backend", f"route.abort('{fault['injectedError']}')"), ("Số lần fault injection", str(fault["injectedCount"])), ("Contribution ID", fault["contributionId"]), ("Nguồn", source.name)]
    markup = """<!doctype html><html lang="vi"><meta charset="utf-8"><style>body{margin:0;background:#f1f5f9;color:#172033;font-family:Segoe UI,Arial,sans-serif}main{margin:48px;padding:38px;background:white;border:1px solid #cbd5e1;border-radius:12px}h1{font-size:30px;margin:0 0 14px}p{font-size:17px;line-height:1.6;color:#334155}table{border-collapse:collapse;width:100%;margin:24px 0;font-size:17px}td{padding:14px;border-bottom:1px solid #e2e8f0;overflow-wrap:anywhere}td:first-child{width:240px;font-weight:600}small{color:#475569;font-size:15px}</style><main><h1>W05 · Nhật ký fault injection</h1><p>Ảnh trích nhật ký kiểm thử đã lọc dữ liệu nhạy cảm; <b>không phải ảnh giao diện ứng dụng</b>. Backend trả thành công trước khi test cố ý cắt response gửi về trình duyệt.</p><table>"""
    markup += "".join(f"<tr><td>{html.escape(label)}</td><td>{html.escape(value)}</td></tr>" for label, value in rows)
    markup += "</table><small>Nguồn dữ liệu: JSON được ghi bởi Playwright trong lần chạy thật. connectionreset là điều kiện kiểm thử chủ động, không tự là lỗi sản phẩm.</small></main></html>"
    output = destination / "run/fault-log.html"
    output.write_text(markup, encoding="utf-8")
    screenshot = destination / "screenshots/08_fault_trace.png"
    script = "const {chromium}=require('@playwright/test'); (async()=>{const b=await chromium.launch({headless:true}); const p=await b.newPage({viewport:{width:1440,height:1000}}); await p.goto(require('node:url').pathToFileURL(process.argv[1]).href); await p.screenshot({path:process.argv[2],fullPage:true}); await b.close();})().catch(e=>{console.error(e.message);process.exit(1)});"
    subprocess.run(["node", "-e", script, str(output.resolve()), str(screenshot.resolve())], cwd=WEB, check=True, timeout=45, capture_output=True)


def order_checkpoint_links(destination: Path):
    manifest = destination / "manifest.md"
    text = manifest.read_text(encoding="utf-8")
    start = text.index("## Ảnh checkpoint")
    end = text.index("## Trace và truy vết", start)
    links = [f"- [{file.stem}](screenshots/{file.name})" for file in sorted((destination / "screenshots").glob("*.png"), key=lambda item: item.stat().st_mtime_ns)]
    text = text[:start] + "## Ảnh checkpoint\n\nThứ tự dưới đây theo thời điểm ảnh được ghi trong lần chạy; ảnh nhật ký được tạo sau từ JSON gốc.\n\n" + "\n".join(links) + "\n\n" + text[end:]
    manifest.write_text(text, encoding="utf-8")


def update_overview():
    base = ROOT / "evidence/W05"
    rounds = []
    for number in [1, 2, 3]:
        directory = base / f"R{number}"
        integrity = directory / "run/artifact-integrity.json"
        summary = directory / "run" / f"W05-R{number}-summary.json"
        if integrity.is_file():
            rounds.append((number, json.loads(integrity.read_text(encoding="utf-8")), json.loads(summary.read_text(encoding="utf-8")) if summary.is_file() else None))
    if not rounds:
        return
    if len({metadata['tripId'] for _, metadata, _ in rounds}) != len(rounds):
        raise RuntimeError("Official rounds unexpectedly share a Trip ID")
    lines = ["# W05 — Kết quả kiểm thử khôi phục và chống ghi nhận trùng", "", "W05 kiểm tra mất response sau khi backend xác nhận khoản đóng, khôi phục trên Web và phát lại đúng request mà không cộng tiền lần hai. Mỗi round dùng Trip/quỹ TEST riêng và thực hiện đủ các bước gốc. Một mã W05 được giữ xuyên suốt ba round.", "", "- Requirement: FR-FIN-02 · FR-TR-11 · phần liên quan AT-18.", "- Phương pháp: Playwright Test / Chromium, Web thật nối Gateway/backend cô lập; các snapshot GET dùng để đối soát chỉ đọc.", "- Tester phụ trách: Nguyễn Thị Trang. Owner A, Holder B, Editor C (người đóng C), Member D là các tài khoản test; thao tác được Playwright tự động thực hiện.", "- Dữ liệu: quỹ OPEN; C 200.000 VND TRANSFER_REPORTED, D 300.000 VND PENDING; trước fault injection số dư 0 và ledger 0. Các thao tác báo chuyển/xác nhận dùng dữ liệu TEST, không chuyển tiền thật."]
    if any(number == 1 and metadata["reportedStatus"] == "Passed" for number, metadata, _ in rounds):
        lines.append("- Phương án B: Round 1 không phát hiện lỗi sản phẩm; Round 2/3 chạy đầy đủ case gốc với biến thể bổ sung, không phải retest sau sửa sản phẩm.")
    if len(rounds) == 3 and len({metadata['runId'] for _, metadata, _ in rounds}) == 1:
        lines.append("- Ba round chạy tuần tự trong cùng một stack cô lập; mỗi round có Trip/tài khoản riêng và Trip ID khác nhau.")
    lines += ["", "| Round | Run ID | Ngày giờ +07:00 | Kết quả | Video | Ảnh / trace |", "|---|---|---|---|---:|---|"]
    for number, metadata, summary in rounds:
        lines.append(f"| [Round {number}](R{number}/manifest.md) | `{metadata['runId']}` | {metadata['startedAtLocal']} | **{metadata['reportedStatus']}** | {len(metadata['videoValidation'])} | [Mở minh chứng](R{number}/manifest.md) |")
    if len(rounds) == 3 and all(metadata["reportedStatus"] == "Passed" for _, metadata, _ in rounds):
        lines += ["", "**Kết luận cuối W05: Passed** theo lượt hoàn tất mới nhất của từng round. R1/R2 đạt trong run chung có tổng 2 Passed và 1 Failed; R3 được chạy lại riêng sau sửa điều phối điều hướng của harness và đạt. Lịch sử Failed được giữ ở phần dưới; không ghi bộ chạy trước thành 3/3 Passed."]
    for number, metadata, summary in rounds:
        lines += ["", f"## ROUND {number} — TD-W05-R{number}", "", "**Phương pháp:** Thực thi đầy đủ W05 trên fixture mới, có video từng vai trò, ảnh tại checkpoint, trace và đối soát backend.", "", f"**Trip ID:** `{metadata['tripId']}`.", "", "**Kết quả:**", ""]
        if summary:
            translation = {"E1": "Sau HTTP 200 từ backend, test cắt response đúng một lần bằng connectionreset. Web hiển thị chưa xác nhận được kết quả và có nút Kiểm tra lại kết quả.", "E2": "Sau recovery, C CONFIRMED; số dư 200.000 VND; đúng một IN 200.000 VND của C.", "E3": "D báo chuyển và B xác nhận; C/D đều CONFIRMED, quỹ OPEN, số dư 500.000 VND.", "E4": "Đúng hai bút toán IN riêng biệt: 200.000 và 300.000 VND, gắn đúng hai Contribution ID.", "E5": "Phát lại request của C từ phiên Web Holder với cùng nội dung và Idempotency-Key nhận HTTP 200; biên nhận gốc, Ledger ID và số dư 500.000 VND không đổi."}
            lines += [f"- {key}: {translation[key]}" for key in summary["actual"]]
            variant = {1: "Baseline: mất response sau HTTP 200, recovery, xử lý D rồi replay.", 2: "Sau toàn bộ case, mở context Holder mới, đăng nhập lại và đọc C/D, ledger, số dư; dữ liệu giữ nguyên.", 3: "Reload bổ sung trước recovery; sau replay rời trang rồi mở lại quỹ; Ledger ID và số dư giữ nguyên."}[number]
            lines += ["", f"**Biến thể:** {variant}", "", f"**Kết luận:** {metadata['reportedStatus']} — E1–E5 đã có assertion và bằng chứng. Không phát hiện lỗi sản phẩm trong phạm vi lần chạy này."]
        else:
            lines += ["Chưa có summary E1–E5 hoàn chỉnh; xem kết quả Playwright và checkpoint để xác định bước dừng. Không suy ra Passed từ trạng thái các snapshot riêng lẻ."]
        lines += ["", f"**Bằng chứng:** [manifest Round {number}](R{number}/manifest.md), [JSON kết quả](R{number}/run/results.json), [SHA-256 và kiểm tra video](R{number}/run/artifact-integrity.json)."]
    lines += ["", "## Ghi nhận lần hoàn thiện harness", "", "[Lần 20261108205234-5ff73941](development/20261108205234-5ff73941/manifest.md) dừng ở replay HTTP 401 vì test chưa gửi Authorization. E1–E4 đã tới C/D CONFIRMED, 500.000 VND, hai IN; E5 chưa hoàn tất. Đã sửa lệnh replay trong harness và chạy các round chính thức trên fixture mới. Lần này được giữ riêng, không tính thành lỗi sản phẩm hoặc thay thế Round 1.", ""]
    for preliminary in sorted((base / "preliminary").glob("*/manifest.md")):
        relative = preliminary.relative_to(base).as_posix()
        lines.append(f"- [Lần chạy sơ bộ {preliminary.parent.name}]({relative}): assertion nghiệp vụ đạt; ảnh số dư/ledger chưa bao quát đủ các dòng sổ. Các round chính thức bổ sung ảnh số dư riêng và cuộn tới dòng ledger cuối.")
    for attempt in sorted((base / "attempts").glob("*/manifest.md")):
        relative = attempt.relative_to(base).as_posix()
        lines.append(f"- [Lịch sử {attempt.parent.name}]({relative}): R3 Failed ở biến thể mở lại trang sau khi E1–E5 đã hoàn tất; điều hướng kế tiếp hủy session refresh. Đã bổ sung chờ business read của trang tổng quan trước khi mở lại quỹ, rồi chạy lại R3 trên fixture mới. Không sửa mã sản phẩm; lịch sử Failed vẫn được giữ.")
    lines += ["", "## Chạy lại", "", "Mở PowerShell trong `D:\\Study\\HK7\\pbl6\\Wolfari-web`. Lệnh tạo run và fixture mới:", "", "```powershell", "$env:WOLFARI_W05_ROUND = 'all'", "node scripts/demo1-e2e.mjs --runtime=preview '--grep=REPORT-WEB W05 R[123] headed'", "```", "", "Chạy riêng Round 3:", "", "```powershell", "$env:WOLFARI_W05_ROUND = '3'", "node scripts/demo1-e2e.mjs --runtime=preview '--grep=REPORT-WEB W05 R3 headed'", "```", "", "Source chính xác của từng round đã được lưu trong `Rn/run/w05-headed.spec.mjs`; SHA-256 nằm trong manifest và artifact-integrity.json. R1/R2 giữ source trước thay đổi chờ điều hướng; R3 chạy lại dùng source sau thay đổi đó."]
    lines += ["", "| Round | SHA-256 source test | Bản lưu |", "|---|---|---|"]
    for number, metadata, _ in rounds:
        lines.append(f"| R{number} | `{metadata['testSourceSha256']}` | [Source R{number}](R{number}/run/w05-headed.spec.mjs) |")
    lines += ["", "Video Playwright ghi nội dung trang Web. Ảnh `08_fault_trace.png` là ảnh trích từ nhật ký JSON đã lọc dữ liệu nhạy cảm và được ghi rõ không phải giao diện ứng dụng. Tên test kế thừa hậu tố `headed` từ W02; cấu hình chạy thực tế là headless và được ghi trong từng manifest.", ""]
    (base / "README.md").write_text("\n".join(lines), encoding="utf-8")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--run-id", required=True)
    parser.add_argument("--round", type=int, required=True, choices=[1, 2, 3])
    parser.add_argument("--runtime", choices=["dev", "preview"], default="preview")
    parser.add_argument("--development", action="store_true")
    parser.add_argument("--preliminary", action="store_true", help="Business run with incomplete visual checkpoints; keep outside official rounds")
    parser.add_argument("--attempt", action="store_true", help="Archive the incomplete R3 navigation variant separately")
    parser.add_argument("--resume", action="store_true", help="Resume this same run's incomplete package, only when no manifest exists")
    parser.add_argument("--spec-sha256", help="Verified frozen test-source hash for this official run")
    parser.add_argument("--spec-source", type=Path, help="Immutable copy of the exact test source captured for this run")
    parser.add_argument("--harness-log", type=Path, help="Completed harness console log to preserve as sanitized UTF-8")
    args = parser.parse_args()
    if sum([args.development, args.preliminary, args.attempt]) > 1:
        parser.error("Choose at most one historical-run classification")
    official = not (args.development or args.preliminary or args.attempt)
    if not re.fullmatch(r"\d{14}-[0-9a-f]{8}", args.run_id):
        parser.error("Invalid run ID")
    spec_source = args.spec_source or WEB / "tests/e2e-demo1/w05-headed.spec.mjs"
    if args.spec_sha256 and digest(spec_source) != args.spec_sha256.lower():
        raise RuntimeError("Current test source differs from verified frozen run hash")
    source_root = WEB / "test-results/demo1" / args.run_id
    runtime_dir = source_root / args.runtime
    candidates = [path.parent for path in runtime_dir.rglob(f"W05-R{args.round}-summary.json")]
    if not candidates:
        candidates = [path for path in runtime_dir.iterdir() if path.is_dir() and f"W05-R{args.round}-" in path.name]
    if len(candidates) != 1:
        raise RuntimeError(f"Expected one W05 R{args.round} source directory, got {len(candidates)}")
    source = candidates[0]
    destination = ROOT / "evidence/W05" / (f"development/{args.run_id}" if args.development else f"preliminary/{args.run_id}" if args.preliminary else f"attempts/R{args.round}-{args.run_id}" if args.attempt else f"R{args.round}")
    if destination.exists():
        partial_snapshot = destination / "run/snapshot.json"
        if not args.resume or (destination / "manifest.md").exists() or not partial_snapshot.is_file() or json.loads(partial_snapshot.read_text(encoding="utf-8"))["runId"] != args.run_id:
            raise RuntimeError("Destination already exists; completed evidence or another run is never overwritten")
    for name in ["run", "screenshots", "videos", "traces"]:
        (destination / name).mkdir(parents=True, exist_ok=args.resume)
    records = []

    def copy(src: Path, dst: Path):
        dst.parent.mkdir(parents=True, exist_ok=True)
        if src.suffix == ".zip":
            check = sanitize_zip(src, dst)
        elif src.suffix in {".json", ".md", ".txt", ".log"}:
            dst.write_bytes(safe_bytes(src.read_bytes()))
            check = {"textRedaction": "applied"}
        else:
            shutil.copy2(src, dst)
            check = {}
        records.append({"source": str(src), "path": dst.relative_to(destination).as_posix(), "sourceSha256": digest(src), "packagedSha256": digest(dst), **check})

    result = json.loads((runtime_dir / "results.json").read_text(encoding="utf-8"))
    selected = [s for s in specs(result.get("suites", [])) if s["title"] == f"REPORT-WEB W05 R{args.round} headed"]
    if len(selected) != 1:
        raise RuntimeError("Exact W05 round result not found")
    test_result = selected[0]["tests"][0]["results"][-1]
    status = "Passed" if test_result["status"] == "passed" else "Failed"
    completed_summary = {}
    if official:
        completed_summary = json.loads((source / f"W05-R{args.round}-summary.json").read_text(encoding="utf-8"))
        if completed_summary.get("status") != "Passed" or test_result["status"] != "passed":
            raise RuntimeError("Official completed summary and Playwright result do not both confirm Passed")
        status = completed_summary["status"]
    manifest_path = source / "manifest.md"
    manifest_raw = manifest_path.read_text(encoding="utf-8")
    match = re.search(r"- Evidence:\s*(\[[\s\S]*\])", manifest_raw)
    evidence = json.loads(match.group(1)) if match else []
    video_paths = set()
    role_names = {"owner": "OWNER_A", "holder": "HOLDER_B", "editor": "MEMBER_C", "member": "MEMBER_D", "holder-new": "HOLDER_B_NEW_SESSION", "holder-independent": "HOLDER_B_NEW_SESSION", "holder-fresh": "HOLDER_B_NEW_SESSION"}
    validation = []
    for entry in evidence:
        video = Path(entry["videoPath"]) if entry.get("videoPath") else None
        if video and video.is_file():
            role = role_names.get(entry["role"], entry["role"].upper().replace("-", "_"))
            target = destination / "videos" / f"{role}.webm"
            copy(video, target)
            video_paths.add(video.resolve())
            validation.append({"role": entry["role"], "path": target.relative_to(destination).as_posix(), **({"status": "not-checked", "reason": "historical attempt retained outside final rounds", "bytes": target.stat().st_size} if args.preliminary or args.attempt else video_check(target, None if args.development else (1440, 1000)))})
    for file in source.iterdir():
        if not file.is_file():
            continue
        if file.suffix == ".png":
            copy(file, destination / "screenshots" / file.name)
        elif file.suffix == ".zip":
            copy(file, destination / "traces" / file.name)
        elif file.suffix == ".webm" and file.resolve() not in video_paths:
            copy(file, destination / "videos" / file.name)
            validation.append({"role": "unmapped", "path": f"videos/{file.name}", **({"status": "not-checked", "reason": "historical attempt retained outside final rounds"} if args.preliminary or args.attempt else video_check(destination / "videos" / file.name, None if args.development else (1440, 1000)))})
        elif file.name == "manifest.md":
            copy(file, destination / "run/source-manifest.md")
        elif file.suffix in {".json", ".md", ".txt"}:
            copy(file, destination / "run" / file.name)
    for name in ["snapshot.json", "final-source.json", "post-run-source.json"]:
        if (source_root / name).is_file():
            copy(source_root / name, destination / "run" / name)
    copy(runtime_dir / "results.json", destination / "run/results.json")
    if args.harness_log:
        copy(args.harness_log, destination / "run/harness.log.txt")
    if official or args.attempt:
        copy(spec_source, destination / "run/w05-headed.spec.mjs")
        render_fault_log(destination, args.round)
        for generated in [destination / "run/fault-log.html", destination / "screenshots/08_fault_trace.png"]:
            if generated.is_file():
                records.append({"path": generated.relative_to(destination).as_posix(), "packagedSha256": digest(generated), "generatedFrom": f"run/W05-R{args.round}-fault.json", "kind": "rendered-sanitized-log-not-application-UI"})
    snapshot = json.loads((source_root / "snapshot.json").read_text(encoding="utf-8"))
    source_audit_path = source_root / "final-source.json" if (source_root / "final-source.json").is_file() else source_root / "post-run-source.json"
    final_source = json.loads(safe_bytes(source_audit_path.read_bytes()).decode("utf-8-sig")) if source_audit_path.is_file() else None
    config = result["config"].get("filteredProjects", [{}])[0].get("use", {})
    proof_files = []
    for file in sorted((destination / "run").glob("W05*.json")):
        value = json.loads(file.read_text(encoding="utf-8"))
        if isinstance(value, dict) and "contributions" in value and "ledger" in value:
            proof_files.append((file.name, value))
    proof_files.sort(key=lambda item: item[1].get("at", ""))
    trip_id = proof_files[0][1]["tripId"] if proof_files else "Chưa tạo"
    metadata = {"runId": args.run_id, "round": args.round, "classification": "development-harness-attempt" if args.development else "preliminary-business-pass-visual-checkpoint-incomplete" if args.preliminary else "official-round", "playwrightStatus": test_result["status"], "reportedStatus": "Not Run (official round)" if args.development else "Preliminary: business Passed; screenshot coverage incomplete" if args.preliminary else status, "startedAtLocal": time_local(completed_summary.get("startedAt") or test_result.get("startTime")), "completedAtLocal": time_local(completed_summary.get("completedAt")), "tripId": trip_id, "headless": config.get("headless"), "runtime": args.runtime, "videoValidation": validation, "implementationStableAtEnd": bool(final_source and snapshot["web"]["implementationSha256"] == final_source["web"]["implementationSha256"]), "testSourceSha256": digest(spec_source) if not args.development and not args.preliminary else None, "testSourceVerifiedAgainstFrozenRun": bool(args.spec_sha256), "files": records}
    metadata["sourceAudit"] = source_audit_path.name if final_source else None
    metadata["suiteStats"] = result.get("stats", {})
    if args.attempt:
        metadata["classification"] = "R3-navigation-harness-attempt"
        metadata["reportedStatus"] = "Failed: additional R3 navigation variant; core E1-E5 assertions complete"
    (destination / "run/artifact-integrity.json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    lines = [f"# W05 — Round {args.round}" + (" — lần kiểm tra harness" if args.development else ""), "", f"- Run ID: `{args.run_id}`", f"- Test: `{selected[0]['title']}`", f"- Kết quả Playwright: **{status}**", f"- Ngày giờ: {metadata['startedAtLocal']} (Asia/Ho_Chi_Minh)", "- Tester phụ trách: Nguyễn Thị Trang; thao tác Web được Playwright tự động thực hiện.", f"- Môi trường: {args.runtime}, Chromium, Playwright {result['config'].get('version', 'unknown')}, viewport {config.get('viewport', {}).get('width', '?')}×{config.get('viewport', {}).get('height', '?')}; headless={config.get('headless', 'unknown')}.", f"- Trip ID: `{trip_id}`", f"- Web commit: `{snapshot['web']['head']}`", f"- Backend commit: `{snapshot['backend']['head']}`", f"- Web implementation SHA-256: `{snapshot['web']['implementationSha256']}`", f"- Backend tree SHA-256: `{snapshot['backend']['treeSha256']}`", ""]
    if args.development:
        lines += ["Lần này phục vụ hoàn thiện test harness, không được tính thành Round 1 chính thức. E1–E4 đã đi đến C/D CONFIRMED, số dư 500.000 VND và hai IN; E5 chưa hoàn tất do lệnh replay của test thiếu Authorization nên nhận HTTP 401. Đây là lỗi harness, chưa có bằng chứng lỗi sản phẩm. Source test đã thay đổi trong lúc chuẩn bị stack; hash đầu run không đại diện cho bản test cuối cùng.", ""]
    if args.preliminary:
        lines += ["Lần chạy sơ bộ: assertion nghiệp vụ đạt nhưng ảnh checkpoint số dư/ledger chưa cuộn tới đủ các dòng sổ. Không dùng thay cho round chính thức có ảnh hoàn chỉnh. Video được lưu nguyên bản; không lặp lại QA giải mã cho lần sơ bộ này.", ""]
    if args.attempt:
        lines += ["Lần R3 này Failed tại biến thể rời/mở lại trang sau khi E1–E5 đã hoàn tất. Trace ghi GET Trip HTTP 200 lúc 21:12:14.902Z; refresh bắt đầu 21:12:15.068Z nhưng bị hủy bởi điều hướng Fund lúc 21:12:15.084Z (sau 16 ms); refresh kế tiếp trả 401 rồi chuyển tới login. Test chưa đợi business read của trang tổng quan kết thúc trước điều hướng tiếp. Phân loại: lỗi điều phối điều hướng trong harness; chưa có bằng chứng lỗi Finance/ghi thu trùng. Khả năng chịu unload đột ngột của luồng auth chưa được kết luận từ lần này. R3 được chạy lại trên fixture mới sau khi bổ sung chờ trang tổng quan thực sự sẵn sàng, không sửa ứng dụng hoặc thêm đăng nhập lại để che lỗi.", ""]
    if result.get("stats", {}).get("unexpected", 0):
        lines += [f"Lưu ý phạm vi: bộ chạy chung có {result['stats']['expected']} test đạt và {result['stats']['unexpected']} test không đạt. Trạng thái ở đây chỉ thuộc W05 Round {args.round}, đối chiếu bằng đúng test title và summary của round. Lỗi ở test khác không được đổi thành Passed trong kết quả chung.", ""]
    lines += ["## Snapshot đối soát backend chỉ đọc", "", "| Bằng chứng | Thời điểm | C 200.000 | D 300.000 | Số dư (VND) | Số IN / tổng ledger |", "|---|---|---|---|---:|---:|"]
    for name, value in proof_files:
        contributions = {c["amount"]: c["status"] for c in value["contributions"]}
        lines.append(f"| [run/{name}](run/{name}) | {time_local(value.get('at'))} | {contributions.get('200000', '—')} | {contributions.get('300000', '—')} | {value['balance']} | {sum(x['direction'] == 'IN' for x in value['ledger'])} / {len(value['ledger'])} |")
    lines += ["", "## Video quá trình", ""]
    for item in validation:
        lines.append(f"- [{item['role']}]({item['path']}) — thời lượng {item.get('duration', 'chưa xác định')}; kiểm tra giải mã: {item['status']}.")
    lines += ["", "## Ảnh checkpoint", ""]
    for file in sorted((destination / "screenshots").glob("*.png")):
        lines.append(f"- [{file.stem}](screenshots/{file.name})")
    lines += ["", "## Trace và truy vết", "", "- [Kết quả Playwright](run/results.json)", "- [Manifest từ test](run/source-manifest.md)", "- [Danh mục file, SHA-256 và kiểm tra video](run/artifact-integrity.json)"]
    if args.harness_log:
        lines.append("- [Nhật ký harness, health check, build và kết quả](run/harness.log.txt)")
    if final_source:
        lines.append(f"- [Đối chiếu source sau lần chạy](run/{source_audit_path.name})" + (" — bản audit sau suite, không phải final-source do harness tạo." if source_audit_path.name == "post-run-source.json" else "."))
    if official or args.attempt:
        lines += [f"- [Source test đã chạy](run/w05-headed.spec.mjs) — SHA-256 `{metadata['testSourceSha256']}`."]
    for file in sorted((destination / "traces").glob("*.zip")):
        lines.append(f"- [{file.name}](traces/{file.name})")
    lines += ["", "Bản đóng gói đã lọc token, mật khẩu, cookie và số tài khoản TEST trong dữ liệu văn bản/trace; PNG và video giữ nguyên hình ảnh chạy thật. Tên test có từ `headed`, nhưng chế độ trình duyệt thực tế được ghi từ cấu hình Playwright ở trên. `connectionreset` là điều kiện lỗi mạng chủ động của W05, không tự là defect.", ""]
    (destination / "manifest.md").write_text("\n".join(lines), encoding="utf-8")
    order_checkpoint_links(destination)
    if official:
        update_overview()
    print(json.dumps({"destination": str(destination), "runId": args.run_id, "status": status, "videos": len(validation), "videoValidation": [v['status'] for v in validation], "screenshots": len(list((destination / 'screenshots').glob('*.png'))), "traces": len(list((destination / 'traces').glob('*.zip')))}, ensure_ascii=False))


if __name__ == "__main__":
    main()
