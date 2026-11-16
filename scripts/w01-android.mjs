import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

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
export function androidDriver(out) {
  const serial = process.env.WOLFARI_ANDROID_SERIAL;
  const base = process.env.WOLFARI_ANDROID_BASE_URL;
  const pkg = process.env.WOLFARI_ANDROID_PACKAGE || 'host.exp.exponent';
  if (!serial || !base) throw Error('ANDROID_CONFIG_REQUIRED');
  if (!/^[\w.:-]+$/.test(serial) || !/^[\w.]+$/.test(pkg) ||
      !/^(exp:\/\/[\w.:-]+\/--\/|wolfarimobile:\/\/)$/.test(base))
    throw Error('ANDROID_CONFIG_INVALID');
  const events = [];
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
    adb(['shell', 'uiautomator', 'dump', '/sdcard/wolfari-w01.xml']);
    return adb(['exec-out', 'cat', '/sdcard/wolfari-w01.xml']);
  }
  async function find(label, field = false) {
    const end = Date.now() + 45000;
    do {
      const n = selectNode(dump(), label, field);
      if (n) return n;
      await new Promise(r => setTimeout(r, 500));
    } while (Date.now() < end);
    throw Error('ANDROID_UI_CHECKPOINT_MISSING');
  }
  async function tap(label, field = false) {
    const n = await find(label, field);
    adb(['shell', 'input', 'tap', String(n.x), String(n.y)]);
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
    disconnect() { if (reverseOwned) adb(['reverse', '--remove', 'tcp:3001']); },
    async login(account) {
      this.open('sign-in');
      // Requires a signed-out test app; never clears the user's application data.
      await tap('Email', true);
      if (!/^[a-zA-Z0-9@._-]+$/.test(account.email) || !/^[a-zA-Z0-9-]+$/.test(account.password))
        throw Error('ANDROID_TEST_CREDENTIAL_FORMAT');
      adb(['shell', 'input', 'text', account.email]);
      await tap('Mật khẩu', true);
      adb(['shell', 'input', 'text', account.password]);
      adb(['shell', 'input', 'keyevent', '66']);
    },
    open(path) {
      if (!/^[a-zA-Z0-9_/?=.%:-]+$/.test(path)) throw Error('ANDROID_ROUTE_INVALID');
      const output = adb(['shell', 'am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', base + path, '-p', pkg]);
      if (/Error:|unable to resolve/i.test(output)) throw Error('ANDROID_DEEP_LINK_FAILED');
    },
    async preview(link, title) {
      const token = new URL(link).searchParams.get('token');
      if (!/^inv1_[a-zA-Z0-9_-]+$/.test(token || '')) throw Error('INVALID_INVITATION_TOKEN');
      this.open('invitation?token=' + token);
      await tap('Xem lời mời');
      await find(title);
      await find('Chấp nhận lời mời');
      // Do not screenshot this screen: it displays the invitation token.
    },
    async accept(title) {
      await tap('Chấp nhận lời mời');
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
