// W01 is executed by the dedicated cross-client harness below.
import { test, expect } from './evidence-fixture.mjs';
import { readFile, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { androidDriver } from '../scripts/w01-android.mjs';
import { membersResponse } from '../scripts/w01-members.mjs';

const manifest = JSON.parse(await readFile(process.env.WOLFARI_DEMO1_MANIFEST, 'utf8'));
async function mail(email, subject) {
  const end = Date.now() + 45000;
  while (Date.now() < end) {
    const result = await (await fetch(`${manifest.mailpitUrl}/api/v1/messages?limit=500`)).json();
    const item = result.messages.find((m) => m.Subject.includes(subject) && m.To?.some((t) => t.Address === email));
    if (item) {
      const body = await (await fetch(`${manifest.mailpitUrl}/api/v1/message/${item.ID}`)).json();
      const link = body.Text.match(/https?:\/\/\S+/)?.[0];
      if (link) return link;
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw Error('MAIL_DELIVERY_TIMEOUT');
}
async function register(page, name) {
  const account = { name, email: `w01-${randomUUID()}@wolfari.test`, password: `W01-${randomUUID()}-9Aa` };
  await page.goto('/register');
  await page.getByLabel('Họ và tên', { exact: true }).fill(name);
  await page.getByLabel('Email', { exact: true }).fill(account.email);
  await page.getByLabel('Mật khẩu', { exact: true }).fill(account.password);
  await page.getByLabel('Nhập lại mật khẩu', { exact: true }).fill(account.password);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Tạo tài khoản', exact: true }).click();
  await page.goto(await mail(account.email, 'Xác minh'));
  await page.getByRole('button', { name: 'Xác minh email', exact: true }).click();
  await expect(page).toHaveURL(/\/login(?:\?.*)?$/);
  // Login defaults to home; request the profile destination explicitly.
  await page.goto('/login?returnTo=%2Fprofile');
  await page.getByLabel('Email', { exact: true }).fill(account.email);
  await page.getByLabel('Mật khẩu', { exact: true }).fill(account.password);
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await expect(page).toHaveURL(/\/profile$/);
  return account;
}
async function createTrip(page) {
  await page.goto('/trips/new');
  await page.getByLabel('Tên chuyến đi', { exact: true }).fill(tripTitle);
  await page.getByLabel('Ngày đi', { exact: true }).fill('2026-11-15');
  await page.getByLabel('Ngày về', { exact: true }).fill('2026-11-18');
  await page.getByLabel('Múi giờ', { exact: true }).selectOption('Asia/Ho_Chi_Minh');
  const response = page.waitForResponse((r) => r.request().method() === 'POST' && /\/trips$/.test(new URL(r.url()).pathname));
  await page.getByRole('button', { name: 'Tạo chuyến đi', exact: true }).click();
  expect((await response).status()).toBe(201);
  await page.getByRole('link', { name: 'Mở chuyến đi', exact: true }).click();
  return new URL(page.url()).pathname.split('/')[2];
}
async function createLink(page, tripId) {
  await page.goto(`/trips/${tripId}/members`);
  await page.getByRole('button', { name: 'Lời mời', exact: true }).click();
  await page.getByLabel('Loại lời mời').selectOption('LINK');
  const response = page.waitForResponse((r) => r.request().method() === 'POST' && /\/invitations$/.test(new URL(r.url()).pathname));
  await page.getByRole('button', { name: 'Tạo liên kết', exact: true }).click();
  expect((await response).status()).toBe(201);
  const region = page.getByRole('region', { name: 'Liên kết một lần' });
  await expect(region).toBeVisible();
  const link = await region.locator('p').innerText();
  await page.getByRole('button', { name: 'Đóng liên kết', exact: true }).click();
  return link;
}
function publicAccount(account) {
  return { name: account.name, email: account.email };
}
const tripTitle = 'W01-' + randomUUID();
async function members(page, tripId) {
  const response = await membersResponse(page, manifest.webUrl, tripId);
  expect(response.status, 'Owner members API must return HTTP 200').toBe(200);
  const data = response.data.data;
  expect(data.next_cursor).toBeNull();
  return data.items.filter(m => m.left_at === null).sort((a,b) => a.id.localeCompare(b.id));
}
test('REPORT-WEB W01 cross-client invitation and persistence', async ({ browser }) => {
  test.setTimeout(600000);
  const android = androidDriver(test.info().outputDir);
  const ownerContext = await browser.newContext({ baseURL: manifest.webUrl });
  const memberContext = await browser.newContext({ baseURL: manifest.webUrl });
  const owner = await ownerContext.newPage();
  const member = await memberContext.newPage();
  const result = { testCase: 'W01', runId: manifest.runId, scope: 'Web + Android ADB + membership API (not direct DB)' };
  try {
    android.preflight();
    android.connect(manifest.gatewayUrl);
    result.owner = publicAccount(await register(owner, 'Nguyễn Thị Trang'));
    const account = await register(member, 'Huỳnh Bảo Quyên');
    result.member = publicAccount(account);
    await android.login(account);
    result.tripId = await createTrip(owner);
    const invitationLink = await createLink(owner, result.tripId);
    result.invitationCreated = true;
    expect(await members(owner, result.tripId)).toHaveLength(1);
    await android.preview(invitationLink, tripTitle);
    expect(await members(owner, result.tripId)).toHaveLength(1);
    result.pendingObserved = true;
    await android.accept(tripTitle, async () => {
      await expect.poll(async () => {
        const current = await members(owner, result.tripId);
        return current.filter(m => m.display_name === account.name && m.role === 'MEMBER').length;
      }, {
        message: 'ANDROID_ACCEPT_NOT_COMMITTED: invited member must appear in real membership API after Android press',
        timeout: 30000,
        intervals: [1000, 2000, 3000],
      }).toBe(1);
      result.acceptanceCommitted = true;
    });
    const joined = await members(owner, result.tripId);
    expect(joined).toHaveLength(2);
    const membership = joined.filter(m => m.display_name === account.name);
    expect(membership).toHaveLength(1);
    expect(membership[0].role).toBe('MEMBER');
    result.memberId = membership[0].id;
    await owner.goto(`/trips/${result.tripId}/members`);
    await expect(owner.getByText('Huỳnh Bảo Quyên', { exact: true })).toBeVisible();
    await owner.reload();
    await expect(owner.getByText('Huỳnh Bảo Quyên', { exact: true })).toBeVisible();
    result.acceptedObserved = true;
    await android.reopen(result.tripId, tripTitle);
    expect(await members(owner, result.tripId)).toEqual(joined);
    await owner.screenshot({ path: test.info().outputPath('web-members-after-reopen.png') });
    result.persistenceObserved = true;
  } catch (error) {
    throw error;
  } finally {
    try {
      await writeFile(test.info().outputPath('w01-execution.json'), JSON.stringify(result, null, 2));
      await android.flush();
    } finally {
      try { await ownerContext.close(); await memberContext.close(); }
      finally { android.disconnect(); }
    }
  }
});

