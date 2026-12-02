'use client';

import { useEffect, useState } from 'react';
import { useDashboardAuth } from '../_components/DashboardAuthGate';
import type { CommandCenterSnapshot } from '@/lib/command-center-snapshot';

function pct(n: number, d: number): string {
  if (!d) return '—';
  return `${((n / d) * 100).toFixed(1)}%`;
}

function Pill({ ok, label }: { ok: boolean | null; label: string }) {
  const cls =
    ok === null
      ? 'bg-slate-700 text-slate-300'
      : ok
        ? 'bg-green-900/60 text-green-400 border border-green-700'
        : 'bg-red-900/60 text-red-400 border border-red-700';
  return <span className={`rounded px-2 py-0.5 text-xs font-semibold ${cls}`}>{label}</span>;
}

function StateBadge({ label }: { label: string }) {
  return (
    <span className="rounded border border-amber-700 bg-amber-900/50 px-2 py-0.5 text-xs font-semibold text-amber-300">
      {label}
    </span>
  );
}

function FeedNotice({ error }: { error: string | null }) {
  if (!error) return null;
  return <p className="mb-2 text-xs text-amber-300">Monitoring unavailable — {error}</p>;
}

function Bar({ value, max, color = 'bg-green-500' }: { value: number; max: number; color?: string }) {
  const w = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div className="h-2 w-full rounded bg-slate-800">
      <div className={`h-2 rounded ${color}`} style={{ width: `${w}%` }} />
    </div>
  );
}

export default function CommandCenterView() {
  const { authHeaders, signOut } = useDashboardAuth();
  const [snapshot, setSnapshot] = useState<CommandCenterSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/command-center/snapshot', { headers: authHeaders, cache: 'no-store' })
      .then(async (res) => {
        if (res.status === 401) {
          signOut();
          throw new Error('Session expired — please sign in again.');
        }
        if (!res.ok) throw new Error('Failed to load command center');
        return res.json() as Promise<CommandCenterSnapshot>;
      })
      .then((data) => {
        if (!cancelled) setSnapshot(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load command center');
      });
    return () => {
      cancelled = true;
    };
    // Load once after the staff gate mounts this view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-red-900/50 bg-slate-900/70 p-6 text-red-400">
        {error}
      </div>
    );
  }

  if (!snapshot) {
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-8 text-center text-slate-400">
        Loading command center…
      </div>
    );
  }

  return <CommandCenterPanels snapshot={snapshot} />;
}

export function CommandCenterPanels({ snapshot }: { snapshot: CommandCenterSnapshot }) {
  const { checks, latency, jsErrors, funnel } = snapshot;

  return (
    <div className="space-y-10">
      <div className="flex items-baseline justify-between">
        <h2 className="text-2xl font-bold text-white">Command Center</h2>
        <p className="text-sm text-slate-500">
          Rendered {snapshot.renderedLabel} ET · live data
        </p>
      </div>

      {snapshot.unavailable.length > 0 && (
        <div role="alert" className="rounded-xl border border-amber-700 bg-amber-950/40 p-4">
          <p className="text-sm font-semibold text-amber-300">Monitoring unavailable — panels below that depend on these stores are NOT showing real data:</p>
          <ul className="mt-2 list-disc pl-5 text-xs text-amber-200">
            {snapshot.unavailable.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <section>
        <h3 className="mb-3 text-lg font-semibold text-green-400">Is everything working right now?</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Canary lead</p>
            <span className="inline-block rounded-full bg-slate-700 px-2 py-0.5 text-xs font-semibold text-slate-300">RETIRED</span>
            <p className="mt-2 text-xs text-slate-400">
              Retired 2026-10-03 — it submitted fake leads through the live pipeline. No longer runs.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Its fake signups are in funnel_leads (canary+…@example.com) — historical synthetic submissions, not
              monitoring results. No canary check results were ever saved.
            </p>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Uptime{checks.state === 'ok' ? ` (${checks.urlCount} URLs)` : ''}</p>
            {checks.state === 'unavailable' ? (
              <>
                <StateBadge label="MONITORING UNAVAILABLE" />
                <p className="mt-2 text-xs text-amber-300">{checks.error}</p>
              </>
            ) : checks.urlCount === 0 ? (
              <>
                <StateBadge label="NO OBSERVATIONS YET" />
                <p className="mt-2 text-xs text-slate-400">No URL check results in the last 2 hours.</p>
              </>
            ) : (
              <Pill ok={checks.failureCount === 0} label={checks.failureCount === 0 ? `${checks.urlCount}/${checks.urlCount} UP` : `${checks.failureCount} DOWN`} />
            )}
            {checks.failures.map((f) => (
              <p key={f.target} className="mt-1 truncate text-xs text-red-400">
                {f.target} — {f.detail}
              </p>
            ))}
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Lead API latency (24h)</p>
            {latency.error ? (
              <>
                <StateBadge label="MONITORING UNAVAILABLE" />
                <p className="mt-2 text-xs text-amber-300">{latency.error}</p>
              </>
            ) : latency.count === 0 ? (
              <>
                <StateBadge label="NO OBSERVATIONS YET" />
                <p className="mt-2 text-xs text-slate-400">No leads logged in the last 24 hours.</p>
              </>
            ) : (
              <>
                <p className="text-xl font-bold text-white">{latency.p50}ms</p>
                <p className="text-xs text-slate-400">p50 · p95 {latency.p95}ms · {latency.count} leads</p>
              </>
            )}
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">JS errors (24h)</p>
            {jsErrors.state === 'unavailable' ? (
              <>
                <StateBadge label="MONITORING UNAVAILABLE" />
                <p className="mt-2 text-xs text-amber-300">{jsErrors.error}</p>
              </>
            ) : jsErrors.state === 'empty' ? (
              <>
                <StateBadge label="NO OBSERVATIONS YET" />
                <p className="mt-2 text-xs text-slate-400">No site beacon events in 7 days, so a zero here would mean nothing.</p>
              </>
            ) : (
              <>
                <p className={`text-xl font-bold ${jsErrors.count24h > 20 ? 'text-red-400' : 'text-white'}`}>{jsErrors.count24h}</p>
                <p className="text-xs text-slate-400">prior 24h: {jsErrors.prior24h}</p>
              </>
            )}
          </div>
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-lg font-semibold text-green-400">Did the last change break anything?</h3>
        <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
          {snapshot.deploys.length === 0 ? (
            <p className="text-sm text-slate-500">Set VERCEL_API_TOKEN to show production deploys here.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-slate-400">
                  <th className="pb-2">Project</th>
                  <th className="pb-2">Deploy</th>
                  <th className="pb-2">Commit</th>
                  <th className="pb-2">When (ET)</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.deploys.map((d) => (
                  <tr key={d.project} className="border-t border-slate-800">
                    <td className="py-2 font-mono text-slate-300">{d.project}</td>
                    <td className="py-2"><Pill ok={d.state === 'READY'} label={d.state} /></td>
                    <td className="py-2 text-slate-300"><span className="mr-2 font-mono text-green-400">{d.sha}</span>{d.message}</td>
                    <td className="py-2 text-slate-400">{d.created}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-lg font-semibold text-green-400">What are visitors doing? (7 days)</h3>
        <FeedNotice error={funnel.eventsError} />
        <div className="grid gap-4 md:grid-cols-4">
          {[
            { label: 'Page views', value: funnel.pageViews, unavailable: !!funnel.eventsError },
            { label: 'CTA clicks', value: funnel.ctaClicks, unavailable: !!funnel.eventsError },
            { label: 'Form submits', value: funnel.formSubmits, unavailable: !!funnel.eventsError },
            { label: 'Leads delivered', value: funnel.leads7d, unavailable: !!funnel.pipelineError },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{s.label}</p>
              {s.unavailable ? (
                <>
                  <p className="mt-1 text-2xl font-bold text-slate-500">—</p>
                  <p className="mt-2 text-xs text-amber-300">unavailable</p>
                </>
              ) : (
                <>
                  <p className="mt-1 text-2xl font-bold text-white">{s.value}</p>
                  <div className="mt-2"><Bar value={s.value} max={funnel.pageViews || 1} /></div>
                </>
              )}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-lg font-semibold text-green-400">Top clicked elements (7 days)</h3>
        <FeedNotice error={funnel.eventsError} />
        <div className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-900/70 p-4">
          {snapshot.topClicks.length === 0 ? (
            <p className="text-sm text-slate-500">No click data yet — the beacon ships with the next govcon-giants-site deploy.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-slate-400">
                  <th className="pb-2">Element</th>
                  <th className="pb-2">Page</th>
                  <th className="pb-2 text-right">Clicks</th>
                  <th className="pb-2 text-right">% of clicks</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.topClicks.map((c, i) => (
                  <tr key={i} className="border-t border-slate-800">
                    <td className="max-w-[280px] truncate py-2 text-slate-200">{c.label}</td>
                    <td className="py-2 font-mono text-xs text-slate-400">{c.page}</td>
                    <td className="py-2 text-right font-semibold text-white">{c.count}</td>
                    <td className="py-2 text-right text-slate-400">{pct(c.count, funnel.ctaClicks)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-lg font-semibold text-green-400">Are leads flowing end-to-end? (30 days)</h3>
        <FeedNotice error={funnel.pipelineError} />
        <div className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-900/70 p-4">
          {snapshot.sources.length === 0 ? (
            <p className="text-sm text-slate-500">No pipeline data yet — logging starts with the next govcon-funnels deploy.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-slate-400">
                  <th className="pb-2">Source</th>
                  <th className="pb-2 text-right">Leads</th>
                  <th className="pb-2 text-right">GHL</th>
                  <th className="pb-2 text-right">Supabase</th>
                  <th className="pb-2 text-right">Email</th>
                  <th className="pb-2">Flag</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.sources.map((s) => (
                  <tr key={s.source} className="border-t border-slate-800">
                    <td className="max-w-[240px] truncate py-2 font-mono text-xs text-slate-200">{s.source}</td>
                    <td className="py-2 text-right font-semibold text-white">{s.total}</td>
                    <td className="py-2 text-right text-slate-300">{s.ghl}</td>
                    <td className="py-2 text-right text-slate-300">{s.supabase}</td>
                    <td className="py-2 text-right text-slate-300">{s.email}</td>
                    <td className="py-2">{s.healthy ? <Pill ok label="healthy" /> : <Pill ok={false} label="UNDER 95%" />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-lg font-semibold text-green-400">Top JS errors (7 days)</h3>
        <FeedNotice error={funnel.eventsError} />
        <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
          {snapshot.topErrors.length === 0 ? (
            <p className="text-sm text-green-400">No JS errors recorded. ✅</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {snapshot.topErrors.map((item) => (
                <li key={item.message} className="flex items-start justify-between gap-4 border-b border-slate-800 pb-2">
                  <span className="font-mono text-xs text-red-300">{item.message}</span>
                  <span className="shrink-0 font-semibold text-white">{item.count}×</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
