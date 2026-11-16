const check = (ok, message) => { if (!ok) throw Error(message); };
export const statusLabel = status => ({ passed:'Passed', failed:'Failed', skipped:'Not Run', timedOut:'Failed', interrupted:'Failed' })[status] ?? 'Not Run';
export function flatten(results) {
  const records = [];
  function visit(suites = []) {
    for (const suite of suites) {
      for (const spec of suite.specs ?? []) for (const test of spec.tests ?? []) records.push({ spec, test });
      visit(suite.suites);
    }
  }
  visit(results.suites);
  return records;
}
function actualFrom(files, caseId, round) {
  const get = name => { check(files[name] && typeof files[name] === 'object', 'Thiếu JSON: ' + name); return files[name]; };
  const present = (obj, keys) => keys.forEach(k => check(obj[k] !== undefined && obj[k] !== null, 'Thiếu dữ liệu: ' + k));
  const fund = name => {
    const p = get(name);
    present(p, ['tripId','status','balance','contributions','ledger']);
    check(Array.isArray(p.contributions) && Array.isArray(p.ledger), 'Sai cấu trúc sổ quỹ');
    check(/^\d+$/.test(String(p.balance)), 'Số dư không hợp lệ');
    for (const x of p.ledger) present(x, ['id','direction','amount','contribution']);
    for (const x of p.contributions) present(x, ['id','status','amount']);
    check(new Set(p.ledger.map(x => x.id)).size === p.ledger.length, 'Trùng Ledger ID');
    return p;
  };
  const describe = p => `Quỹ ${p.status}; số dư ${Number(p.balance).toLocaleString('vi-VN')} VND; đóng góp ${p.contributions.map(x => `${x.amount}: ${x.status}`).join(', ')}; Ledger ${p.ledger.length}: ${p.ledger.map(x => `${x.id} (${x.direction} ${x.amount})`).join(', ') || 'rỗng'}.`;
  if (caseId === 'W01') {
    const p = get('w01-execution.json');
    present(p, ['tripId','memberId','pendingObserved','acceptedObserved','persistenceObserved']);
    return `Trip ${p.tripId}; Member ID ${p.memberId}; pending=${p.pendingObserved}; accepted=${p.acceptedObserved}; persistence=${p.persistenceObserved}.`;
  }
  if (caseId === 'W02') {
    const p = get('W02-conflict.json');
    present(p, ['planVersionBefore','planVersionAfter','statusA','statusB','errorB','backendActivityCount','retainedDraftBInEditor','persistedDraftBInBackend']);
    return `Version ${p.planVersionBefore} → ${p.planVersionAfter}; HTTP A/B ${p.statusA}/${p.statusB}; lỗi B ${p.errorB}; ${p.backendActivityCount} hoạt động; draft B trong editor=${p.retainedDraftBInEditor}, trong backend=${p.persistedDraftBInBackend}.`;
  }
  if (caseId === 'W03') return describe(fund(`W03-R${round}-final.json`));
  if (caseId === 'W04') return `Sau báo lại: ${describe(fund('W04-reported-again.json'))} Sau xác nhận: ${describe(fund('W04-confirmed-one.json'))}`;
  const before = fund(`W05-R${round}-confirmed-two.json`), after = fund(`W05-R${round}-replay-no-duplicate.json`);
  const replay = get(`W05-R${round}-replay-result.json`);
  present(replay, ['status','ledgerIdsBefore','ledgerIdsAfter','balanceBefore','balanceAfter']);
  const ids = p => p.ledger.map(x => x.id).sort();
  check(JSON.stringify([...replay.ledgerIdsBefore].sort()) === JSON.stringify(ids(before)) && JSON.stringify([...replay.ledgerIdsAfter].sort()) === JSON.stringify(ids(after)), 'Ledger ID mâu thuẫn giữa các JSON');
  check(String(replay.balanceBefore) === before.balance && String(replay.balanceAfter) === after.balance, 'Số dư mâu thuẫn giữa các JSON');
  const unchanged = JSON.stringify(ids(before)) === JSON.stringify(ids(after));
  return `Trước replay: ${describe(before)} Sau replay: ${describe(after)} HTTP replay ${replay.status}; Ledger ID ${unchanged ? 'không đổi' : 'đã thay đổi'}.`;
}
export function buildRecords(results, manifest, harness = {}) {
  check(/^\d{14}-[0-9a-f]{8}$/.test(manifest.runId), 'Invalid Run ID');
  check([1,2,3].includes(manifest.round), 'Invalid round');
  check(Array.isArray(manifest.cases) && manifest.cases.length && manifest.cases.every(c => /^W0[1-5]$/.test(c)), 'Invalid cases');
  if (results) check(results.config?.metadata?.runId === manifest.runId && results.config.metadata.round === manifest.round && results.config.metadata.runtime === manifest.runtime, 'Playwright/manifest identity mismatch');
  const flat = results ? flatten(results) : [];
  return manifest.cases.map(caseId => {
    const matches = flat.filter(x => new RegExp(`^REPORT-WEB ${caseId}(?:\\s|$)`).test(x.spec.title));
    check(matches.length <= 1, 'Ambiguous testcase: ' + caseId);
    const match = matches[0];
    if (match?.spec.title.match(/\bR([123])\b/)) check(Number(match.spec.title.match(/\bR([123])\b/)[1]) === manifest.round, 'Title round mismatch');
    const attempts = (match?.test.results ?? []).map(r => {
      const issues = [];
      let actual = '', evidenceFiles = [];
      try {
        const attachments = (r.attachments ?? []).filter(a => a.name === 'business-evidence');
        check(attachments.length === 1 && attachments[0].body, 'Thiếu JSON nghiệp vụ gắn với lần thử');
        const b = JSON.parse(Buffer.from(attachments[0].body, 'base64').toString('utf8'));
        check(b.runId === manifest.runId && b.caseId === caseId && b.round === manifest.round && b.retry === r.retry && b.testId === match.spec.id, 'Sai Run ID/testcase/round/retry/testId');
        check(!b.issues?.length, (b.issues ?? []).join('; '));
        const tripIds = new Set();
        for (const p of Object.values(b.files)) {
          check(p.runId === undefined || p.runId === manifest.runId, 'JSON khác Run ID');
          check(p.round === undefined || p.round === manifest.round, 'JSON khác round');
          if (p.tripId) tripIds.add(p.tripId);
        }
        check(tripIds.size <= 1, 'JSON khác Trip ID');
        evidenceFiles = Object.keys(b.files);
        actual = actualFrom(b.files, caseId, manifest.round);
      } catch (e) { issues.push(e.message); }
      const errors = (r.errors ?? (r.error ? [r.error] : [])).map(e => e.message ?? e.value ?? JSON.stringify(e));
      const skip = (r.annotations ?? match.test.annotations ?? []).filter(a => ['skip','fixme'].includes(a.type)).map(a => a.description).filter(Boolean);
      if (r.status === 'skipped') errors.push(skip.join('; ') || 'Playwright bỏ qua; không cung cấp lý do.');
      if (r.status === 'timedOut') errors.push('Timeout');
      if (r.status === 'interrupted') errors.push('Bị ngắt');
      if (!['passed','failed','skipped','timedOut','interrupted'].includes(r.status)) issues.push('Unknown Playwright status: ' + r.status);
      return { retry:r.retry, rawStatus:r.status, status:statusLabel(r.status), startTime:r.startTime, duration:r.duration, errors, actual, dossier:issues.length ? 'Chưa đầy đủ/chưa hợp lệ' : 'Đủ dữ liệu', issues, evidenceFiles };
    });
    check(new Set(attempts.map(a => a.retry)).size === attempts.length, 'Duplicate retry');
    check(attempts.every((a,i) => Number.isInteger(a.retry) && a.retry === i), 'Invalid retry sequence');
    const final = attempts.at(-1) ?? { rawStatus:null, status:'Not Run', errors:[harness.error || 'Không có kết quả thực thi Playwright'], actual:'', dossier:'Chưa đầy đủ/chưa hợp lệ', issues:['Thiếu kết quả Playwright'], evidenceFiles:[] };
    return { caseId, round:manifest.round, runId:manifest.runId, ...final, attempts,
      retryNote:attempts.length > 1 && final.rawStatus === 'passed' ? `Đạt sau lần thử lại ${final.retry}; giữ ${attempts.length} lần thử.` : '', evidencePath:manifest.resultsPath };
  });
}
