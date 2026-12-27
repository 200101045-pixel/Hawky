import { useMemo } from 'react';
import { ArrowRight, Check, Upload } from 'lucide-react';
import type {
  AdItem,
  DataSourceState,
  OnboardingChecklist,
} from '../types/breltz';
import { formatDateShort } from '../lib/rules';

interface LoadCheckViewProps {
  dataSources: DataSourceState[];
  onboarding: OnboardingChecklist;
  ads: AdItem[];
  ticketsCount: number;
  onSyncSource: (sourceId: DataSourceState['id']) => void;
  onChangeMetaWindow: (windowKey: 'jan' | '60d' | '30d') => void;
  onUploadShopifyCsv: () => void;
  onUpdateOnboarding: (patch: Partial<OnboardingChecklist>) => void;
  onGoToSpecs: () => void;
  onNextStage: () => void;
}

export function LoadCheckView({
  dataSources,
  onboarding,
  ads,
  ticketsCount,
  onSyncSource,
  onChangeMetaWindow,
  onUploadShopifyCsv,
  onUpdateOnboarding,
  onGoToSpecs,
  onNextStage,
}: LoadCheckViewProps) {
  const health = useMemo(() => {
    const totalOrders = ads.reduce((sum, a) => sum + a.totalOrders, 0);
    const matchedOrders = ads.reduce((sum, a) => sum + a.matchedOrders, 0);
    const unmatchedOrders = totalOrders - matchedOrders;
    const matchPct =
      totalOrders > 0 ? Math.round((matchedOrders / totalOrders) * 100) : 0;
    const missingReturnsAds = ads.filter((a) => Boolean(a.missingDataReason)).length;
    const returnsJoinedPct = missingReturnsAds > 0 ? 92 : 100;
    return {
      totalOrders,
      matchedOrders,
      unmatchedOrders,
      matchPct,
      returnsJoinedPct,
      missingReturnsAds,
    };
  }, [ads]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onUpdateOnboarding({
        logoFileName: file.name,
        logoDataUrl: typeof reader.result === 'string' ? reader.result : undefined,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8">
      {/* Calm editorial header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-[38px] font-normal tracking-[-0.025em] text-ink leading-[1.08]">
            Load &amp; check
          </h1>
          <p className="text-[14px] text-ink-secondary leading-relaxed">
            Sandbox sources using proxy data. Check what can be trusted at ad,
            campaign, or channel level before reading returns.
          </p>
        </div>

        <button
          type="button"
          onClick={onNextStage}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-ink rounded-lg hover:bg-ink/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
        >
          <span>Tag creatives</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* Airy 3-column Connections grid (inspired by Hub screengrab) */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[14px] font-semibold text-ink">
            Sources <span className="text-ink-muted font-normal ml-1">{dataSources.length}</span>
          </h2>
          <span className="text-[12px] text-ink-muted">
            Simulated datasets · nothing live connected
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dataSources.map((src) => (
            <div
              key={src.id}
              className="bg-surface border border-line rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-[12px] text-ink-muted">
                  {src.id === 'meta'
                    ? 'Ad account'
                    : src.id === 'shopify'
                      ? 'Store'
                      : 'Dataset export'}
                </div>
                <h3 className="text-[15px] font-semibold text-ink">{src.name}</h3>
                <p className="text-[13px] text-ink-secondary leading-relaxed">
                  {src.subtitle}
                </p>

                {src.id === 'meta' && (
                  <div className="pt-2 flex flex-wrap gap-1.5">
                    {(
                      [
                        { key: 'jan', label: 'From Jan' },
                        { key: '60d', label: '60 days' },
                        { key: '30d', label: '30 days' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => onChangeMetaWindow(opt.key)}
                        className={`px-2.5 py-1 text-[12px] rounded-md border transition-colors cursor-pointer ${
                          src.historyWindow === opt.key
                            ? 'bg-canvas border-line-strong text-ink font-medium'
                            : 'bg-surface border-line text-ink-muted hover:text-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                {src.id === 'shopify' && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={onUploadShopifyCsv}
                      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink underline underline-offset-4 hover:text-ink-secondary cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {src.csvUploaded ? 'CSV loaded (Jan–Oct)' : 'Import CSV backfill'}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => onSyncSource(src.id)}
                  className="px-3 py-1.5 text-[12px] font-medium text-ink bg-canvas border border-line rounded-md hover:border-line-strong transition-colors cursor-pointer"
                >
                  {src.status === 'loaded' ? 'Refresh' : 'Load sample'}
                </button>
                <span className="text-[12px] text-positive font-medium tabular-nums">
                  {src.rowsLoaded.toLocaleString('en-IN')} rows
                  {src.lastSyncedAt ? ` · ${formatDateShort(src.lastSyncedAt)}` : ''}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Calm Data health strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface border border-line rounded-xl p-5 space-y-1.5">
          <div className="text-[12px] text-ink-muted">Match rate</div>
          <div className="font-display text-[36px] leading-none text-ink tabular-nums">
            {health.matchPct}%
          </div>
          <div className="text-[12px] text-ink-secondary pt-1 tabular-nums">
            {health.matchedOrders} of {health.totalOrders} orders tied to ads
          </div>
        </div>
        <div className="bg-surface border border-line rounded-xl p-5 space-y-1.5">
          <div className="text-[12px] text-ink-muted">Returns joined</div>
          <div className="font-display text-[36px] leading-none text-ink tabular-nums">
            {health.returnsJoinedPct}%
          </div>
          <div className="text-[12px] text-ink-secondary pt-1">
            {health.missingReturnsAds > 0
              ? `${health.missingReturnsAds} code missing QC rows`
              : 'All active codes joined'}
          </div>
        </div>
        <div className="bg-surface border border-line rounded-xl p-5 space-y-1.5">
          <div className="text-[12px] text-ink-muted">Freshdesk export</div>
          <div className="font-display text-[36px] leading-none text-ink tabular-nums">
            {ticketsCount}
          </div>
          <div className="text-[12px] text-ink-secondary pt-1">
            Tickets linked by order ID
          </div>
        </div>
        <div className="bg-surface border border-line rounded-xl p-5 space-y-1.5">
          <div className="text-[12px] text-ink-muted">Trust level</div>
          <div className="font-display text-[26px] leading-tight text-caution pt-1">
            Campaign &amp; SKU
          </div>
          <div className="text-[12px] text-ink-secondary">
            14 missing dates · 3 duplicates collapsed
          </div>
        </div>
      </section>

      {/* Quiet Breltz inputs card */}
      <section className="bg-surface border border-line rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-[15px] font-semibold text-ink">
            Inputs from Breltz
          </h2>
          <button
            type="button"
            onClick={onGoToSpecs}
            className="text-[13px] font-medium text-ink underline underline-offset-4 hover:text-ink-secondary cursor-pointer"
          >
            Review SKU specs (15.6&quot;, 28L)
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-[13px]">
          <label className="block space-y-1">
            <span className="text-[12px] text-ink-muted">Web window (days)</span>
            <input
              type="number"
              min={1}
              max={60}
              value={onboarding.returnWindowWebDays}
              onChange={(e) =>
                onUpdateOnboarding({
                  returnWindowWebDays: Math.max(1, Number(e.target.value) || 14),
                })
              }
              className="w-full px-3 py-2 font-mono tabular-nums bg-canvas/50 border border-line rounded-lg focus:bg-surface focus:border-ink"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[12px] text-ink-muted">Myntra (days)</span>
            <input
              type="number"
              min={1}
              max={60}
              value={onboarding.returnWindowMyntraDays}
              onChange={(e) =>
                onUpdateOnboarding({
                  returnWindowMyntraDays: Math.max(1, Number(e.target.value) || 30),
                })
              }
              className="w-full px-3 py-2 font-mono tabular-nums bg-canvas/50 border border-line rounded-lg focus:bg-surface focus:border-ink"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[12px] text-ink-muted">Amazon (days)</span>
            <input
              type="number"
              min={1}
              max={60}
              value={onboarding.returnWindowAmazonDays}
              onChange={(e) =>
                onUpdateOnboarding({
                  returnWindowAmazonDays: Math.max(1, Number(e.target.value) || 10),
                })
              }
              className="w-full px-3 py-2 font-mono tabular-nums bg-canvas/50 border border-line rounded-lg focus:bg-surface focus:border-ink"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[12px] text-ink-muted">Ad approver</span>
            <input
              type="text"
              value={onboarding.approverName}
              onChange={(e) =>
                onUpdateOnboarding({ approverName: e.target.value })
              }
              className="w-full px-3 py-2 bg-canvas/50 border border-line rounded-lg focus:bg-surface focus:border-ink"
            />
          </label>
          <div className="space-y-1">
            <span className="text-[12px] text-ink-muted block">Logo (PNG/SVG)</span>
            <label className="flex items-center justify-center px-3 py-2 bg-canvas/50 border border-line rounded-lg text-[13px] font-medium text-ink hover:border-line-strong cursor-pointer truncate">
              <input
                type="file"
                accept="image/png,image/svg+xml"
                onChange={handleLogoUpload}
                className="sr-only"
              />
              {onboarding.logoFileName ? (
                <span className="inline-flex items-center gap-1.5 text-positive truncate">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{onboarding.logoFileName}</span>
                </span>
              ) : (
                <span>Upload logo</span>
              )}
            </label>
          </div>
        </div>
      </section>
    </div>
  );
}
