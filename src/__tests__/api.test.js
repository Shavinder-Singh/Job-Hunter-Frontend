import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api.js';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('api retries', () => {
  it('retries server errors even when the response includes a message', async () => {
    vi.useFakeTimers();
    globalThis.fetch = vi.fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 503,
        json: async () => ({ message: 'Database is starting' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ jobs: [] }),
      });

    const request = api('/jobs');
    await vi.advanceTimersByTimeAsync(600);

    await expect(request).resolves.toEqual({ jobs: [] });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('does not retry client errors', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ message: 'Invalid token' }),
    });

    await expect(api('/auth/me')).rejects.toMatchObject({
      message: 'Invalid token',
      status: 401,
    });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
