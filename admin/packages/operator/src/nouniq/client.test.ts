import { afterEach, describe, expect, it, vi } from 'vitest';
import { createNounIqOperatorClient, NounIqApiError } from './client';

const operator = { email: 'ops@wize.works' };
const client = createNounIqOperatorClient({ baseUrl: 'http://nouniq.test/', token: 'secret-token' });

function stubFetch(status: number, body: unknown) {
  const fetchMock = vi.fn(
    async (_url: string, _init: RequestInit) =>
      new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('createNounIqOperatorClient', () => {
  it('sends the token and who is acting, uncached', async () => {
    const f = stubFetch(200, { total: 0, items: [] });
    await client.listWorkspaces({ q: 'kestrel foods', show: 'sending', offset: 50 }, operator);
    const [url, init] = f.mock.calls[0]!;
    expect(url).toBe(
      'http://nouniq.test/internal/operator/workspaces?q=kestrel+foods&show=sending&offset=50'
    );
    expect(init.cache).toBe('no-store');
    expect(init.headers).toEqual({
      'x-nouniq-operator-token': 'secret-token',
      'x-nouniq-operator-email': 'ops@wize.works',
    });
  });

  it('posts a stop and a lock as JSON', async () => {
    const f = stubFetch(200, { canceled: 3 });
    await client.setInvites('w/1', { stopped: true, limit: null, note: 'Spam' }, operator);
    await client.setLock('a1', { locked: true, note: '' }, operator);
    expect(f.mock.calls.map(([url, init]) => [url, init.method, JSON.parse(init.body as string)])).toEqual([
      [
        'http://nouniq.test/internal/operator/workspaces/w%2F1/invites',
        'POST',
        { stopped: true, limit: null, note: 'Spam' },
      ],
      ['http://nouniq.test/internal/operator/accounts/a1/lock', 'POST', { locked: true, note: '' }],
    ]);
  });

  it("throws NounIQ's own sentence, or a fallback", async () => {
    stubFetch(401, { error: 'The operator token is wrong.' });
    await expect(client.getAccount('a1', operator)).rejects.toMatchObject({
      status: 401,
      message: 'The operator token is wrong.',
    });
    stubFetch(500, 'upstream exploded');
    const err = await client.listLog(0, operator).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(NounIqApiError);
    expect(err).toMatchObject({ status: 500, message: 'NounIQ answered 500.' });
  });

  it('reports status 0 when nothing answers', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('fetch failed'))));
    await expect(client.listLog(0, operator)).rejects.toMatchObject({ status: 0 });
  });
});
