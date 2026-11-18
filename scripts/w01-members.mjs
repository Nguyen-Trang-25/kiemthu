// Observe the real UI request so the application's HTTP client supplies auth.
// Never copy tokens into test artifacts or issue an unauthenticated APIRequest.
export async function membersResponse(page, webUrl, tripId) {
  const origin = new URL(webUrl).origin;
  const path = `/api/v1/trips/${encodeURIComponent(tripId)}/members`;
  // A dedicated page shares the owner's cookies but cannot catch an in-flight
  // response from the previous members view while that document is unloading.
  const probe = await page.context().newPage();
  try {
  const [snapshot] = await Promise.all([
    probe.waitForResponse(response => {
      const url = new URL(response.url());
      return response.request().method() === 'GET' && url.origin === origin &&
        url.pathname === path && !url.searchParams.has('cursor');
    }, { timeout: 20000 }).then(async response => ({
      status: response.status(),
      // Consume the body before closing/navigating the page. Keep error status
      // even when an error response is HTML rather than JSON.
      data: response.status() === 200 ? await response.json() : null,
    })),
    // Full navigation reloads the query cache, including when already on this page.
    probe.goto(new URL(`/trips/${encodeURIComponent(tripId)}/members`, origin).href),
  ]);
  // Do not filter for 200 above: a genuine 401/403/500 must reach the assertion.
  return snapshot;
  } finally {
    await probe.close();
  }
}
