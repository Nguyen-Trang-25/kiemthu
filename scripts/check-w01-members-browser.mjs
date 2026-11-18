// Synthetic browser regression only; not evidence that product W01 passed.
import { chromium } from '@playwright/test';
import { membersResponse } from './w01-members.mjs';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext();
  await context.addCookies([{ name: 'session', value: 'synthetic-test', url: 'http://w01.test' }]);
  let checks = 0;
  await context.route('http://w01.test/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname.startsWith('/api/')) {
      assert.match((await route.request().allHeaders()).cookie, /session=synthetic-test/);
      checks++;
      await route.fulfill({ json: { data: { items: [{ id: 'synthetic-member', left_at: null }], next_cursor: null } } });
    } else {
      await route.fulfill({ contentType: 'text/html', body: '<script>fetch("/api/v1/trips/trip-1/members?limit=100")</script>' });
    }
  });
  const owner = await context.newPage();
  for (let i = 0; i < 3; i++) {
    const result = await membersResponse(owner, 'http://w01.test', 'trip-1');
    assert.equal(result.status, 200);
    assert.equal(result.data.data.items[0].id, 'synthetic-member');
    assert.equal(context.pages().length, 1);
  }
  assert.equal(checks, 3);
  console.log('PASS: 3 Chromium reads; shared cookie; JSON retained after close; probe pages cleaned up. Synthetic API only.');
} finally {
  await browser.close();
}
