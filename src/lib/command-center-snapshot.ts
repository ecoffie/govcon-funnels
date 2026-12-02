/**
 * Staff-only command center view model.
 *
 * The dashboard password gate is a client component. Next.js still serializes
 * server-rendered page output into the RSC payload before that gate decides
 * whether to show it, so this loader must run only from an authenticated
 * route handler — never from the /dashboard/command-center page itself.
 */
import { ccClient } from '@/lib/command-center';

const VERCEL_TEAM = 'team_w3016JFXskPwzWfNUjFO8fes';
const VERCEL_PROJECTS = ['govcon-giants-site', 'govcon-funnels'];
const NO_DB = 'Supabase not configured';

interface Loaded<T> {
  rows: T[];
  error: string | null;
}

type FeedState = 'unavailable' | 'empty' | 'ok';

function feedState(l: { rows: unknown[]; error: string | null }): FeedState {
  if (l.error) return 'unavailable';
  return l.rows.length === 0 ? 'empty' : 'ok';
}

interface CheckStatus {
  check: string;
  target: string;
  ok: boolean;
  ts: string;
  duration_ms: number | null;
  detail: string | null;
}

interface DeployInfo {
  project: string;
  sha: string;
  message: string;
  created: string;
  state: string;
}

interface PipelineRow {
  ts: string;
  source: string;
  duplicate: boolean;
  ghl_ok: boolean | null;
  supabase_ok: boolean | null;
  slack_ok: boolean | null;
  email_ok: boolean | null;
  duration_ms: number | null;
}

interface EventRow {
  ts: string;
  event: string;
  label: string | null;
  page: string | null;
  meta: Record<string, unknown> | null;
}

async function loadDeploys(): Promise<DeployInfo[]> {
  const token = process.env.VERCEL_API_TOKEN;
  if (!token) return [];
  const out: DeployInfo[] = [];
  for (const project of VERCEL_PROJECTS) {
    try {
      const res = await fetch(
        `https://api.vercel.com/v6/deployments?projectId=${project}&teamId=${VERCEL_TEAM}&limit=1&target=production`,
        { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' },
      );
      const json = await res.json();
      const d = json.deployments?.[0];
      if (d) {
        out.push({
          project,
          sha: (d.meta?.githubCommitSha ?? '').slice(0, 7),
          message: (d.meta?.githubCommitMessage ?? '').split('\n')[0].slice(0, 80),
          created: new Date(d.created).toLocaleString('en-US', { timeZone: 'America/New_York' }),
          state: d.state,
        });
      }
    } catch {
      /* show what we have */
    }
  }
  return out;
}

async function loadLatestChecks(): Promise<Loaded<CheckStatus>> {
  if (!ccClient) return { rows: [], error: NO_DB };
  const since = new Date(Date.now() - 2 * 3600_000).toISOString();
  const { data, error } = await ccClient
    .from('synthetic_checks')
    .select('check,target,ok,ts,duration_ms,detail')
    .gte('ts', since)
    .order('ts', { ascending: false })
    .limit(500);
  if (error) return { rows: [], error: `synthetic_checks: ${error.message}` };
  const seen = new Map<string, CheckStatus>();
  for (const r of data ?? []) {
    const key = `${r.check}|${r.target}`;
    if (!seen.has(key)) seen.set(key, r as CheckStatus);
  }
  return { rows: [...seen.values()], error: null };
}

async function loadPipeline(days: number): Promise<Loaded<PipelineRow>> {
  if (!ccClient) return { rows: [], error: NO_DB };
  const since = new Date(Date.now() - days * 86400_000).toISOString();
  const { data, error } = await ccClient
    .from('lead_pipeline_log')
    .select('ts,source,duplicate,ghl_ok,supabase_ok,slack_ok,email_ok,duration_ms')
    .gte('ts', since)
    .order('ts', { ascending: false })
    .limit(5000);
  if (error) return { rows: [], error: `lead_pipeline_log: ${error.message}` };
  return { rows: (data ?? []) as PipelineRow[], error: null };
}

async function loadEvents(days: number): Promise<Loaded<EventRow>> {
  if (!ccClient) return { rows: [], error: NO_DB };
  const since = new Date(Date.now() - days * 86400_000).toISOString();
  const { data, error } = await ccClient
    .from('site_events')
    .select('ts,event,label,page,meta')
    .gte('ts', since)
    .order('ts', { ascending: false })
    .limit(10000);
  if (error) return { rows: [], error: `site_events: ${error.message}` };
  return { rows: (data ?? []) as EventRow[], error: null };
}

async function loadErrorCount(sinceIso: string): Promise<{ count: number; error: string | null }> {
  if (!ccClient) return { count: 0, error: NO_DB };
  const { count, error } = await ccClient
    .from('site_events')
    .select('id', { count: 'exact', head: true })
    .eq('event', 'js_error')
    .gte('ts', sinceIso);
  if (error) return { count: 0, error: `site_events: ${error.message}` };
  if (count === null) return { count: 0, error: 'site_events: count unavailable (table missing or unreadable)' };
  return { count, error: null };
}

async function loadAlertingError(): Promise<string | null> {
  if (!ccClient) return NO_DB;
  const { error } = await ccClient.from('cc_alert_log').select('id').limit(1);
  return error
    ? `cc_alert_log: ${error.message} — ALERTING PAUSED: failing checks will NOT be alerted to Slack until this is fixed`
    : null;
}

function pct(n: number, d: number): string {
  if (!d) return '—';
  return `${((n / d) * 100).toFixed(1)}%`;
}

export interface CommandCenterSnapshot {
  renderedLabel: string;
  unavailable: string[];
  checks: {
    state: FeedState;
    error: string | null;
    urlCount: number;
    failureCount: number;
    failures: { target: string; ok: boolean; detail: string | null }[];
  };
  latency: {
    error: string | null;
    p50: number | null;
    p95: number | null;
    count: number;
  };
  jsErrors: {
    state: FeedState;
    error: string | null;
    count24h: number;
    prior24h: number;
  };
  deploys: DeployInfo[];
  funnel: {
    eventsError: string | null;
    pipelineError: string | null;
    pageViews: number;
    ctaClicks: number;
    formSubmits: number;
    leads7d: number;
  };
  topClicks: { label: string; page: string; count: number }[];
  sources: {
    source: string;
    total: number;
    ghl: string;
    supabase: string;
    email: string;
    healthy: boolean;
  }[];
  topErrors: { message: string; count: number }[];
}

export async function loadCommandCenterSnapshot(): Promise<CommandCenterSnapshot> {
  const now = Date.now();
  const [deploys, checksFeed, pipelineFeed, eventsFeed, errors24hRes, errorsPrev24hRes, alertingError] = await Promise.all([
    loadDeploys(),
    loadLatestChecks(),
    loadPipeline(30),
    loadEvents(7),
    loadErrorCount(new Date(now - 86400_000).toISOString()),
    loadErrorCount(new Date(now - 2 * 86400_000).toISOString()),
    loadAlertingError(),
  ]);
  const checks = checksFeed.rows;
  const pipeline = pipelineFeed.rows;
  const events = eventsFeed.rows;
  const errors24h = errors24hRes.count;
  const errorsPrior = errorsPrev24hRes.count - errors24h;
  const errorCountError = errors24hRes.error ?? errorsPrev24hRes.error;
  const unavailable = [alertingError, checksFeed.error, pipelineFeed.error, eventsFeed.error ?? errorCountError].filter(
    (e): e is string => !!e,
  );

  const pageViews = events.filter((e) => e.event === 'page_view').length;
  const ctaClicks = events.filter((e) => e.event === 'cta_click').length;
  const formSubmits = events.filter((e) => e.event === 'form_submit').length;
  const leads7d = pipeline.filter((p) => !p.duplicate && p.source !== 'canary' && now - new Date(p.ts).getTime() < 7 * 86400_000);

  const lat = pipeline
    .filter((p) => p.duration_ms != null && now - new Date(p.ts).getTime() < 86400_000)
    .map((p) => p.duration_ms!)
    .sort((a, b) => a - b);
  const p50 = lat.length ? lat[Math.floor(lat.length * 0.5)] : null;
  const p95 = lat.length ? lat[Math.floor(lat.length * 0.95)] : null;

  const clickCounts = new Map<string, { label: string; page: string; count: number }>();
  for (const e of events) {
    if (e.event !== 'cta_click' && e.event !== 'outbound_click') continue;
    const key = `${e.label}|${e.page}`;
    const cur = clickCounts.get(key) ?? { label: e.label ?? '?', page: e.page ?? '?', count: 0 };
    cur.count++;
    clickCounts.set(key, cur);
  }
  const topClicks = [...clickCounts.values()].sort((a, b) => b.count - a.count).slice(0, 25);

  const errorCounts = new Map<string, number>();
  for (const e of events) {
    if (e.event !== 'js_error') continue;
    const key = `${e.label} (${e.page})`;
    errorCounts.set(key, (errorCounts.get(key) ?? 0) + 1);
  }
  const topErrors = [...errorCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);

  const bySource = new Map<string, { total: number; ghl: number[]; supabase: number[]; email: number[] }>();
  for (const p of pipeline) {
    if (p.duplicate || p.source === 'canary') continue;
    const cur = bySource.get(p.source) ?? { total: 0, ghl: [], supabase: [], email: [] };
    cur.total++;
    if (p.ghl_ok !== null) cur.ghl.push(p.ghl_ok ? 1 : 0);
    if (p.supabase_ok !== null) cur.supabase.push(p.supabase_ok ? 1 : 0);
    if (p.email_ok !== null) cur.email.push(p.email_ok ? 1 : 0);
    bySource.set(p.source, cur);
  }
  const sources = [...bySource.entries()].sort((a, b) => b[1].total - a[1].total);

  const urlChecks = checks.filter((c) => c.check === 'url');
  const urlFailures = urlChecks.filter((c) => !c.ok);

  return {
    renderedLabel: new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }),
    unavailable,
    checks: {
      state: feedState(checksFeed),
      error: checksFeed.error,
      urlCount: urlChecks.length,
      failureCount: urlFailures.length,
      failures: urlFailures.slice(0, 3).map((f) => ({ target: f.target, ok: f.ok, detail: f.detail })),
    },
    latency: {
      error: pipelineFeed.error,
      p50,
      p95,
      count: lat.length,
    },
    jsErrors: {
      state: errorCountError ? 'unavailable' : feedState(eventsFeed),
      error: eventsFeed.error ?? errorCountError,
      count24h: errors24h,
      prior24h: Math.max(0, errorsPrior),
    },
    deploys,
    funnel: {
      eventsError: eventsFeed.error,
      pipelineError: pipelineFeed.error,
      pageViews,
      ctaClicks,
      formSubmits,
      leads7d: leads7d.length,
    },
    topClicks,
    sources: sources.map(([source, s]) => {
      const rate = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 1);
      const worst = Math.min(rate(s.ghl), rate(s.supabase), rate(s.email));
      return {
        source,
        total: s.total,
        ghl: pct(s.ghl.reduce((a, b) => a + b, 0), s.ghl.length),
        supabase: pct(s.supabase.reduce((a, b) => a + b, 0), s.supabase.length),
        email: pct(s.email.reduce((a, b) => a + b, 0), s.email.length),
        healthy: worst >= 0.95,
      };
    }),
    topErrors: topErrors.map(([message, count]) => ({ message, count })),
  };
}
