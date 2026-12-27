import { useState } from 'react';
import {
  AD_DRIVER_ROWS,
  BOARD_HEADLINE,
  BUYER_SEGMENT_ROWS,
  CHANNEL_RETURNS,
  CREATIVE_TAG_ROWS,
  REASON_BAR_ROWS,
  SKU_COLOUR_ROWS,
  VENDOR_VS_OVERLAY_SERIES,
  WEEKLY_TREND,
} from '../data/boardData';
import {
  ReturnsTrendChart,
  ThirtyPercentDonut,
  VendorOverlayChart,
} from './DiagnosisCharts';

type TopChartTab = 'trend' | 'ad_bars';
type DriverTab = 'ad' | 'tag' | 'sku' | 'buyer' | 'reasons' | 'vendor';

interface MondayBoardViewProps {
  onGoToMoves: () => void;
  onGoToReasons: () => void;
}

export function MondayBoardView({
  onGoToMoves,
  onGoToReasons,
}: MondayBoardViewProps) {
  const [chartTab, setChartTab] = useState<TopChartTab>('trend');
  const [driverTab, setDriverTab] = useState<DriverTab>('ad');

  const maxReasonCount = Math.max(...REASON_BAR_ROWS.map((r) => r.count));
  const targetProgressPct = Math.min(
    100,
    Math.round((BOARD_HEADLINE.targetReturnPct / BOARD_HEADLINE.webReturnPct) * 100),
  );

  return (
    <div className="space-y-8">
      {/* Calm editorial header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-[38px] font-normal tracking-[-0.025em] text-ink leading-[1.08]">
            Returns
          </h1>
          <p className="text-[14px] text-ink-secondary leading-relaxed">
            Split RTO from customer returns, compare gross vs adjusted ROAS, and
            trace what drives returns.{' '}
            <span className="text-ink-muted">
              · Updated {BOARD_HEADLINE.dataDate}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToMoves}
          className="px-4 py-2 text-[13px] font-medium text-white bg-ink rounded-lg hover:bg-ink/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
        >
          Review moves today
        </button>
      </section>

      {/* 5 calm headline cards + target progress bar */}
      <section className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <div className="bg-surface border border-line rounded-xl p-4 space-y-1.5">
            <div className="text-[12px] text-ink-muted truncate">Web orders</div>
            <div className="font-display text-[32px] leading-none text-ink tabular-nums">
              {BOARD_HEADLINE.webOrders.toLocaleString('en-IN')}
            </div>
            <div className="text-[12px] text-positive tabular-nums">
              {BOARD_HEADLINE.webOrdersDelta} vs prior wk
            </div>
          </div>

          <div className="bg-surface border border-line rounded-xl p-4 space-y-1.5">
            <div className="text-[12px] text-ink-muted truncate">
              Gross ROAS (Meta)
            </div>
            <div className="font-display text-[32px] leading-none text-ink tabular-nums">
              {BOARD_HEADLINE.grossRoas.toFixed(2)}×
            </div>
            <div className="text-[12px] text-ink-muted">
              Revenue before returns
            </div>
          </div>

          <div className="bg-surface border border-line rounded-xl p-4 space-y-1.5">
            <div className="text-[12px] text-ink-muted truncate">
              Adjusted ROAS
            </div>
            <div className="font-display text-[32px] leading-none text-ink tabular-nums">
              {BOARD_HEADLINE.adjRoas.toFixed(2)}×
            </div>
            <div className="text-[12px] text-attention tabular-nums">
              Kept revenue (−0.92×)
            </div>
          </div>

          <div className="bg-surface border border-line rounded-xl p-4 space-y-1.5">
            <div className="text-[12px] text-ink-muted truncate">
              Web customer returns
            </div>
            <div className="font-display text-[32px] leading-none text-ink tabular-nums">
              {BOARD_HEADLINE.webReturnPct.toFixed(1)}%
            </div>
            <div className="text-[12px] text-ink-muted">
              Buyer sent back · goal &lt;12%
            </div>
          </div>

          <div className="bg-surface border border-line rounded-xl p-4 space-y-1.5 col-span-2 md:col-span-1">
            <div className="text-[12px] text-ink-muted truncate">
              RTO rate (COD)
            </div>
            <div className="font-display text-[32px] leading-none text-ink tabular-nums">
              {BOARD_HEADLINE.codRtoPct.toFixed(1)}%
            </div>
            <div className="text-[12px] text-ink-muted">
              Undelivered COD · separate
            </div>
          </div>
        </div>

        {/* Single calm target bar */}
        <div className="bg-surface border border-line rounded-xl px-5 py-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
            <span className="font-medium text-ink">
              Web returns toward the 12% target
            </span>
            <span className="font-mono text-[12px] text-ink-secondary tabular-nums">
              {BOARD_HEADLINE.webReturnPct}% now · target under 12%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-surface-subtle overflow-hidden">
            <div
              className="h-full bg-caution rounded-full"
              style={{ width: `${targetProgressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Primary chart card with effortless 2-tab switch */}
      <section className="bg-surface border border-line rounded-xl p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1 max-w-xl">
            <h2 className="text-[16px] font-semibold text-ink">
              {chartTab === 'trend'
                ? 'Web returns stuck around 22%, far from the 12% target'
                : 'Ads with misleading size or colour bring 3× the returns'}
            </h2>
            <p className="text-[13px] text-ink-secondary">
              {chartTab === 'trend'
                ? 'Customer returns peak in Diwali week. RTO stays on its own track.'
                : 'Orders past the return window, comparing honest vs misleading creative.'}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-canvas rounded-lg self-start shrink-0">
            <button
              type="button"
              onClick={() => setChartTab('trend')}
              className={`px-3 py-1 text-[12px] font-medium rounded-md cursor-pointer whitespace-nowrap ${
                chartTab === 'trend'
                  ? 'bg-surface text-ink border border-line'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Return &amp; RTO trend
            </button>
            <button
              type="button"
              onClick={() => setChartTab('ad_bars')}
              className={`px-3 py-1 text-[12px] font-medium rounded-md cursor-pointer whitespace-nowrap ${
                chartTab === 'ad_bars'
                  ? 'bg-surface text-ink border border-line'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              By ad return rate
            </button>
          </div>
        </div>

        {chartTab === 'trend' ? (
          <ReturnsTrendChart
            data={WEEKLY_TREND}
            target={BOARD_HEADLINE.targetReturnPct}
          />
        ) : (
          <div className="space-y-3.5 pt-1">
            {[...AD_DRIVER_ROWS]
              .filter((r) => r.settledReturnPct !== null)
              .sort((a, b) => (b.settledReturnPct ?? 0) - (a.settledReturnPct ?? 0))
              .map((row) => {
                const pct = row.settledReturnPct ?? 0;
                return (
                  <div
                    key={row.id}
                    className="grid grid-cols-[175px_1fr_56px] sm:grid-cols-[210px_1fr_64px] gap-4 items-center text-[13px]"
                  >
                    <span className="text-ink font-medium truncate">
                      {row.name}
                    </span>
                    <div className="h-3 rounded-sm bg-surface-subtle overflow-hidden">
                      <div
                        className={`h-full rounded-sm ${
                          row.honest ? 'bg-[#2457A6]' : 'bg-attention'
                        }`}
                        style={{ width: `${Math.min(100, (pct / 42) * 100)}%` }}
                      />
                    </div>
                    <span className="font-mono text-right text-ink font-medium tabular-nums">
                      {pct.toFixed(1)}%
                    </span>
                  </div>
                );
              })}
            <div className="flex items-center gap-5 text-[12px] text-ink-muted pt-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-attention" />
                Misleading size / colour / framing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[#2457A6]" />
                Honest size / colour
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Two clean takeaway cards: Donut + Channel bars */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-surface border border-line rounded-xl p-6 space-y-5">
          <h2 className="text-[15px] font-semibold text-ink">
            What your “30%” is made of
          </h2>
          <ThirtyPercentDonut
            customerReturnPct={BOARD_HEADLINE.webReturnPct}
            rtoPct={BOARD_HEADLINE.blendedRtoPct}
            keptPct={BOARD_HEADLINE.keptPct}
          />
          <p className="text-[13px] text-ink-secondary leading-relaxed pt-3 border-t border-line">
            About 22 points are customer returns and 6 points are RTO. They need
            different fixes — don&apos;t bundle them together.
          </p>
        </div>

        <div className="bg-surface border border-line rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <h2 className="text-[15px] font-semibold text-ink">
              Return rate by channel
            </h2>
            <div className="space-y-4 pt-1">
              {CHANNEL_RETURNS.map((row) => (
                <div key={row.channel} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-ink">{row.channel}</span>
                    <span className="font-mono font-medium text-ink tabular-nums">
                      {row.returnPct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-sm bg-surface-subtle overflow-hidden">
                    <div
                      className={`h-full rounded-sm ${
                        row.channel === 'Myntra'
                          ? 'bg-attention'
                          : row.channel === 'Amazon'
                            ? 'bg-positive'
                            : 'bg-[#2457A6]'
                      }`}
                      style={{
                        width: `${Math.min(100, (row.returnPct / 36) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="text-[13px] text-ink-secondary leading-relaxed pt-3 border-t border-line">
            Myntra is highest at 30.9%, which points to the outdated 30L listing
            still live there.
          </p>
        </div>
      </section>

      {/* Unified 6-tab driver explorer */}
      <section className="space-y-3">
        <h2 className="font-display text-[26px] font-normal tracking-[-0.02em] text-ink">
          What drives the returns
        </h2>

        <div className="bg-surface border border-line rounded-xl overflow-hidden">
          <div
            className="flex items-center gap-1 px-4 pt-3 border-b border-line overflow-x-auto"
            role="tablist"
          >
            {(
              [
                { key: 'ad', label: 'By ad' },
                { key: 'tag', label: 'By creative tag' },
                { key: 'sku', label: 'By SKU & colour' },
                { key: 'buyer', label: 'COD & new buyers' },
                { key: 'reasons', label: 'Real reasons' },
                { key: 'vendor', label: 'Vendor or overlay?' },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={driverTab === t.key}
                onClick={() => setDriverTab(t.key)}
                className={`px-3 py-2.5 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  driverTab === t.key
                    ? 'border-ink text-ink'
                    : 'border-transparent text-ink-muted hover:text-ink'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-6 space-y-5">
            {driverTab === 'ad' && (
              <>
                <p className="text-[13px] text-ink-secondary max-w-2xl leading-relaxed">
                  Ranked by kept revenue (adjusted ROAS), not Meta&apos;s
                  pre-return figure.{' '}
                  <span className="text-ink-muted">
                    Too early = most orders still in return window · Provisional
                    = closing · Settled = safe to judge.
                  </span>
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-[13px] border-collapse min-w-[640px]">
                    <thead>
                      <tr className="border-b border-line text-[12px] text-ink-muted text-left">
                        <th className="py-2.5 pr-4 font-medium">Ad</th>
                        <th className="py-2.5 px-3 font-medium text-right">
                          Open window
                        </th>
                        <th className="py-2.5 px-3 font-medium text-right">
                          Settled return
                        </th>
                        <th className="py-2.5 px-3 font-medium text-right">
                          Gross ROAS
                        </th>
                        <th className="py-2.5 px-3 font-medium text-right">
                          Adj. ROAS
                        </th>
                        <th className="py-2.5 pl-3 font-medium text-right">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {AD_DRIVER_ROWS.map((row) => (
                        <tr key={row.id}>
                          <td className="py-3 pr-4 font-medium text-ink">
                            {row.name}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-ink-secondary">
                            {row.openWindow}
                          </td>
                          <td
                            className={`py-3 px-3 text-right font-mono tabular-nums font-medium ${
                              row.settledReturnPct !== null &&
                              row.settledReturnPct >= 30
                                ? 'text-attention'
                                : row.settledReturnPct !== null &&
                                    row.settledReturnPct <= 13
                                  ? 'text-positive'
                                  : 'text-ink'
                            }`}
                          >
                            {row.settledReturnPct === null
                              ? '—'
                              : `${row.settledReturnPct.toFixed(1)}%`}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-ink-muted">
                            {row.grossRoas.toFixed(2)}×
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-ink">
                            {row.adjRoas.toFixed(2)}×
                          </td>
                          <td
                            className={`py-3 pl-3 text-right text-[12px] font-medium ${
                              row.status === 'Too early'
                                ? 'text-caution'
                                : row.status === 'Provisional'
                                  ? 'text-ink-secondary'
                                  : 'text-ink-muted'
                            }`}
                          >
                            {row.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {driverTab === 'tag' && (
              <>
                <p className="text-[13px] text-ink-secondary max-w-2xl leading-relaxed">
                  Ads showing the real size and colour return{' '}
                  <strong className="text-ink font-medium">11–12%</strong>. Ads
                  with a 16&quot; claim, 13&quot; laptop prop, or warm filter return{' '}
                  <strong className="text-ink font-medium">32–39%</strong> — and
                  lose on adjusted ROAS even when Meta ranks them higher.
                </p>
                <div className="space-y-3">
                  {CREATIVE_TAG_ROWS.map((row) => (
                    <div
                      key={row.tag}
                      className="grid grid-cols-[175px_1fr_140px] sm:grid-cols-[220px_1fr_170px] gap-4 items-center text-[13px]"
                    >
                      <span className="text-ink font-medium truncate">
                        {row.tag}
                      </span>
                      <div className="h-2.5 rounded-sm bg-surface-subtle overflow-hidden">
                        <div
                          className={`h-full rounded-sm ${
                            row.honest ? 'bg-[#2457A6]' : 'bg-attention'
                          }`}
                          style={{
                            width: `${Math.min(100, (row.returnPct / 42) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="font-mono text-right text-[12px] tabular-nums text-ink">
                        <strong>{row.returnPct.toFixed(1)}%</strong>{' '}
                        <span className="text-ink-muted">
                          · adj {row.adjRoas.toFixed(2)}×
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {driverTab === 'sku' && (
              <>
                <p className="text-[13px] text-ink-secondary max-w-2xl leading-relaxed">
                  Sage Green and Dusty Rose Commuters return nearly twice as often
                  as Black — and{' '}
                  <strong className="text-ink font-medium">
                    81–83% come back grade A unused
                  </strong>
                  . The bags are fine; they just didn&apos;t look like the ad.
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-[13px] border-collapse min-w-[560px]">
                    <thead>
                      <tr className="border-b border-line text-[12px] text-ink-muted text-left">
                        <th className="py-2.5 pr-4 font-medium">SKU</th>
                        <th className="py-2.5 px-3 font-medium">Colour</th>
                        <th className="py-2.5 px-3 font-medium text-right">
                          Orders
                        </th>
                        <th className="py-2.5 px-3 font-medium text-right">
                          Returns
                        </th>
                        <th className="py-2.5 px-3 font-medium text-right">
                          Return rate
                        </th>
                        <th className="py-2.5 pl-3 font-medium text-right">
                          Unused (Grade A)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {SKU_COLOUR_ROWS.map((row) => (
                        <tr key={`${row.sku}-${row.colour}`}>
                          <td className="py-3 pr-4 font-medium text-ink">
                            {row.sku}
                          </td>
                          <td className="py-3 px-3 text-ink-secondary">
                            {row.colour}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-ink-secondary">
                            {row.orders}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-ink-secondary">
                            {row.returns}
                          </td>
                          <td
                            className={`py-3 px-3 text-right font-mono tabular-nums font-medium ${
                              row.returnPct >= 30
                                ? 'text-attention'
                                : row.returnPct <= 13
                                  ? 'text-positive'
                                  : 'text-ink'
                            }`}
                          >
                            {row.returnPct.toFixed(1)}%
                          </td>
                          <td className="py-3 pl-3 text-right font-mono tabular-nums text-ink">
                            {row.gradeAPct}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {driverTab === 'buyer' && (
              <>
                <p className="text-[13px] text-ink-secondary max-w-2xl leading-relaxed">
                  New buyers return twice as often as repeat buyers on both COD and
                  prepaid. RTO sits almost entirely in{' '}
                  <strong className="text-ink font-medium">
                    new COD orders (19.1%)
                  </strong>{' '}
                  — a separate problem needing separate fixes.
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-[13px] border-collapse min-w-[460px]">
                    <thead>
                      <tr className="border-b border-line text-[12px] text-ink-muted text-left">
                        <th className="py-2.5 pr-4 font-medium">Segment</th>
                        <th className="py-2.5 px-3 font-medium text-right">
                          Orders
                        </th>
                        <th className="py-2.5 px-3 font-medium text-right">
                          Customer return rate
                        </th>
                        <th className="py-2.5 pl-3 font-medium text-right">
                          RTO rate
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {BUYER_SEGMENT_ROWS.map((row) => (
                        <tr key={row.segment}>
                          <td className="py-3 pr-4 font-medium text-ink">
                            {row.segment}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-ink-secondary">
                            {row.orders}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-ink">
                            {row.customerReturnPct.toFixed(1)}%
                          </td>
                          <td
                            className={`py-3 pl-3 text-right font-mono tabular-nums font-medium ${
                              row.rtoPct >= 15 ? 'text-attention' : 'text-ink-muted'
                            }`}
                          >
                            {row.rtoPct.toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {driverTab === 'reasons' && (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <p className="text-[13px] text-ink-secondary max-w-2xl leading-relaxed">
                    Freshdesk tickets grouped into plain language:{' '}
                    <strong className="text-ink font-medium">
                      70% are about expectations
                    </strong>{' '}
                    (fit, size, colour) and only 5% are defects.
                  </p>
                  <button
                    type="button"
                    onClick={onGoToReasons}
                    className="text-[13px] font-medium text-ink underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    Read source tickets
                  </button>
                </div>
                <div className="space-y-3">
                  {REASON_BAR_ROWS.map((row) => (
                    <div
                      key={row.reason}
                      className="grid grid-cols-[190px_1fr_52px] gap-4 items-center text-[13px]"
                    >
                      <span className="text-ink font-medium truncate">
                        {row.reason}
                      </span>
                      <div className="h-2.5 rounded-sm bg-surface-subtle overflow-hidden">
                        <div
                          className={`h-full rounded-sm ${
                            row.isExpectation ? 'bg-[#2457A6]' : 'bg-line-strong'
                          }`}
                          style={{
                            width: `${(row.count / maxReasonCount) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="font-mono text-right text-ink font-medium tabular-nums">
                        {row.count}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {driverTab === 'vendor' && (
              <>
                <p className="text-[13px] text-ink-secondary max-w-2xl leading-relaxed">
                  Ads <strong className="text-ink font-medium">without</strong>{' '}
                  the 16&quot; claim stayed steady at ~20–21% after the March
                  vendor switch. Ads{' '}
                  <strong className="text-ink font-medium">with</strong> the
                  claim jumped to ~39% from April. Timing points strongly to the
                  overlay — still verify new-vendor QC batches separately.
                </p>
                <VendorOverlayChart data={VENDOR_VS_OVERLAY_SERIES} />
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
