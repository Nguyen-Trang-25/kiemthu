import { pathToFileURL } from "node:url";
const helperUrl = pathToFileURL(
  "C:/Users/NGUYEN THI TRANG/.codex/plugins/cache/openai-primary-runtime/presentations/26.1105.12137/skills/presentations/container_tools/runtime_helpers.mjs",
);
const { importRuntimeModule } = await import(helperUrl.href);
const { FileBlob, SpreadsheetFile } = await importRuntimeModule("@oai/artifact-tool");

const before = await SpreadsheetFile.importXlsx(
  await FileBlob.load("D:/Study/HK7/kiemthu/outputs/round1-design-20261108/Test Report.before-round1-design.xlsx"),
);
const after = await SpreadsheetFile.importXlsx(await FileBlob.load("D:/Study/HK7/kiemthu/Test Report.xlsx"));
const target = new Set([
  "Loi_Moi_Trip!12",
  "Lich_Trinh!12",
  "Quy_Nhom!22",
  "Quy_Nhom!23",
  "Quy_Nhom!24",
]);
const names = after.worksheets.items.map((s) => s.name);
console.log("SHEETS", JSON.stringify(names));
let diffs = 0;
for (const name of names) {
  const a = before.worksheets.getItem(name);
  const b = after.worksheets.getItem(name);
  const ra = a.getUsedRange();
  const rb = b.getUsedRange();
  const va = ra?.values ?? [];
  const vb = rb?.values ?? [];
  const rows = Math.max(va.length, vb.length);
  const cols = Math.max(...va.map((r) => r.length), ...vb.map((r) => r.length), 0);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const av = va[r]?.[c] ?? null;
      const bv = vb[r]?.[c] ?? null;
      if (JSON.stringify(av) !== JSON.stringify(bv)) {
        const key = `${name}!${r + 1}`;
        if (!target.has(key)) {
          diffs++;
          if (diffs <= 30) console.log("UNEXPECTED", key, c + 1, JSON.stringify(av), "=>", JSON.stringify(bv));
        }
      }
    }
  }
}
console.log("UNEXPECTED_DIFF_COUNT", diffs);

for (const [name, range] of [
  ["Loi_Moi_Trip", "F5:N12"],
  ["Lich_Trinh", "F5:N12"],
  ["Quy_Nhom", "F5:N24"],
]) {
  const sh = after.worksheets.getItem(name);
  console.log(name, range, JSON.stringify(sh.getRange(range).values));
}
