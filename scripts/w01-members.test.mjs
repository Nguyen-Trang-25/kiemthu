import { test } from 'node:test';
import assert from 'node:assert/strict';
import { membersResponse } from './w01-members.mjs';

const origin = 'http://localhost:54175';
const path = '/api/v1/trips/trip-1/members';
const response = (url, method = 'GET', status = 200) => ({
  url: () => url, request: () => ({ method: () => method }), status: () => status,
});

for (const status of [200, 401, 403, 500]) {
  test(`W01 observes fresh UI members response, preserving HTTP ${status}`, async () => {
    let predicate, resolveResponse, closed = false, bodyRead = false;
    const expected = response(origin + path + '?limit=100&include_left=false', 'GET', status);
    expected.json = async () => {
      assert.equal(closed, false, 'Body must be consumed before page closes');
      bodyRead = true;
      return { data: { items: [], next_cursor: null } };
    };
    const probe = {
      request: { get() { assert.fail('Must not bypass UI authentication'); } },
      waitForResponse(match, options) {
        predicate = match;
        assert.equal(options.timeout, 20000);
        return new Promise(resolve => { resolveResponse = resolve; });
      },
      async goto(url) {
        assert.equal(url, origin + '/trips/trip-1/members');
        assert.equal(typeof predicate, 'function', 'Listener must precede navigation');
        assert.equal(predicate(response(origin + path, 'POST')), false);
        assert.equal(predicate(response('http://other.test' + path)), false);
        assert.equal(predicate(response(origin + path.replace('trip-1', 'trip-2'))), false);
        assert.equal(predicate(response(origin + path + '?cursor=next')), false);
        assert.equal(predicate(expected), true);
        resolveResponse(expected);
      },
      async close() { closed = true; },
    };
    const page = {
      context: () => ({ newPage: async () => probe }),
      waitForResponse() { assert.fail('Must not observe stale requests on owner page'); },
      goto() { assert.fail('Must not navigate owner page'); },
    };
    assert.deepEqual(await membersResponse(page, origin, 'trip-1'), {
      status, data: status === 200 ? { data: { items: [], next_cursor: null } } : null,
    });
    assert.equal(closed, true);
    assert.equal(bodyRead, status === 200);
  });
}

test('Members probe closes on body-read failure without fabricating results', async () => {
  let closed = false;
  const probe = {
    waitForResponse: async () => ({ status: () => 200, json: async () => { throw Error('body unavailable'); } }),
    goto: async () => {}, close: async () => { closed = true; },
  };
  await assert.rejects(membersResponse({ context: () => ({ newPage: async () => probe }) }, origin, 'trip-1'), /body unavailable/);
  assert.equal(closed, true);
});
