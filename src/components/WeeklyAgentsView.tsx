import { useMemo } from 'react';
import { Play } from 'lucide-react';
import type {
  AdEvaluation,
  AdItem,
  WeeklyAgent,
} from '../types/breltz';
import { DIAGNOSIS_PROXY } from '../data/sandboxData';
import { formatDateShort, formatINR } from '../lib/rules';

interface WeeklyAgentsViewProps {
  agents: WeeklyAgent[];
  evaluatedAds: { ad: AdItem; evaluation: AdEvaluation }[];
  onPracticeRun: (agentId: WeeklyAgent['id']) => void;
  onToggleLive: (agentId: WeeklyAgent['id']) => void;
  onToggleEnabled: (agentId: WeeklyAgent['id']) => void;
  onSelectAd: (adId: string) => void;
}

export function WeeklyAgentsView({
  agents,
  evaluatedAds,
  onPracticeRun,
  onToggleLive,
  onToggleEnabled,
  onSelectAd,
}: WeeklyAgentsViewProps) {
  const boardSummary = useMemo(() => {
    const maturedOrders = evaluatedAds.reduce(
      (s, i) => s + i.ad.maturedOrders,
      0,
    );
    const maturedReturned = evaluatedAds.reduce(
      (s, i) => s + i.ad.maturedReturnedItems,
      0,
    );
    const webReturnPct =
      maturedOrders > 0 ? (maturedReturned / maturedOrders) * 100 : 21.4;
    const avgMarginPct =
      evaluatedAds.reduce((s, i) => s + i.ad.contributionMarginPct, 0) /
      Math.max(
        evaluatedAds.filter((i) => i.ad.contributionMarginPct > 0).length,
        1,
      );
    return {
      webReturnPct,
      avgMarginPct,
      rtoBlended: DIAGNOSIS_PROXY.rtoSplit.blendedRtoPct,
    };
  }, [evaluatedAds]);

  const showCompetitorWatch = Boolean(
    agents.find((a) => a.id === 'competitor_watch')?.enabled,
  );

  return (
    <div className="space-y-7">
      <section className="space-y-2 max-w-2xl">
        <h1 className="font-display text-[38px] font-normal tracking-[-0.025em] text-ink leading-[1.08]">
          Monday board
        </h1>
        <p className="text-[14px] text-ink-secondary leading-relaxed">
          Weekly draft checks you practise-run on proxy data before making live.
          Nothing sends automatically without your yes.
        </p>
      </section>

      {/* Calm Summary + Ad table split (mirroring Out-of-stock guard screengrab) */}
      <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-5 items-start">
        <section className="bg-surface border border-line rounded-xl p-6 space-y-5">
          <div className="text-[14px] font-semibold text-ink">Summary</div>
          <div className="grid grid-cols-2 gap-y-5 gap-x-4">
            <div>
              <div className="font-display text-[34px] leading-none text-ink tabular-nums">
                {boardSummary.webReturnPct.toFixed(1)}%
              </div>
              <div className="text-[12px] text-ink-muted mt-1">
                Web returns (&lt;12%)
              </div>
            </div>
            <div>
              <div className="font-display text-[34px] leading-none text-ink tabular-nums">
                {boardSummary.avgMarginPct.toFixed(1)}%
              </div>
              <div className="text-[12px] text-ink-muted mt-1">
                Margin (18% goal)
              </div>
            </div>
            <div>
              <div className="font-display text-[30px] leading-none text-ink tabular-nums">
                {boardSummary.rtoBlended}%
              </div>
              <div className="text-[12px] text-ink-muted mt-1">
                RTO (separate)
              </div>
            </div>
          </div>
          <p className="text-[13px] text-ink-secondary leading-relaxed pt-3 border-t border-line">
            Provisional ads inside their return window are marked clearly and
            never counted as kept sales.
          </p>
        </section>

        <section className="bg-surface border border-line rounded-xl overflow-hidden">
          <div className="px-6 py-3.5 border-b border-line hidden sm:grid sm:grid-cols-[minmax(190px,1.4fr)_90px_95px_95px_100px] gap-4 text-[12px] font-medium text-ink-muted">
            <span>Ad</span>
            <span className="text-right">Spend/day</span>
            <span className="text-right">Kept ROAS</span>
            <span className="text-right">Returns</span>
            <span className="text-right">Status</span>
          </div>

          <div className="divide-y divide-line">
            {evaluatedAds.map(({ ad, evaluation }) => {
              const isProvisional = evaluation.actionType === 'wait';
              return (
                <button
                  key={ad.id}
                  type="button"
                  onClick={() => onSelectAd(ad.id)}
                  className="w-full text-left px-6 py-3.5 grid grid-cols-1 sm:grid-cols-[minmax(190px,1.4fr)_90px_95px_95px_100px] gap-1.5 sm:gap-4 items-center text-[13px] hover:bg-canvas/60 transition-colors cursor-pointer"
                >
                  <span className="font-medium text-ink truncate">{ad.name}</span>
                  <span className="font-mono sm:text-right text-ink-secondary tabular-nums">
                    {formatINR(ad.dailyBudgetInr)}
                  </span>
                  <span className="font-mono sm:text-right text-ink tabular-nums">
                    {ad.missingDataReason
                      ? '—'
                      : `${evaluation.metrics.keptRoas.toFixed(2)}×`}
                  </span>
                  <span className="font-mono sm:text-right text-ink tabular-nums">
                    {ad.missingDataReason
                      ? '—'
                      : isProvisional
                        ? `${evaluation.metrics.provisionalReturnLowPct.toFixed(0)}–${evaluation.metrics.provisionalReturnHighPct.toFixed(0)}%`
                        : `${evaluation.metrics.maturedReturnRatePct.toFixed(1)}%`}
                  </span>
                  <span
                    className={`sm:text-right text-[12px] font-medium ${
                      ad.resolution
                        ? 'text-positive'
                        : isProvisional
                          ? 'text-caution'
                          : evaluation.actionType === 'fix_claim'
                            ? 'text-attention'
                            : 'text-ink-secondary'
                    }`}
                  >
                    {ad.resolution
                      ? 'Done'
                      : isProvisional
                        ? 'Provisional'
                        : evaluation.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Simple draft / live weekly runs (NO workflow node editor) */}
      <section className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-line text-[14px] font-semibold text-ink">
          Scheduled weekly checks
        </div>
        <div className="divide-y divide-line">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-0.5 max-w-xl">
                <div className="flex flex-wrap items-center gap-x-2 text-[14px]">
                  <span className="font-medium text-ink">{agent.name}</span>
                  <span className="text-[12px] text-ink-muted">
                    · {agent.schedule}
                  </span>
                  <span
                    className={`text-[12px] font-medium ${
                      agent.enabled && agent.mode === 'live'
                        ? 'text-positive'
                        : 'text-ink-muted'
                    }`}
                  >
                    ·{' '}
                    {agent.enabled
                      ? agent.mode === 'live'
                        ? 'Live'
                        : 'Draft'
                      : 'Off'}
                  </span>
                </div>
                {agent.lastSummary && (
                  <p className="text-[12px] text-ink-secondary">
                    {agent.lastPracticeRun
                      ? `${formatDateShort(agent.lastPracticeRun)} — `
                      : ''}
                    {agent.lastSummary}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {agent.optional && (
                  <button
                    type="button"
                    onClick={() => onToggleEnabled(agent.id)}
                    className="px-3 py-1.5 text-[12px] font-medium text-ink-secondary border border-line rounded-lg hover:bg-canvas cursor-pointer"
                  >
                    {agent.enabled ? 'Turn off' : 'Enable'}
                  </button>
                )}
                {agent.enabled && (
                  <>
                    <button
                      type="button"
                      onClick={() => onPracticeRun(agent.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-ink bg-canvas border border-line rounded-lg hover:border-line-strong cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3 h-3" />
                      <span>Practise</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleLive(agent.id)}
                      className={`px-3.5 py-1.5 text-[12px] font-medium rounded-lg cursor-pointer whitespace-nowrap ${
                        agent.mode === 'live'
                          ? 'text-ink bg-surface border border-line hover:bg-canvas'
                          : 'text-white bg-ink hover:bg-ink/90'
                      }`}
                    >
                      {agent.mode === 'live' ? 'Pause' : 'Go live'}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {showCompetitorWatch && (
        <section className="bg-surface border border-line rounded-xl overflow-hidden">
          <div className="px-6 py-3.5 border-b border-line text-[14px] font-semibold text-ink">
            Competitor watch (sample)
          </div>
          <div className="divide-y divide-line">
            {DIAGNOSIS_PROXY.competitorWatch.map((item) => (
              <div
                key={item.brand}
                className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 text-[13px]"
              >
                <div>
                  <span className="font-medium text-ink">{item.brand}</span>
                  <span className="mx-2 text-line-strong">·</span>
                  <span className="text-ink-secondary">{item.observation}</span>
                </div>
                <span className="text-[12px] text-ink-muted whitespace-nowrap">
                  {item.runningDays}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
