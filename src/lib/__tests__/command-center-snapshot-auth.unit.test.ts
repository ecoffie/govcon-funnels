import { readFileSync } from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/command-center-snapshot', () => ({
  loadCommandCenterSnapshot: vi.fn(async () => ({ renderedLabel: 'test' })),
}));

import { GET } from '@/app/api/command-center/snapshot/route';
import { loadCommandCenterSnapshot } from '@/lib/command-center-snapshot';

const ORIGINAL_ENV = { ...process.env };
const ROOT = path.resolve(__dirname, '../../..');

function request(url: string, headers?: HeadersInit): NextRequest {
  return new NextRequest(url, { headers });
}

describe('command center snapshot auth', () => {
  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV };
    delete process.env.PURCHASES_ADMIN_PASSWORD;
    delete process.env.ADMIN_PASSWORD;
    vi.mocked(loadCommandCenterSnapshot).mockClear();
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  it('does not load monitoring data without the admin password', async () => {
    const res = await GET(request('https://govcongiants.com/api/command-center/snapshot'));

    expect(res.status).toBe(401);
    await expect(res.json()).resolves.toEqual({ error: 'Unauthorized' });
    expect(loadCommandCenterSnapshot).not.toHaveBeenCalled();
  });

  it('rejects a wrong password before reading monitoring data', async () => {
    process.env.PURCHASES_ADMIN_PASSWORD = 'real-admin-secret';

    const res = await GET(request('https://govcongiants.com/api/command-center/snapshot', {
      'x-admin-password': 'nope',
    }));

    expect(res.status).toBe(401);
    expect(loadCommandCenterSnapshot).not.toHaveBeenCalled();
  });

  it('returns the snapshot only after the admin password checks out', async () => {
    process.env.PURCHASES_ADMIN_PASSWORD = 'real-admin-secret';

    const res = await GET(request('https://govcongiants.com/api/command-center/snapshot', {
      'x-admin-password': 'real-admin-secret',
    }));

    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('private, no-store');
    await expect(res.json()).resolves.toEqual({ renderedLabel: 'test' });
    expect(loadCommandCenterSnapshot).toHaveBeenCalledOnce();
  });

  it('keeps the dashboard page from server-rendering the monitoring stores', () => {
    const page = readFileSync(path.join(ROOT, 'src/app/dashboard/command-center/page.tsx'), 'utf8');
    const view = readFileSync(path.join(ROOT, 'src/app/dashboard/command-center/CommandCenterView.tsx'), 'utf8');

    expect(page).not.toMatch(/ccClient|loadCommandCenterSnapshot|from\('synthetic_checks'\)|from\('lead_pipeline_log'\)|from\('site_events'\)/);
    expect(page).not.toMatch(/export default async function/);
    expect(view).toMatch(/import type \{ CommandCenterSnapshot \}/);
    expect(view).not.toMatch(/loadCommandCenterSnapshot|from\('synthetic_checks'\)|from\('lead_pipeline_log'\)|from\('site_events'\)|from\('cc_alert_log'\)/);
    expect(view).toMatch(/\/api\/command-center\/snapshot/);
  });
});
