import { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { AdItem } from '../types/breltz';
import { computeMetrics } from '../lib/rules';

interface TagCreativesViewProps {
  ads: AdItem[];
  analysisPrompt: string;
  promptApproved: boolean;
  creditsUsed: number;
  onChangePrompt: (text: string) => void;
  onApprovePrompt: () => void;
  onRunAnalyse: () => void;
  onSelectAd: (adId: string) => void;
  onNextStage: () => void;
}

export function TagCreativesView({
  ads,
  analysisPrompt,
  promptApproved,
  creditsUsed,
  onChangePrompt,
  onApprovePrompt,
  onRunAnalyse,
  onSelectAd,
  onNextStage,
}: TagCreativesViewProps) {
  const [groupBy, setGroupBy] = useState<
    'colourGrading' | 'sizeClaim' | 'creatorScale' | 'productVersion'
  >('sizeClaim');

  const taggedCount = ads.filter((a) => a.creativeTags?.tagged).length;
  const untaggedCount = ads.length - taggedCount;
  const estimatedCredits = untaggedCount * 2;

  const tagBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { label: string; ads: number; maturedOrders: number; maturedReturned: number }
    >();

    for (const ad of ads) {
      const tags = ad.creativeTags;
      if (!tags?.tagged) continue;
      const key = tags[groupBy];
      const existing = map.get(key) ?? {
        label: key,
        ads: 0,
        maturedOrders: 0,
        maturedReturned: 0,
      };
      existing.ads += 1;
      existing.maturedOrders += ad.maturedOrders;
      existing.maturedReturned += ad.maturedReturnedItems;
      map.set(key, existing);
    }

    return Array.from(map.values())
      .map((row) => ({
        ...row,
        returnPct:
          row.maturedOrders > 0
            ? (row.maturedReturned / row.maturedOrders) * 100
            : 0,
      }))
      .sort((a, b) => b.returnPct - a.returnPct);
  }, [ads, groupBy]);

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-[38px] font-normal tracking-[-0.025em] text-ink leading-[1.08]">
            Tag creatives
          </h1>
          <p className="text-[14px] text-ink-secondary leading-relaxed">
            Review and approve the checklist prompt before spending credits.
            Group matured returns by claim, creator scale, or colour grading.
          </p>
        </div>

        <button
          type="button"
          onClick={onNextStage}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-ink rounded-lg hover:bg-ink/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
        >
          <span>First diagnosis</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* Calm prompt card */}
      <section className="bg-surface border border-line rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold text-ink">
              Analysis checklist
            </h2>
            <p className="text-[12px] text-ink-muted mt-0.5 tabular-nums">
              {taggedCount} of {ads.length} ads tagged · {creditsUsed} sandbox credits used
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {promptApproved ? (
              <span className="inline-flex items-center gap-1 text-[12px] font-medium text-positive">
                <Check className="w-3.5 h-3.5" />
                <span>Approved</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={onApprovePrompt}
                className="px-3.5 py-2 text-[13px] font-medium text-ink bg-canvas border border-line rounded-lg hover:border-line-strong cursor-pointer whitespace-nowrap"
              >
                Approve prompt
              </button>
            )}

            <button
              type="button"
              disabled={!promptApproved || untaggedCount === 0}
              onClick={onRunAnalyse}
              className="px-4 py-2 text-[13px] font-medium text-white bg-ink rounded-lg hover:bg-ink/90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              {untaggedCount === 0
                ? 'All ads tagged'
                : `Analyse ${untaggedCount} (${estimatedCredits} credits)`}
            </button>
          </div>
        </div>

        <textarea
          rows={4}
          value={analysisPrompt}
          onChange={(e) => onChangePrompt(e.target.value)}
          aria-label="Analysis checklist"
          className="w-full px-4 py-3 text-[13px] leading-relaxed bg-canvas/50 border border-line rounded-lg text-ink focus:bg-surface focus:border-ink resize-y"
        />
      </section>

      {/* Calm return rate by tag bars */}
      <section className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-line flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-[15px] font-semibold text-ink">
            Returns by creative tag
          </h2>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-canvas rounded-lg self-start">
            {(
              [
                { key: 'sizeClaim', label: 'Size claim' },
                { key: 'colourGrading', label: 'Colour' },
                { key: 'creatorScale', label: 'Scale' },
                { key: 'productVersion', label: 'Version' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setGroupBy(tab.key)}
                className={`px-3 py-1 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  groupBy === tab.key
                    ? 'bg-surface text-ink border border-line'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {tagBreakdown.length === 0 ? (
          <div className="px-6 py-12 text-center text-[13px] text-ink-muted">
            Approve the checklist and click Analyse to group return rates.
          </div>
        ) : (
          <div className="divide-y divide-line">
            {tagBreakdown.map((row) => (
              <div
                key={row.label}
                className="px-6 py-4 grid grid-cols-[170px_1fr_90px] gap-5 items-center text-[13px]"
              >
                <div className="font-medium text-ink truncate">{row.label}</div>
                <div className="flex items-center gap-4 min-w-0">
                  <div className="h-2 flex-1 rounded-full bg-surface-subtle overflow-hidden">
                    <div
                      className={
                        row.returnPct >= 25
                          ? 'h-full bg-attention rounded-full'
                          : row.returnPct >= 18
                            ? 'h-full bg-caution rounded-full'
                            : 'h-full bg-positive rounded-full'
                      }
                      style={{
                        width: `${Math.min(100, (row.returnPct / 36) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-[12px] text-ink-muted tabular-nums whitespace-nowrap hidden sm:inline">
                    {row.maturedOrders} orders
                  </span>
                </div>
                <div className="font-mono text-right font-medium text-ink tabular-nums">
                  {row.returnPct.toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Spacious per-ad ledger */}
      <section className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="hidden md:grid md:grid-cols-[minmax(200px,1.4fr)_120px_110px_120px_120px_90px] gap-4 px-6 py-3 border-b border-line text-[12px] font-medium text-ink-muted">
          <span>Ad</span>
          <span>Size claim</span>
          <span>Laptop prop</span>
          <span>Scale</span>
          <span>Grading</span>
          <span className="text-right">Returns</span>
        </div>

        <div className="divide-y divide-line">
          {ads.map((ad) => {
            const tags = ad.creativeTags;
            const metrics = computeMetrics(ad);
            const isTagged = Boolean(tags?.tagged);

            return (
              <button
                key={ad.id}
                type="button"
                onClick={() => onSelectAd(ad.id)}
                className="w-full text-left grid grid-cols-1 md:grid-cols-[minmax(200px,1.4fr)_120px_110px_120px_120px_90px] gap-2 md:gap-4 px-6 py-3.5 items-center text-[13px] hover:bg-canvas/60 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={ad.imageUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-md object-cover border border-line shrink-0"
                  />
                  <span className="font-medium text-ink truncate">{ad.name}</span>
                </div>

                {isTagged && tags ? (
                  <>
                    <span
                      className={
                        tags.sizeClaim === '16" claim' ||
                        tags.sizeClaim === '30L legacy'
                          ? 'text-attention font-medium'
                          : 'text-ink-secondary'
                      }
                    >
                      {tags.sizeClaim}
                    </span>
                    <span className="text-ink-secondary">{tags.laptopShown}</span>
                    <span className="text-ink-secondary">{tags.creatorScale}</span>
                    <span className="text-ink-secondary">{tags.colourGrading}</span>
                  </>
                ) : (
                  <span className="md:col-span-4 text-[12px] text-ink-muted">
                    Waiting for Analyse
                  </span>
                )}

                <span className="font-mono md:text-right text-ink tabular-nums">
                  {ad.maturedOrders > 0
                    ? `${metrics.maturedReturnRatePct.toFixed(1)}%`
                    : '—'}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
