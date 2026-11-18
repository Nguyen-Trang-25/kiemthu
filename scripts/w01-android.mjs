import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';

export function freshUiDump(adb, path) {
  const output = adb(['shell', 'uiautomator', 'dump', path]);
  // uiautomator may exit 0 on idle-state errors without replacing the XML.
  if (!output.includes('UI hierchary dumped to: ' + path) &&
      !output.includes('UI hierarchy dumped to: ' + path)) {
    throw Error(/could not get idle state/i.test(output)
      ? 'ANDROID_UI_DUMP_NOT_IDLE' : 'ANDROID_UI_DUMP_FAILED');
  }
  const xml = adb(['exec-out', 'cat', path]);
  if (!xml.includes('<hierarchy') || !xml.includes('</hierarchy>'))
    throw Error('ANDROID_UI_DUMP_INVALID');
  return xml;
}

export function invitationAndroidRoute(link) {
  let url;
  try { url = new URL(link); }
  catch { throw Error('INVALID_INVITATION_TOKEN'); }
  const entries = [...new URLSearchParams(url.hash.slice(1)).entries()];
  // Match the Web invitation contract: the secret is in the fragment, not query.
  if (!['http:', 'https:'].includes(url.protocol) ||
      !/^\/invitations(?:\/local)?\/?$/i.test(url.pathname) ||
      url.searchParams.has('token') || entries.length !== 1 ||
      entries[0][0] !== 'token' || !/^inv1_[A-Za-z0-9_-]{43}$/.test(entries[0][1]))
    throw Error('INVALID_INVITATION_TOKEN');
  // Return only to the driver; never include the token or original URL in errors.
  return 'invitation?token=' + encodeURIComponent(entries[0][1]);
}

export function nodes(xml) {
  return [...xml.matchAll(/<node\b([^>]+)>/g)].map((m) =>
    Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]
      .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')])));
}
export function selectNode(xml, label, field = false) {
  const matches = nodes(xml).filter(n => n.enabled !== 'false' &&
    (n.text === label || n['content-desc'] === label) &&
    (!field || n.class === 'android.widget.EditText'));
  const n = matches.find(n => n.clickable === 'true') || matches[0];
  if (!n) return null;
  const b = n.bounds?.match(/^\[(\d+),(\d+)\]\[(\d+),(\d+)\]$/);
  if (!b || +b[3] <= +b[1] || +b[4] <= +b[2]) return null;
  return { x: Math.round((+b[1] + +b[3]) / 2), y: Math.round((+b[2] + +b[4]) / 2) };
}
export function inputText(xml, label) {
  const matches = nodes(xml).filter(n => n.enabled !== 'false' &&
    n.class === 'android.widget.EditText' && n['content-desc'] === label);
  if (matches.length !== 1) throw Error('ANDROID_INPUT_FIELD_MISSING_OR_AMBIGUOUS');
  return matches[0].text ?? '';
}

export function checkpointScroll(xml, point, direction = 'down') {
  const candidates = nodes(xml).filter(n => n.class === 'android.widget.ScrollView' && n.scrollable === 'true');
  for (const node of candidates.reverse()) {
    const b = node.bounds?.match(/^\[(\d+),(\d+)\]\[(\d+),(\d+)\]$/)?.slice(1).map(Number);
    if (!b) continue;
    const [left, top, right, bottom] = b;
    if (right <= left || bottom - top < 120) continue;
    if (point && (point.x < left || point.x > right || point.y < top || point.y > bottom)) continue;
    const margin = Math.min(100, (bottom - top) * 0.15);
    if (point && point.y > top + margin && point.y < bottom - margin) return null;
    const down = point ? point.y >= bottom - margin : direction === 'down';
    const x = Math.round((left + right) / 2);
    const high = Math.round(top + (bottom - top) * 0.25);
    const low = Math.round(top + (bottom - top) * 0.75);
    return ['shell', 'input', 'swipe', String(x), String(down ? low : high), String(x), String(down ? high : low), '350'];
  }
  return null;
}

export async function readEmail({ adb, dump, pause = () => new Promise(r => setTimeout(r, 300)) }) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const xml = dump();
    const fields = nodes(xml).filter(n => n.enabled !== 'false' &&
      n.class === 'android.widget.EditText' && n['content-desc'] === 'Email');
    if (fields.length) return inputText(xml, 'Email'); // Still reject duplicates.
    const scroll = nodes(xml).find(n => n.class === 'android.widget.ScrollView' &&
      n.scrollable === 'true' && n.enabled !== 'false');
    const bounds = scroll?.bounds?.match(/^\[(\d+),(\d+)\]\[(\d+),(\d+)\]$/);
    if (attempt === 3 || !bounds) break;
    const [, left, top, right, bottom] = bounds.map(Number);
    if (right <= left || bottom <= top) break;
    // Password focus can scroll Email off-screen. Swipe down within the actual
    // viewport to reveal earlier fields, without navigating away or changing IME.
    const x = Math.round((left + right) / 2);
    const from = Math.round(top + (bottom - top) * 0.2);
    const to = Math.round(top + (bottom - top) * 0.8);
    adb(['shell', 'input', 'swipe', String(x), String(from), String(x), String(to), '300']);
    await pause();
  }
  throw Error('ANDROID_EMAIL_FIELD_NOT_VISIBLE');
}

export async function fillLoginFields({ tap, adb, dump, pause }, account) {
  if (!/^[a-zA-Z0-9@._-]+$/.test(account.email) || !/^[a-zA-Z0-9-]+$/.test(account.password))
    throw Error('ANDROID_TEST_CREDENTIAL_FORMAT');
  async function clear(label) {
    await tap(label, true);
    // CTRL+A then Delete: replace existing text, never append to a previous run.
    adb(['shell', 'input', 'keycombination', '113', '29']);
    adb(['shell', 'input', 'keyevent', '67']);
    // Empty fields can expose placeholder text in UIAutomator; verify email
    // against its final value below instead of treating the hint as old input.
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    await clear('Email');
    adb(['shell', 'input', 'text', account.email]);
    // Moving focus commits any IME composition before comparing the actual value.
    await tap('Mật khẩu', true);
    if (await readEmail({ adb, dump, pause }) !== account.email) {
      if (attempt === 0) continue;
      throw Error('ANDROID_EMAIL_INPUT_MISMATCH: Switch keyboard to English and disable autocorrection');
    }
    await clear('Mật khẩu');
    adb(['shell', 'input', 'text', account.password]);
    if (await readEmail({ adb, dump, pause }) !== account.email)
      throw Error('ANDROID_EMAIL_INPUT_MISMATCH');
    // Do not expose or read back the masked password as proof of its actual value.
    adb(['shell', 'input', 'keyevent', '66']);
    return;
  }
}

export function androidDriver(out) {
  const serial = process.env.WOLFARI_ANDROID_SERIAL;
  const base = process.env.WOLFARI_ANDROID_BASE_URL;
  const pkg = process.env.WOLFARI_ANDROID_PACKAGE || 'host.exp.exponent';
  if (!serial || !base) throw Error('ANDROID_CONFIG_REQUIRED');
  if (!/^[\w.:-]+$/.test(serial) || !/^[\w.]+$/.test(pkg) ||
      !/^(exp:\/\/[\w.:-]+\/--\/|wolfarimobile:\/\/)$/.test(base))
    throw Error('ANDROID_CONFIG_INVALID');
  const events = [];
  const dumpPath = '/sdcard/wolfari-w01-' + randomUUID() + '.xml';
  let reverseOwned = false;
  function adb(args, binary = false) {
    // Never persist command arguments/stdout: deep links and input contain credentials.
    try {
      const value = execFileSync(process.env.WOLFARI_ADB || 'adb', ['-s', serial, ...args],
        { encoding: binary ? undefined : 'utf8', windowsHide: true, timeout: 15000, stdio: ['ignore', 'pipe', 'pipe'] });
      events.push({ at: new Date().toISOString(), command: args.slice(0, 2).join(' '), ok: true });
      return value;
    } catch {
      events.push({ at: new Date().toISOString(), command: args.slice(0, 2).join(' '), ok: false });
      throw Error('ANDROID_ADB_COMMAND_FAILED');
    }
  }
  function dump() {
    return freshUiDump(adb, dumpPath);
  }
  async function find(label, field = false, forTap = false) {
    const end = Date.now() + 45000;
    let scrolls = 0;
    do {
      const xml = dump();
      const n = selectNode(xml, label, field);
      const scroll = !field && scrolls < 12 && (!n || forTap)
        ? checkpointScroll(xml, n, scrolls % 8 < 4 ? 'down' : 'up') : null;
      if (n && !scroll) return n;
      if (scroll) { adb(scroll); scrolls++; }
      await new Promise(r => setTimeout(r, 500));
    } while (Date.now() < end);
    // Labels here are static UI labels or the generated trip title, never tokens.
    throw Error('ANDROID_UI_CHECKPOINT_MISSING: ' + label);
  }
  async function tap(label, field = false) {
    await find(label, field, true);
    // Re-read after scrolling/animation before using screen coordinates.
    await new Promise(r => setTimeout(r, 350));
    const n = await find(label, field, true);
    events.push({ at: new Date().toISOString(), checkpoint: label, action: 'press', x: n.x, y: n.y });
    // A short stationary press gives React Native Pressable a real down/up
    // interval (adb input tap may dispatch both in the same frame).
    adb(['shell', 'input', 'swipe', String(n.x), String(n.y), String(n.x), String(n.y), '150']);
  }
  return {
    preflight() { if (adb(['get-state']).trim() !== 'device') throw Error('ANDROID_NOT_READY'); },
    connect(gatewayUrl) {
      if (adb(['reverse', '--list']).includes('tcp:3001')) throw Error('ANDROID_PORT_3001_ALREADY_FORWARDED');
      const url = new URL(gatewayUrl);
      if (url.hostname !== '127.0.0.1' || !url.port) throw Error('ANDROID_GATEWAY_INVALID');
      adb(['reverse', 'tcp:3001', 'tcp:' + url.port]);
      reverseOwned = true;
    },
    disconnect() {
      try { if (reverseOwned) adb(['reverse', '--remove', 'tcp:3001']); }
      finally { adb(['shell', 'rm', '-f', dumpPath]); }
    },
    async login(account) {
      this.open('sign-in');
      // Requires a signed-out test app; never clears the user's application data.
      await fillLoginFields({ tap, adb, dump }, account);
    },
    open(path) {
      if (!/^[a-zA-Z0-9_/?=.%:-]+$/.test(path)) throw Error('ANDROID_ROUTE_INVALID');
      const output = adb(['shell', 'am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', base + path, '-p', pkg]);
      if (/Error:|unable to resolve/i.test(output)) throw Error('ANDROID_DEEP_LINK_FAILED');
    },
    async preview(link, title) {
      this.open(invitationAndroidRoute(link));
      await tap('Xem lời mời');
      await find(title);
      await find('Chấp nhận lời mời');
      // Do not screenshot this screen: it displays the invitation token.
    },
    async accept(title, verifyAccepted) {
      await tap('Chấp nhận lời mời');
      // Verify the effect independently before diagnosing destination UI.
      // Never blindly tap again: the first command may already be committed.
      if (verifyAccepted) await verifyAccepted();
      await find('Bạn đồng hành');
      await find(title);
      await this.capture('android-after-accept.png');
    },
    async reopen(tripId, title) {
      adb(['shell', 'am', 'force-stop', pkg]);
      this.open('trip/' + tripId);
      await find('Bạn đồng hành');
      await find(title);
      await this.capture('android-after-reopen.png');
    },
    capture(name) { return writeFile(resolve(out, name), adb(['exec-out', 'screencap', '-p'], true)); },
    flush() { return writeFile(resolve(out, 'android-commands.json'), JSON.stringify({ serial, package: pkg, events }, null, 2)); },
  };
}
