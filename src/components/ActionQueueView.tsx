import { useMemo, useState } from 'react';
import { ArrowRight, Check, Search, SlidersHorizontal } from 'lucide-react';
import type {
  AdEvaluation,
  AdItem,
  ProductSpec,
} from '../types/breltz';
import { formatINR } from '../lib/rules';
import { WEEKLY_CREATIVE_CHECKS, type WeeklyCheckRow } from '../data/boardData';
import { CreativeCheckModal } from './CreativeCheckModal';

type FilterKey = 'needs_action' | 'all' | 'waiting' | 'resolved';

interface EvaluatedAd {
  ad: AdItem;
  spec?: ProductSpec;
  evaluation: AdEvaluation;
}

interface ActionQueueViewProps {
  items: EvaluatedAd[];
  specs: ProductSpec[];
  activeOperator: string;
  onSelectAd: (adId: string) => void;
  onOpenThresholds: () => void;
  onGoToSpecs: () => void;
  onCreatePausedLaunch: (row: WeeklyCheckRow) => void;
}

export function ActionQueueView({
  items,
  specs,
  activeOperator,
  onSelectAd,
  onOpenThresholds,
  onGoToSpecs,
  onCreatePausedLaunch,
}: ActionQueueViewProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [skuFilter, setSkuFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [checks, setChecks] = useState<WeeklyCheckRow[]>(WEEKLY_CREATIVE_CHECKS);
  const [selectedCheckId, setSelectedCheckId] = useState<string | null>(null);

  const selectedCheck = checks.find((c) => c.id === selectedCheckId) ?? null;

  const handleMarkCheckFixed = (rowId: string) => {
    setChecks((prev) =>
      prev.map((r) =>
        r.id === rowId
          ? {
              ...r,
              verdict: 'OK',
              issue: 'Re-checked after true-colour fix — matches swatch',
              spec: 'Approved',
            }
          : r,
      ),
    );
  };

  const summary = useMemo(() => {
    const activeNeedsAction = items.filter(
      (i) => i.evaluation.needsReview && !i.ad.resolution,
    ).length;
    const totalOrders = items.reduce((acc, i) => acc + i.ad.totalOrders, 0);
    const matchedOrders = items.reduce((acc, i) => acc + i.ad.matchedOrders, 0);
    const matchPct =
      totalOrders > 0 ? Math.round((matchedOrders / totalOrders) * 100) : 0;
    const openListingIssues = specs.reduce(
      (acc, s) => acc + s.externalListings.filter((l) => !l.resolved).length,
      0,
    );
    return {
      activeNeedsAction,
      matchPct,
      openListingIssues,
    };
  }, [items, specs]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => {
        if (filter === 'needs_action') {
          return item.evaluation.needsReview && !item.ad.resolution;
        }
        if (filter === 'waiting') {
          return item.evaluation.actionType === 'wait' && !item.ad.resolution;
        }
        if (filter === 'resolved') {
          return Boolean(item.ad.resolution);
        }
        return true;
      })
      .filter((item) => skuFilter === 'all' || item.ad.productId === skuFilter)
      .filter((item) => {
        if (!q) return true;
        return (
          item.ad.name.toLowerCase().includes(q) ||
          item.evaluation.reason.toLowerCase().includes(q) ||
          (item.spec?.name.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => {
        // Pending decisions at the bottom or top? Put needs-action right in focus!
        const aRes = a.ad.resolution ? 1 : 0;
        const bRes = b.ad.resolution ? 1 : 0;
        if (aRes !== bRes) return aRes - bRes;

        const priority = (t: AdEvaluation['actionType']) => {
          switch (t) {
            case 'fix_claim':
              return 1;
            case 'pause':
              return 2;
            case 'scale':
              return 3;
            case 'investigate':
              return 4;
            case 'data_needed':
              return 5;
            case 'wait':
              return 6;
            default:
              return 7;
          }
        };
        return (
          priority(a.evaluation.actionType) - priority(b.evaluation.actionType)
        );
      });
  }, [items, filter, skuFilter, query]);

  return (
    <div className="space-y-6">
      {/* Calm editorial header */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-[38px] font-normal tracking-[-0.025em] text-ink leading-[1.08]">
            Moves today
          </h1>
          <p className="text-[14px] text-ink-secondary leading-relaxed">
            Checks ad claims against specs and waits for return windows to close.
            Every copy or budget move waits for your yes.{' '}
            <span className="text-ink-muted">
              · Breltz · Data fetched 26 Dec
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 pt-1">
          {summary.openListingIssues > 0 && (
            <button
              type="button"
              onClick={onGoToSpecs}
              className="px-3.5 py-2 text-[13px] font-medium text-danger bg-surface border border-line rounded-lg hover:border-line-strong transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Myntra listing: 30L mismatch
            </button>
          )}
          <button
            type="button"
            onClick={onOpenThresholds}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-[13px] font-medium text-ink bg-surface border border-line rounded-lg hover:border-line-strong transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-ink-secondary" />
            <span>Rules</span>
          </button>
        </div>
      </section>

      {/* Airy filter bar */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={skuFilter}
            onChange={(e) => setSkuFilter(e.target.value)}
            aria-label="Filter by product"
            className="px-3.5 py-2 text-[13px] bg-surface border border-line rounded-lg text-ink hover:border-line-strong transition-colors cursor-pointer"
          >
            <option value="all">All products</option>
            {specs.map((spec) => (
              <option key={spec.id} value={spec.id}>
                {spec.name}
              </option>
            ))}
          </select>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as FilterKey)}
            aria-label="Filter by status"
            className="px-3.5 py-2 text-[13px] bg-surface border border-line rounded-lg text-ink hover:border-line-strong transition-colors cursor-pointer"
          >
            <option value="all">All status ({items.length})</option>
            <option value="needs_action">
              Needs your yes ({summary.activeNeedsAction})
            </option>
            <option value="waiting">Waiting on window</option>
            <option value="resolved">Done / deferred</option>
          </select>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search move or ad"
              aria-label="Search move or ad"
              className="pl-8 pr-3 py-2 w-48 text-[13px] bg-surface border border-line rounded-lg text-ink placeholder:text-ink-muted focus:border-ink transition-colors"
            />
          </div>
        </div>

        <div className="px-3.5 py-2 text-[13px] text-ink-secondary bg-surface border border-line rounded-lg tabular-nums self-start sm:self-auto">
          {summary.activeNeedsAction === 0
            ? 'All clear today'
            : `${summary.activeNeedsAction} need your yes`}
        </div>
      </section>

      {/* Serene hairline ledger */}
      <section className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="hidden md:grid md:grid-cols-[minmax(240px,1.4fr)_130px_minmax(220px,1.5fr)_130px_140px] gap-6 px-6 py-3.5 border-b border-line text-[12px] font-medium text-ink-muted">
          <span>Move</span>
          <span>Product</span>
          <span>Why</span>
          <span className="text-right">Key figure</span>
          <span className="text-right">Status</span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="px-6 py-16 text-center space-y-3">
            <p className="text-[15px] font-medium text-ink">
              Nothing matches this filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSkuFilter('all');
                setQuery('');
              }}
              className="px-4 py-2 text-[13px] font-medium text-ink bg-surface border border-line rounded-lg hover:border-line-strong cursor-pointer"
            >
              Show all ads
            </button>
          </div>
        ) : (
          <div className="divide-y divide-line">
            {filteredItems.map(({ ad, spec, evaluation }) => {
              const resolved = ad.resolution;
              const isUrgent =
                !resolved &&
                (evaluation.actionType === 'fix_claim' ||
                  evaluation.actionType === 'pause' ||
                  evaluation.actionType === 'scale' ||
                  evaluation.actionType === 'investigate');

              const isWait =
                !resolved &&
                (evaluation.actionType === 'wait' ||
                  evaluation.actionType === 'hold');

              // Crisp calm summary of the proposed move
              const moveTitle = resolved
                ? resolved.actionLabel
                : evaluation.actionType === 'fix_claim'
                  ? ad.status === 'Active'
                    ? `Pause ${ad.name} (wrong claim)`
                    : `Fix draft claim on ${ad.name}`
                  : evaluation.actionType === 'pause'
                    ? `Pause ${ad.name}`
                    : evaluation.actionType === 'scale'
                      ? `Raise budget to ${formatINR(
                          evaluation.suggestedBudgetInr ?? ad.dailyBudgetInr,
                        )}/day`
                      : evaluation.actionType === 'investigate'
                        ? `Review reel visuals`
                        : evaluation.actionType === 'data_needed'
                          ? `Upload returns for CREATOR15`
                          : evaluation.actionType === 'wait'
                            ? `Wait for return window`
                            : `Hold spend`;

              return (
                <button
                  key={ad.id}
                  type="button"
                  onClick={() => onSelectAd(ad.id)}
                  className={`w-full text-left grid grid-cols-1 md:grid-cols-[minmax(240px,1.4fr)_130px_minmax(220px,1.5fr)_130px_140px] gap-3 md:gap-6 px-6 py-4 items-center transition-colors cursor-pointer ${
                    resolved
                      ? 'opacity-45 hover:opacity-80'
                      : isUrgent
                        ? 'relative z-10 ring-1 ring-inset ring-attention bg-surface hover:bg-canvas/40'
                        : 'hover:bg-canvas/50'
                  }`}
                >
                  {/* Move + tiny quiet creative thumbnail */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={ad.imageUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-md object-cover border border-line shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[14px] font-medium text-ink truncate">
                        {moveTitle}
                      </div>
                      <div className="text-[12px] text-ink-muted truncate mt-0.5">
                        {ad.name} · {formatINR(ad.dailyBudgetInr)}/day
                      </div>
                    </div>
                  </div>

                  {/* Product */}
                  <span className="text-[13px] text-ink-secondary truncate">
                    {spec?.name ?? '—'}
                  </span>

                  {/* Short calm Why */}
                  <span className="text-[13px] text-ink-secondary leading-snug line-clamp-2">
                    {evaluation.reason}
                  </span>

                  {/* Single key figure */}
                  <div className="md:text-right font-mono text-[13px] tabular-nums text-ink whitespace-nowrap">
                    {evaluation.headlineFigure}
                    <div className="font-sans text-[11px] text-ink-muted mt-0.5">
                      {evaluation.headlineCaption}
                    </div>
                  </div>

                  {/* Quiet single status label */}
                  <div className="flex md:justify-end items-center gap-1.5 text-[13px] whitespace-nowrap">
                    {resolved ? (
                      <span className="inline-flex items-center gap-1 text-positive font-medium">
                        <Check className="w-3.5 h-3.5" />
                        <span>Done</span>
                      </span>
                    ) : isUrgent ? (
                      <span className="inline-flex items-center gap-1 font-medium text-attention">
                        <span>{evaluation.shortLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    ) : isWait ? (
                      <span className="text-ink-muted">
                        {evaluation.shortLabel}
                      </span>
                    ) : (
                      <span className="text-caution font-medium">
                        {evaluation.shortLabel}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Quiet metadata footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-ink-muted px-1">
        <span className="tabular-nums">
          Amounts in INR · {filteredItems.length}{' '}
          {filteredItems.length === 1 ? 'row' : 'rows'} · {summary.matchPct}%
          orders matched · RTO excluded
        </span>
        <span>Click any row to inspect the creative and evidence</span>
      </div>

      {/* Creative check: new ads this week */}
      <section className="pt-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <h2 className="font-display text-[24px] font-normal tracking-[-0.02em] text-ink">
            Creative check: new ads this week
          </h2>
          <span className="text-[12px] text-ink-muted">
            Flags before approval · does not touch Meta
          </span>
        </div>

        <div className="bg-surface border border-line rounded-xl overflow-hidden">
          <div className="hidden md:grid md:grid-cols-[84px_minmax(200px,1.2fr)_minmax(220px,1.5fr)_170px] gap-6 px-6 py-3 border-b border-line text-[12px] font-medium text-ink-muted">
            <span>Status</span>
            <span>Ad</span>
            <span>Finding</span>
            <span className="text-right">Spec</span>
          </div>
          <div className="divide-y divide-line">
            {checks.map((row) => (
              <button
                key={row.id}
                type="button"
                onClick={() => setSelectedCheckId(row.id)}
                className="w-full text-left grid grid-cols-1 md:grid-cols-[84px_minmax(200px,1.2fr)_minmax(220px,1.5fr)_170px] gap-1.5 md:gap-6 px-6 py-3.5 items-center text-[13px] hover:bg-canvas/60 transition-colors cursor-pointer"
              >
                <span
                  className={`font-medium ${
                    row.verdict === 'Block'
                      ? 'text-attention'
                      : row.verdict === 'Fix'
                        ? 'text-caution'
                        : 'text-positive'
                  }`}
                >
                  {row.verdict}
                </span>
                <span className="font-medium text-ink">{row.adName}</span>
                <span className="text-ink-secondary">{row.issue}</span>
                <span className="md:text-right font-mono text-[12px] text-ink-muted">
                  {row.spec}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <CreativeCheckModal
        row={selectedCheck}
        activeOperator={activeOperator}
        onClose={() => setSelectedCheckId(null)}
        onMarkFixed={handleMarkCheckFixed}
        onCreatePausedLaunch={onCreatePausedLaunch}
      />
    </div>
  );
}
