import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectNode, fillLoginFields, inputText, readEmail, invitationAndroidRoute, checkpointScroll, freshUiDump } from './w01-android.mjs';

test('UI dump idle failure never reads stale XML despite zero adb exit code', () => {
  const calls = [];
  assert.throws(() => freshUiDump(args => {
    calls.push(args);
    return 'ERROR: could not get idle state.';
  }, '/sdcard/test.xml'), /ANDROID_UI_DUMP_NOT_IDLE/);
  assert.equal(calls.length, 1);
});
test('UI dump requires success for the exact path and valid hierarchy', () => {
  const path = '/sdcard/test.xml';
  const xml = '<hierarchy><node /></hierarchy>';
  assert.equal(freshUiDump(args => args[0] === 'shell'
    ? 'UI hierchary dumped to: ' + path : xml, path), xml);
  assert.throws(() => freshUiDump(() => 'UI hierchary dumped to: /sdcard/old.xml', path), /DUMP_FAILED/);
  assert.throws(() => freshUiDump(args => args[0] === 'shell'
    ? 'UI hierchary dumped to: ' + path : '', path), /DUMP_INVALID/);
});

test('Checkpoint near bottom is scrolled into safe area before tapping', () => {
  const xml = '<node class="android.widget.ScrollView" scrollable="true" bounds="[0,155][720,1554]" />';
  const action = checkpointScroll(xml, { x: 360, y: 1514 });
  assert.equal(action[2], 'swipe');
  assert.ok(Number(action[4]) > Number(action[6]));
  assert.equal(checkpointScroll(xml, { x: 360, y: 800 }), null);
  const up = checkpointScroll(xml, null, 'up');
  assert.ok(Number(up[4]) < Number(up[6]));
  assert.equal(checkpointScroll('<node />', null), null);
});

test('Backend fragment invitation is converted to the Android query route', () => {
  const token = 'inv1_' + 'Ab0_-'.repeat(8) + 'xyz';
  for (const path of ['/invitations/local', '/invitations', '/invitations/local/']) {
    assert.equal(invitationAndroidRoute(`http://localhost:54175${path}#token=${token}`),
      `invitation?token=${token}`);
  }
});

test('Invalid or ambiguous invitation tokens are refused without secret disclosure', () => {
  const token = 'inv1_' + 'a'.repeat(43);
  const base = 'https://wolfari.test/invitations/local';
  for (const link of [
    'not-a-url', base, `${base}?token=${token}`,
    `${base}#token=inv1_short`, `${base}#token=${token}a`,
    `${base}#token=inv1_${'a'.repeat(42)}!`,
    `${base}#token=${token}&token=${token}`, `${base}#token=${token}&extra=1`,
    `${base}?token=${token}#token=${token}`,
    `https://wolfari.test/other#token=${token}`,
    `file:///invitations/local#token=${token}`,
  ]) {
    assert.throws(() => invitationAndroidRoute(link), error =>
      error.message === 'INVALID_INVITATION_TOKEN');
  }
});
test('Android accessibility label and bounds', () => {
  const xml = '<node text="" content-desc="Chấp nhận lời mời" clickable="true" enabled="true" bounds="[10,20][110,80]" />';
  assert.deepEqual(selectNode(xml, 'Chấp nhận lời mời'), {x:60,y:50});
  assert.equal(selectNode(xml, 'Chấp nhận'), null);
});

function loginMock(corruptAttempts = 0) {
  const values = { Email: 'old@wolfari.test', 'Mật khẩu': 'old-password' };
  let focus, selected = false, emailWrites = 0;
  const commands = [];
  return {
    values, commands,
    async tap(label) { focus = label; selected = false; },
    adb(args) {
      commands.push(args);
      if (args[2] === 'keycombination') selected = true;
      if (args[2] === 'keyevent' && args[3] === '67' && selected) values[focus] = '';
      if (args[2] === 'text') {
        const text = focus === 'Email' && ++emailWrites <= corruptAttempts
          ? args[3].replace('.test', ',tét') : args[3];
        values[focus] += text;
      }
    },
    dump() {
      return Object.entries(values).map(([label, text]) =>
        `<node class="android.widget.EditText" content-desc="${label}" text="${text}" />`).join('');
    },
  };
}
const account = { email: 'w01-123@wolfari.test', password: 'W01-123-9Aa' };
test('Read-back reveals Email scrolled out of viewport by password focus', async () => {
  const io = loginMock();
  const originalDump = io.dump;
  const originalTap = io.tap;
  const originalAdb = io.adb;
  let hidden = false;
  io.pause = async () => {};
  io.tap = async label => { await originalTap(label); hidden = label === 'Mật khẩu'; };
  io.dump = () => hidden
    ? '<node class="android.widget.ScrollView" scrollable="true" bounds="[0,155][720,906]" /><node class="android.widget.EditText" content-desc="Mật khẩu" text="" />'
    : originalDump();
  io.adb = args => { originalAdb(args); if (args[2] === 'swipe') hidden = false; };
  await fillLoginFields(io, account);
  assert.equal(io.values.Email, account.email);
  assert.equal(io.values['Mật khẩu'], account.password);
  assert.ok(io.commands.some(a => a[2] === 'swipe'));
  assert.deepEqual(io.commands.at(-1), ['shell', 'input', 'keyevent', '66']);
});
test('Email read-back stops after bounded scrolling and rejects duplicate fields', async () => {
  let swipes = 0;
  const io = { adb: () => swipes++, pause: async () => {},
    dump: () => '<node class="android.widget.ScrollView" scrollable="true" bounds="[0,155][720,906]" />' };
  await assert.rejects(readEmail(io), /ANDROID_EMAIL_FIELD_NOT_VISIBLE/);
  assert.equal(swipes, 3);
  const field = '<node class="android.widget.EditText" content-desc="Email" text="x" />';
  await assert.rejects(readEmail({ ...io, dump: () => field + field }), /AMBIGUOUS/);
  assert.equal(swipes, 3);
});
test('Login replaces old fields and submits only after exact email check', async () => {
  const io = loginMock();
  await fillLoginFields(io, account);
  assert.equal(io.values.Email, account.email);
  assert.equal(io.values['Mật khẩu'], account.password);
  assert.deepEqual(io.commands.at(-1), ['shell', 'input', 'keyevent', '66']);
});
test('Corrupted email retries once with replacement, not append', async () => {
  const io = loginMock(1);
  await fillLoginFields(io, account);
  assert.equal(io.values.Email, account.email);
});
test('Persistent IME corruption prevents password entry and submission', async () => {
  const io = loginMock(2);
  await assert.rejects(fillLoginFields(io, account), /ANDROID_EMAIL_INPUT_MISMATCH/);
  assert.equal(io.values['Mật khẩu'], 'old-password');
  assert.ok(!io.commands.some(a => a[2] === 'keyevent' && a[3] === '66'));
});
test('Ambiguous email field is refused and invalid credentials never typed', async () => {
  const node = '<node class="android.widget.EditText" content-desc="Email" text="x" />';
  assert.throws(() => inputText(node + node, 'Email'), /AMBIGUOUS/);
  const io = loginMock();
  await assert.rejects(fillLoginFields(io, { ...account, email: 'bad email' }), /CREDENTIAL_FORMAT/);
  assert.equal(io.commands.length, 0);
});
test('Only editable input matches field; disabled and empty bounds refused', () => {
  assert.equal(selectNode('<node text="Email" bounds="[0,0][20,20]" />', 'Email', true), null);
  assert.equal(selectNode('<node text="X" enabled="false" bounds="[0,0][20,20]" />', 'X'), null);
  assert.equal(selectNode('<node text="X" bounds="[0,0][0,0]" />', 'X'), null);
  assert.deepEqual(selectNode('<node class="android.widget.EditText" content-desc="Email" bounds="[0,0][20,20]" />', 'Email', true), {x:10,y:10});
});
