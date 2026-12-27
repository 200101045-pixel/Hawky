import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type {
  AdItem,
  SupportTicket,
  TicketThemeId,
} from '../types/breltz';
import { DIAGNOSIS_PROXY } from '../data/sandboxData';
import { TICKET_THEMES } from '../data/seed';
import { computeMetrics } from '../lib/rules';

type BreakdownTab = 'channel' | 'sku' | 'customer' | 'creator' | 'tag';

interface DiagnosisViewProps {
  ads: AdItem[];
  tickets: SupportTicket[];
  onGoToReasons: () => void;
  onNextStage: () => void;
}

export function DiagnosisView({
  ads,
  tickets,
  onGoToReasons,
  onNextStage,
}: DiagnosisViewProps) {
  const [tab, setTab] = useState<BreakdownTab>('channel');
  const { rtoSplit, vendorVsOverlay } = DIAGNOSIS_PROXY;

  const tagRows = useMemo(() => {
    const groups = new Map<
      string,
      { label: string; orders: number; returned: number; rto: number }
    >();
    for (const ad of ads) {
      if (!ad.creativeTags?.tagged) continue;
      const key = `${ad.creativeTags.sizeClaim} · ${ad.creativeTags.colourGrading}`;
      const cur = groups.get(key) ?? { label: key, orders: 0, returned: 0, rto: 0 };
      cur.orders += ad.maturedOrders;
      cur.returned += ad.maturedReturnedItems;
      cur.rto += ad.rtoExcludedCount;
      groups.set(key, cur);
    }
    return Array.from(groups.values())
      .map((g) => ({
        label: g.label,
        orders: g.orders,
        returnPct: g.orders > 0 ? (g.returned / g.orders) * 100 : 0,
        rtoPct: g.orders + g.rto > 0 ? (g.rto / (g.orders + g.rto)) * 100 : 0,
        note: 'From tagged proxy ads',
      }))
      .sort((a, b) => b.returnPct - a.returnPct);
  }, [ads]);

  const activeRows = useMemo(() => {
    switch (tab) {
      case 'sku':
        return DIAGNOSIS_PROXY.bySkuColour;
      case 'customer':
        return DIAGNOSIS_PROXY.byCustomerType;
      case 'creator':
        return DIAGNOSIS_PROXY.byCreatorCode;
      case 'tag':
        return tagRows;
      default:
        return DIAGNOSIS_PROXY.byChannel;
    }
  }, [tab, tagRows]);

  const ticketThemeCounts = useMemo(() => {
    const order: TicketThemeId[] = [
      'laptop_fit',
      'smaller_than_expected',
      'color_mismatch',
      'feel_hardware',
      'unexplained_grade_a',
    ];
    return order.map((id) => ({
      id,
      label: TICKET_THEMES[id].label,
      count: tickets.filter((t) => t.themeId === id).length,
    }));
  }, [tickets]);

  const provisionalCount = useMemo(
    () =>
      ads.filter((a) => {
        if (a.missingDataReason || a.matchedOrders === 0) return false;
        const m = computeMetrics(a);
        return m.maturedPct < 80 || a.maturedOrders < 50;
      }).length,
    [ads],
  );

  const rankedDrivers = [
    {
      rank: '1',
      title: '16-inch laptop claim on a 15.6-inch bag',
      evidence: '30.8% matured return rate · +14 pts lift in both vendor batches',
    },
    {
      rank: '2',
      title: 'Outdated 30L capacity on Myntra & legacy ads',
      evidence: '31.2% Myntra returns vs 13.6% Amazon (updated to 28L)',
    },
    {
      rank: '3',
      title: 'Petite framing & warm-filtered Metro Reel',
      evidence: '31.4% matured returns · mostly Grade A unused returns',
    },
    {
      rank: '4',
      title: 'New Ludhiana vendor batch (secondary signal)',
      evidence: '+2.6 to +2.8 pts on ads without the 16" claim',
    },
  ];

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-[38px] font-normal tracking-[-0.025em] text-ink leading-[1.08]">
            First diagnosis
          </h1>
          <p className="text-[14px] text-ink-secondary leading-relaxed">
            Meta + Shopify + Returns + Freshdesk (proxy) · {provisionalCount} new
            ads remain provisional.
          </p>
        </div>

        <button
          type="button"
          onClick={onNextStage}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-ink rounded-lg hover:bg-ink/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
        >
          <span>Moves today</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* 4 serene top cards (mirroring Signups vs paying screengrab) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface border border-line rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="text-[12px] text-ink-muted">Website customer returns</div>
          <div className="font-display text-[40px] leading-none text-ink tabular-nums">
            {rtoSplit.webCustomerReturnPct.toFixed(1)}%
          </div>
          <div className="text-[12px] text-ink-muted">Target below 12%</div>
        </div>

        <div className="bg-surface border border-line rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="text-[12px] text-ink-muted">RTO (kept separate)</div>
          <div className="font-display text-[40px] leading-none text-ink tabular-nums">
            {rtoSplit.blendedRtoPct.toFixed(1)}%
          </div>
          <div className="text-[12px] text-ink-muted tabular-nums">
            COD {rtoSplit.codRtoPct}% · Prepaid {rtoSplit.prepaidRtoPct}%
          </div>
        </div>

        <div className="bg-surface border border-line rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="text-[12px] text-ink-muted">16&quot; overlay vs clean</div>
          <div className="flex items-baseline gap-6 font-mono tabular-nums">
            <div>
              <div className="text-[11px] font-sans text-ink-muted">16&quot; ad</div>
              <div className="text-[28px] font-medium text-attention underline decoration-attention/60 underline-offset-4">
                31.5%
              </div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-ink-muted">No claim</div>
              <div className="text-[28px] font-medium text-ink">17.6%</div>
            </div>
          </div>
          <div className="text-[12px] text-ink-muted">Same Ludhiana batch</div>
        </div>

        <div className="bg-surface border border-line rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="text-[12px] text-ink-muted">Vendor batch lift</div>
          <div className="font-display text-[40px] leading-none text-ink tabular-nums">
            +2.8 pts
          </div>
          <div className="text-[12px] text-ink-muted">
            Secondary signal vs +14 pts overlay
          </div>
        </div>
      </section>

      {/* Clean breakdown table */}
      <section className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-line flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="text-[15px] font-semibold text-ink">
            Return rate breakdown
          </h2>
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-canvas rounded-lg self-start">
            {(
              [
                { key: 'channel', label: 'Channel' },
                { key: 'sku', label: 'SKU & colour' },
                { key: 'customer', label: 'New vs repeat' },
                { key: 'creator', label: 'Creator' },
                { key: 'tag', label: 'Tag' },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`px-3 py-1 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  tab === t.key
                    ? 'bg-surface text-ink border border-line'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="hidden sm:grid sm:grid-cols-[minmax(200px,1.4fr)_100px_110px_90px_minmax(180px,1.2fr)] gap-4 px-6 py-3 border-b border-line text-[12px] font-medium text-ink-muted">
          <span>Segment</span>
          <span className="text-right">Orders</span>
          <span className="text-right">Returns</span>
          <span className="text-right">RTO</span>
          <span>Note</span>
        </div>

        <div className="divide-y divide-line">
          {activeRows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-1 sm:grid-cols-[minmax(200px,1.4fr)_100px_110px_90px_minmax(180px,1.2fr)] gap-1.5 sm:gap-4 px-6 py-3.5 items-center text-[13px]"
            >
              <span className="font-medium text-ink">{row.label}</span>
              <span className="font-mono sm:text-right text-ink-secondary tabular-nums">
                {row.orders}
              </span>
              <span
                className={`font-mono sm:text-right font-medium tabular-nums ${
                  row.returnPct >= 25
                    ? 'text-attention'
                    : row.returnPct <= 14
                      ? 'text-positive'
                      : 'text-ink'
                }`}
              >
                {row.returnPct.toFixed(1)}%
              </span>
              <span className="font-mono sm:text-right text-ink-muted tabular-nums">
                {row.rtoPct.toFixed(1)}%
              </span>
              <span className="text-[12px] text-ink-secondary">{row.note}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Calm vendor vs overlay note + ranked list */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-5 items-start">
        <section className="bg-surface border border-line rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-line text-[14px] font-semibold text-ink">
            Ranked return drivers
          </div>
          <ol className="divide-y divide-line">
            {rankedDrivers.map((d) => (
              <li key={d.rank} className="px-6 py-4 flex items-baseline gap-4">
                <span className="font-mono text-[12px] text-ink-muted tabular-nums">
                  {d.rank}
                </span>
                <div>
                  <div className="text-[14px] font-medium text-ink">{d.title}</div>
                  <div className="text-[12px] text-ink-secondary mt-0.5">
                    {d.evidence}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-surface border border-line rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-line flex items-center justify-between">
            <span className="text-[14px] font-semibold text-ink">
              Freshdesk reasons
            </span>
            <button
              type="button"
              onClick={onGoToReasons}
              className="text-[12px] font-medium text-ink underline underline-offset-4 cursor-pointer"
            >
              Read quotes
            </button>
          </div>
          <div className="divide-y divide-line">
            {ticketThemeCounts.map((t) => (
              <div
                key={t.id}
                className="px-6 py-3 flex items-center justify-between text-[13px]"
              >
                <span className="text-ink-secondary">{t.label}</span>
                <span className="font-mono font-medium text-ink tabular-nums">
                  {t.count}
                </span>
              </div>
            ))}
          </div>
          <div className="px-6 py-3.5 border-t border-line bg-canvas/50 text-[12px] text-ink-secondary leading-relaxed">
            {vendorVsOverlay.takeaway}
          </div>
        </section>
      </div>
    </div>
  );
}
