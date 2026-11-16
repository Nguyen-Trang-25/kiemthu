export function selectCases(value = 'all') {
  const ids = value.toLowerCase() === 'all' ? ['W01', 'W02', 'W03', 'W04', 'W05'] :
    [...new Set(value.split(',').map(id => id.trim().toUpperCase()))];
  if (!ids.length || ids.some(id => !/^W0[1-5]$/.test(id)))
    throw Error('Use --cases=all or --cases=W01,W03 (W01 through W05 only)');
  return { ids, grep: 'REPORT-WEB (' + ids.join('|') + ')(?:\\s|$)' };
}
