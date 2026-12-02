import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRocketEaseOperatorClient, RocketEaseApiError } from './client';

const operator = { id: 'op_1', email: 'ops@wize.works' };

function stubFetch(status: number, body: unknown) {
  const fetchMock = vi.fn(async () =>
    typeof body === 'string'
      ? new Response(body, { status })
      : new Response(JSON.stringify(body), {
          status,
          headers: { 'content-type': 'application/json' },
        })
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function call(fetchMock: ReturnType<typeof stubFetch>) {
  const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  return { url, init, headers: init.headers as Record<string, string> };
}

const client = createRocketEaseOperatorClient({
  baseUrl: 'http://platform.test/',
  token: 'secret-token',
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('createRocketEaseOperatorClient', () => {
  it('sends the token, operator id and email on every call, uncached', async () => {
    const fetchMock = stubFetch(200, { items: [], total: 0, ceilingUsd: 25, month: '2026-12' });
    await client.listOrganizations({}, operator);
    const { url, init, headers } = call(fetchMock);
    expect(url).toBe('http://platform.test/internal/operator/organizations');
    expect(init.method).toBe('GET');
    expect(init.cache).toBe('no-store');
    expect(headers['x-rocketease-operator-token']).toBe('secret-token');
    expect(headers['x-rocketease-operator-id']).toBe('op_1');
    expect(headers['x-rocketease-operator-email']).toBe('ops@wize.works');
  });

  it('builds the list query from the params it is given', async () => {
    const fetchMock = stubFetch(200, { items: [], total: 0, ceilingUsd: 25, month: '2026-12' });
    await client.listOrganizations(
      { q: 'demo agency', beta: 'music.library', limit: 50, offset: 50 },
      operator
    );
    expect(call(fetchMock).url).toBe(
      'http://platform.test/internal/operator/organizations?q=demo+agency&beta=music.library&limit=50&offset=50'
    );
  });

  it('posts a beta change as JSON to the organization', async () => {
    const beta = { feature: 'music.library', label: 'Music library', on: true };
    const fetchMock = stubFetch(200, { beta });
    const input = { feature: 'music.library', enabled: true, note: 'Pilot', expiresAt: null };
    const result = await client.setBeta('org/1', input, operator);
    const { url, init, headers } = call(fetchMock);
    expect(url).toBe('http://platform.test/internal/operator/organizations/org%2F1/betas');
    expect(init.method).toBe('POST');
    expect(headers['content-type']).toBe('application/json');
    expect(JSON.parse(init.body as string)).toEqual(input);
    expect(result.beta).toEqual(beta);
  });

  it('asks for a month only when one is given', async () => {
    const fetchMock = stubFetch(200, {});
    await client.getSpend('2026-11', operator);
    await client.getSpend(undefined, operator);
    expect(fetchMock.mock.calls.map((c) => (c as unknown as [string])[0])).toEqual([
      'http://platform.test/internal/operator/spend?month=2026-11',
      'http://platform.test/internal/operator/spend',
    ]);
  });

  it("throws RocketEase's own sentence with the status", async () => {
    stubFetch(401, { error: 'The operator token is wrong.' });
    const err = await client.getOrganization('org_1', operator).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(RocketEaseApiError);
    expect(err).toMatchObject({ status: 401, message: 'The operator token is wrong.' });
  });

  it('falls back to the status when the error body is not JSON', async () => {
    stubFetch(500, 'upstream exploded');
    await expect(client.getOrganization('org_1', operator)).rejects.toMatchObject({
      status: 500,
      message: 'RocketEase answered 500.',
    });
  });

  it('reports status 0 when nothing answers', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('fetch failed');
      })
    );
    await expect(client.getSpend(undefined, operator)).rejects.toMatchObject({
      status: 0,
      message: 'Could not reach RocketEase at http://platform.test.',
    });
  });
});
