import { useMemo, useState } from 'react';
import type {
  ProductSpec,
  SupportTicket,
  TicketThemeId,
} from '../types/breltz';
import { TICKET_THEMES } from '../data/seed';
import { formatDateShort } from '../lib/rules';

interface ReturnReasonsViewProps {
  tickets: SupportTicket[];
  specs: ProductSpec[];
  onReclassifyTicket: (ticketId: string, themeId: TicketThemeId) => void;
  onJumpToAd?: (adCode: string) => void;
}

const THEME_ORDER: TicketThemeId[] = [
  'laptop_fit',
  'smaller_than_expected',
  'color_mismatch',
  'feel_hardware',
  'unexplained_grade_a',
];

export function ReturnReasonsView({
  tickets,
  specs,
  onReclassifyTicket,
  onJumpToAd,
}: ReturnReasonsViewProps) {
  const [selectedTheme, setSelectedTheme] =
    useState<TicketThemeId>('laptop_fit');

  const grouped = useMemo(() => {
    return THEME_ORDER.map((id) => {
      const items = tickets.filter((t) => t.themeId === id);
      const gradeACount = items.filter((t) =>
        t.qcGrade.startsWith('Grade A'),
      ).length;
      const share =
        tickets.length > 0 ? Math.round((items.length / tickets.length) * 100) : 0;
      return {
        id,
        meta: TICKET_THEMES[id],
        items,
        count: items.length,
        gradeACount,
        share,
      };
    });
  }, [tickets]);

  const activeGroup =
    grouped.find((g) => g.id === selectedTheme) ?? grouped[0];

  const genericDropdownPct = useMemo(() => {
    const generic = tickets.filter((t) =>
      t.checkoutReason.toLowerCase().includes("didn't like"),
    ).length;
    return tickets.length > 0 ? Math.round((generic / tickets.length) * 100) : 0;
  }, [tickets]);

  const productName = (productId: string) =>
    specs.find((s) => s.id === productId)?.name ?? productId;

  return (
    <div className="space-y-8">
      <section className="max-w-2xl space-y-2 pb-2">
        <h1 className="font-display text-[38px] font-normal tracking-[-0.025em] text-ink leading-[1.08]">
          Return reasons from tickets
        </h1>
        <p className="text-[14px] text-ink-secondary leading-relaxed">
          {genericDropdownPct}% of these return requests picked “Didn&apos;t like
          the product” at checkout. Grouping the actual support messages reveals
          which promise broke — and lets you inspect every source quote.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
        {/* Left column: grouped themes */}
        <section className="bg-surface border border-line rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-line text-[12px] font-medium text-ink-muted bg-surface-subtle/50">
            Grouped themes ({tickets.length} tickets)
          </div>
          <ul className="divide-y divide-line">
            {grouped.map((group) => {
              const active = group.id === activeGroup.id;
              return (
                <li key={group.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedTheme(group.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                      active ? 'bg-canvas' : 'hover:bg-canvas/50'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className={`text-[14px] ${
                          active
                            ? 'font-semibold text-ink'
                            : 'font-medium text-ink-secondary'
                        }`}
                      >
                        {group.meta.label}
                      </span>
                      <span className="font-mono text-[13px] text-ink tabular-nums">
                        {group.count}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full rounded-sm bg-surface-subtle overflow-hidden">
                      <div
                        className={active ? 'h-full bg-ink' : 'h-full bg-line-strong'}
                        style={{ width: `${group.share}%` }}
                      />
                    </div>
                    <div className="mt-1.5 text-[12px] text-ink-muted tabular-nums">
                      {group.share}% of tickets · {group.gradeACount} Grade A
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Right column: inspectable source tickets */}
        <section className="bg-surface border border-line rounded-lg overflow-hidden">
          <div className="px-6 py-5 border-b border-line space-y-1.5">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-[18px] font-semibold text-ink">
                {activeGroup.meta.label}
              </h2>
              <span className="font-mono text-[13px] text-ink-muted tabular-nums">
                {activeGroup.count} source{' '}
                {activeGroup.count === 1 ? 'ticket' : 'tickets'}
              </span>
            </div>
            <p className="text-[13px] text-ink-secondary leading-relaxed">
              {activeGroup.meta.summary}
            </p>
            <p className="text-[12px] text-ink font-medium pt-1">
              Next step: {activeGroup.meta.actionHint}
            </p>
          </div>

          {activeGroup.items.length === 0 ? (
            <div className="px-6 py-12 text-center text-[13px] text-ink-muted">
              No tickets currently assigned to this theme.
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {activeGroup.items.map((t) => (
                <li key={t.id} className="px-6 py-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-3 text-[12px] text-ink-muted">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-mono text-ink font-medium tabular-nums">
                        {t.orderId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{productName(t.productId)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDateShort(t.date)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.outcome}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.qcGrade}</span>
                    </div>

                    <select
                      aria-label={`Reclassify ticket ${t.orderId}`}
                      value={t.themeId}
                      onChange={(e) =>
                        onReclassifyTicket(t.id, e.target.value as TicketThemeId)
                      }
                      className="text-[12px] px-2 py-1 bg-surface border border-line rounded-sm text-ink-secondary hover:border-line-strong cursor-pointer"
                    >
                      {THEME_ORDER.map((id) => (
                        <option key={id} value={id}>
                          {TICKET_THEMES[id].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <p className="text-[14px] text-ink leading-relaxed">
                    “{t.customerQuote}”
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2 text-[12px] text-ink-muted">
                    <span>Checkout dropdown: {t.checkoutReason}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.channel}</span>
                    {t.adId && (
                      <>
                        <span aria-hidden="true">·</span>
                        {onJumpToAd ? (
                          <button
                            type="button"
                            onClick={() => onJumpToAd(t.adId!)}
                            className="font-mono text-ink hover:underline underline-offset-4 cursor-pointer"
                          >
                            {t.adId}
                          </button>
                        ) : (
                          <span className="font-mono">{t.adId}</span>
                        )}
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
