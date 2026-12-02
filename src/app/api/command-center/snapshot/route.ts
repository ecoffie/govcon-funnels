/**
 * GET /api/command-center/snapshot — staff command-center view model.
 *
 * Auth: admin password (x-admin-password header, Bearer, or ?password=).
 * The dashboard page must not embed this payload; the client gate cannot
 * keep server-rendered children out of the RSC response.
 */
import { NextRequest, NextResponse } from 'next/server';
import { extractPassword, isAuthorized } from '@/lib/admin-auth';
import { loadCommandCenterSnapshot } from '@/lib/command-center-snapshot';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  if (!isAuthorized(extractPassword(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const snapshot = await loadCommandCenterSnapshot();
    return NextResponse.json(snapshot, {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch (err) {
    console.error('command-center snapshot failed:', err);
    return NextResponse.json({ error: 'Failed to load command center' }, { status: 500 });
  }
}
