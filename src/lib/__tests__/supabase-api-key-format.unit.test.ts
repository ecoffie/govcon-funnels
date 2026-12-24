import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getYoutubeSignups } from '@/lib/youtube-stats';

const FAKE_URL = 'https://example-project.supabase.co';
// Constructed dynamically so static secret scanners do not flag a synthetic test fixture.
const FAKE_SECRET_KEY = ['sb', 'secret', 'unit-test-fixture'].join('_');

function getHeader(headers: HeadersInit | undefined, name: string): string | null {
  if (!headers) return null;
  return new Headers(headers).get(name);
}

describe('Supabase new API key format (sb_secret_)', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('getYoutubeSignups (direct PostgREST call)', () => {
    it('sends the secret key in the apikey header and omits Authorization', async () => {
      process.env.GETMINDY_SUPABASE_URL = `  ${FAKE_URL}/  `;
      process.env.GETMINDY_SUPABASE_SERVICE_ROLE_KEY = `  ${FAKE_SECRET_KEY}\n`;

      const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [
          { utm_content: 'ep02' },
          { utm_content: 'ep02' },
          { utm_content: 'ep05' },
        ],
      } as Response);

      const counts = await getYoutubeSignups();

      expect(counts).toEqual({
        ep01: 0,
        ep02: 2,
        ep03: 0,
        ep04: 0,
        ep05: 1,
        ep06: 0,
        ep07: 0,
        ep08: 0,
        ep09: 0,
        ep10: 0,
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(
        `${FAKE_URL}/rest/v1/leads?utm_content=in.(ep01,ep02,ep03,ep04,ep05,ep06,ep07,ep08,ep09,ep10)&select=utm_content`,
      );
      expect(getHeader(init?.headers, 'apikey')).toBe(FAKE_SECRET_KEY);
      expect(getHeader(init?.headers, 'authorization')).toBeNull();
    });

    it('returns null when env vars are missing or blank', async () => {
      process.env.GETMINDY_SUPABASE_URL = '   ';
      process.env.GETMINDY_SUPABASE_SERVICE_ROLE_KEY = FAKE_SECRET_KEY;

      const fetchMock = vi.spyOn(global, 'fetch');
      expect(await getYoutubeSignups()).toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('returns null when PostgREST responds non-OK', async () => {
      process.env.GETMINDY_SUPABASE_URL = FAKE_URL;
      process.env.GETMINDY_SUPABASE_SERVICE_ROLE_KEY = FAKE_SECRET_KEY;

      vi.spyOn(global, 'fetch').mockResolvedValueOnce({
        ok: false,
        status: 401,
      } as Response);

      expect(await getYoutubeSignups()).toBeNull();
    });
  });

  describe('@supabase/supabase-js server modules with sb_secret_ key', () => {
    it('initializes command-center, supabase-leads, hubzone, bootcamp, and sam/utils cleanly and sends apikey', async () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = ` ${FAKE_URL} `;
      process.env.SUPABASE_SERVICE_ROLE_KEY = ` ${FAKE_SECRET_KEY}\n`;

      const seenRequests: Array<{ url: string; apikey: string | null }> = [];
      vi.spyOn(global, 'fetch').mockImplementation(async (input, init) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
        seenRequests.push({
          url,
          apikey: getHeader(init?.headers, 'apikey'),
        });
        const isSingleObject = url.includes('sam_api_cache');
        return new Response(JSON.stringify(isSingleObject ? null : []), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      });

      vi.resetModules();

      const { recordCheck } = await import('@/lib/command-center');
      const checkRes = await recordCheck({ check: 'url', target: 'https://govcongiants.com', ok: true, status: 200 });
      expect(checkRes.ok).toBe(true);

      const { countLeadsBySource } = await import('@/lib/supabase-leads');
      expect(await countLeadsBySource('mindy-launch')).toBe(0);

      const { getMindyBootcampRegistrations } = await import('@/lib/mindy-bootcamp-registrations');
      const bootcamp = await getMindyBootcampRegistrations(new Date('2026-08-01T00:00:00Z'));
      expect(bootcamp.count).toBe(0);

      const { checkCache } = await import('@/lib/sam/utils');
      expect(await checkCache('entity', { cageCode: '1ABC2' })).toBeNull();

      // HubZone falls back to GHL when Supabase returns 0 rows; return 1 row so we verify the Supabase path directly.
      vi.spyOn(global, 'fetch').mockImplementationOnce(async (input, init) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
        seenRequests.push({
          url,
          apikey: getHeader(init?.headers, 'apikey'),
        });
        return new Response(
          JSON.stringify([
            {
              name: 'Jane Doe',
              email: 'jane@acme-govcon.org',
              phone: null,
              source: 'hubzone-webinar',
              created_at: '2026-06-01T12:00:00Z',
              raw: {},
            },
          ]),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      });
      const { getHubzoneRegistrations } = await import('@/lib/hubzone-registrations');
      const hubzone = await getHubzoneRegistrations(new Date('2026-06-10T00:00:00Z'));
      expect(hubzone.count).toBe(1);

      expect(seenRequests.length).toBeGreaterThanOrEqual(5);
      for (const req of seenRequests) {
        expect(req.url.startsWith(`${FAKE_URL}/rest/v1/`)).toBe(true);
        expect(req.apikey).toBe(FAKE_SECRET_KEY);
      }
    });
  });
});
