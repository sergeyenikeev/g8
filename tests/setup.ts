import { afterEach, vi } from 'vitest';

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
  window.__KRUK_TEST_API__ = undefined;
  window.__KRUK_FORCE_STARTUP_ERROR__ = false;
});
