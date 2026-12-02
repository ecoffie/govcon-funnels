/**
 * /dashboard/command-center — staff observability.
 *
 * Do not load monitoring data in this file. The password gate in the
 * dashboard layout is a client component, and Next.js serializes
 * server-rendered children into the RSC payload before that gate hides
 * them. Live data is fetched after sign-in from
 * GET /api/command-center/snapshot.
 */
import CommandCenterView from './CommandCenterView';

export default function CommandCenterPage() {
  return <CommandCenterView />;
}
