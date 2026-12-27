import type {
  DecisionThresholds,
  ExperimentArm,
  FixMeasurement,
} from '../types/breltz';
import { formatINR } from '../lib/rules';

interface ClaimTestViewProps {
  arms: ExperimentArm[];
  fixes: FixMeasurement[];
  status: 'Running' | 'Paused' | 'Concluded';
  thresholds: DecisionThresholds;
  onChangeStatus: (next: 'Running' | 'Paused' | 'Concluded') => void;
}

export function ClaimTestView({
  arms,
  fixes,
  status,
  thresholds,
  onChangeStatus,
}: ClaimTestViewProps) {
  const readyForVerdict = arms.every((arm) => {
    const maturedPct =
      arm.totalOrders > 0 ? (arm.maturedOrders / arm.totalOrders) * 100 : 0;
    return (
      maturedPct >= thresholds.minMaturedPct &&
      arm.maturedOrders >= thresholds.minMaturedOrders
    );
  });

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 pb-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-[38px] font-normal tracking-[-0.025em] text-ink leading-[1.08]">
            Tests &amp; fixes
          </h1>
          <p className="text-[14px] text-ink-secondary leading-relaxed">
            Tests “Fits up to 15.6-inch” against the exact same Commuter 28L
            creative with no size claim. Judge on contribution margin per order
            alongside return rate and conversion — never early.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-surface-subtle rounded-md self-start shrink-0">
          {(['Running', 'Paused', 'Concluded'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onChangeStatus(s)}
              className={`px-3 py-1.5 text-[13px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                status === s
                  ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      <div className="text-[13px] text-ink-secondary">
        {readyForVerdict ? (
          <span className="text-positive font-medium">
            Both arms have at least {thresholds.minMaturedPct}% of orders past
            the return window (min {thresholds.minMaturedOrders} orders). Ready
            to review.
          </span>
        ) : (
          <span className="text-caution font-medium">
            No verdict yet — waiting until both arms have{' '}
            {thresholds.minMaturedPct}% of orders past the return window (min{' '}
            {thresholds.minMaturedOrders} orders).
          </span>
        )}
      </div>

      {/* Two side-by-side test arms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {arms.map((arm) => {
          const maturedPct =
            arm.totalOrders > 0
              ? (arm.maturedOrders / arm.totalOrders) * 100
              : 0;
          const spendPct =
            arm.budgetCapInr > 0
              ? Math.min(100, (arm.spentInr / arm.budgetCapInr) * 100)
              : 0;
          const provLow =
            arm.totalOrders > 0
              ? (arm.maturedReturned / arm.totalOrders) * 100
              : 0;
          const provHigh =
            arm.totalOrders > 0
              ? ((arm.maturedReturned + arm.openOrders) / arm.totalOrders) * 100
              : 0;

          return (
            <section
              key={arm.id}
              className="bg-surface border border-line rounded-lg overflow-hidden flex flex-col"
            >
              <div className="p-6 flex items-start gap-4 border-b border-line">
                <div className="relative w-20 h-24 rounded-md overflow-hidden border border-line shrink-0 bg-surface-subtle">
                  <img
                    src={arm.imageUrl}
                    alt={arm.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-1.5 pt-4">
                    <p className="text-[9px] leading-tight text-white font-medium">
                      {arm.overlayCopy}
                    </p>
                  </div>
                </div>
                <div className="min-w-0 space-y-1">
                  <h2 className="text-[16px] font-semibold text-ink">
                    {arm.label}
                  </h2>
                  <p className="text-[13px] text-ink-secondary leading-snug">
                    {arm.primaryCopy}
                  </p>
                </div>
              </div>

              <div className="p-6 space-y-5 flex-1">
                {/* Maturity & spend bars */}
                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[12px]">
                      <span className="text-ink-muted">Past return window</span>
                      <span className="font-mono text-ink tabular-nums">
                        {arm.maturedOrders} / {arm.totalOrders} (
                        {Math.round(maturedPct)}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-sm bg-surface-subtle overflow-hidden">
                      <div
                        className="h-full bg-ink"
                        style={{ width: `${maturedPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[12px]">
                      <span className="text-ink-muted">Capped budget used</span>
                      <span className="font-mono text-ink tabular-nums">
                        {formatINR(arm.spentInr)} / {formatINR(arm.budgetCapInr)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-sm bg-surface-subtle overflow-hidden">
                      <div
                        className="h-full bg-line-strong"
                        style={{ width: `${spendPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Guardrail figures */}
                <dl className="grid grid-cols-2 gap-x-6 gap-y-4 pt-2 border-t border-line text-[13px]">
                  <div>
                    <dt className="text-[12px] text-ink-muted">
                      Provisional return range
                    </dt>
                    <dd className="font-mono font-medium text-ink tabular-nums mt-0.5">
                      {provLow.toFixed(0)}–{provHigh.toFixed(0)}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-ink-muted">
                      Margin per order
                    </dt>
                    <dd className="font-mono font-medium text-ink tabular-nums mt-0.5">
                      {formatINR(arm.contributionMarginPerOrderInr)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-ink-muted">Conversion</dt>
                    <dd className="font-mono font-medium text-ink tabular-nums mt-0.5">
                      {arm.conversionPct.toFixed(1)}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-ink-muted">Open window</dt>
                    <dd className="font-mono font-medium text-ink tabular-nums mt-0.5">
                      {arm.openOrders} orders
                    </dd>
                  </div>
                </dl>
              </div>
            </section>
          );
        })}
      </div>

      {/* Measuring your own fixes */}
      <section className="bg-surface border border-line rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-line bg-surface-subtle/50">
          <h2 className="text-[15px] font-semibold text-ink">
            Measuring your own fixes
          </h2>
          <p className="text-[12px] text-ink-muted mt-0.5">
            Before-and-after tracking for catalogue updates, PDP visuals, and copy changes.
          </p>
        </div>

        <div className="hidden md:grid md:grid-cols-[minmax(220px,1.6fr)_90px_140px_140px_minmax(180px,1.2fr)] gap-4 px-6 py-2.5 border-b border-line text-[12px] font-medium text-ink-muted">
          <span>Change</span>
          <span>Status</span>
          <span className="text-right">Return rate</span>
          <span className="text-right">Conversion</span>
          <span>Window note</span>
        </div>

        <ul className="divide-y divide-line">
          {fixes.map((fix) => (
            <li
              key={fix.id}
              className="grid grid-cols-1 md:grid-cols-[minmax(220px,1.6fr)_90px_140px_140px_minmax(180px,1.2fr)] gap-2 md:gap-4 px-6 py-4 items-center text-[13px]"
            >
              <div>
                <div className="font-medium text-ink">{fix.title}</div>
                <p className="text-[12px] text-ink-secondary mt-0.5 leading-snug">
                  {fix.note}
                </p>
              </div>
              <span
                className={`text-[12px] font-medium ${
                  fix.status === 'Measured'
                    ? 'text-positive'
                    : fix.status === 'Active'
                      ? 'text-caution'
                      : 'text-ink-muted'
                }`}
              >
                {fix.status}
              </span>
              <div className="font-mono md:text-right tabular-nums text-ink">
                <span className="text-ink-muted">
                  {fix.beforeReturnPct.toFixed(1)}%
                </span>
                {' → '}
                {fix.afterReturnPct !== null ? (
                  <span className="font-medium text-positive">
                    {fix.afterReturnPct.toFixed(1)}%
                  </span>
                ) : (
                  <span className="text-ink-muted">—</span>
                )}
              </div>
              <div className="font-mono md:text-right tabular-nums text-ink">
                <span className="text-ink-muted">
                  {fix.beforeConversionPct.toFixed(1)}%
                </span>
                {' → '}
                {fix.afterConversionPct !== null ? (
                  <span className="font-medium">
                    {fix.afterConversionPct.toFixed(1)}%
                  </span>
                ) : (
                  <span className="text-ink-muted">—</span>
                )}
              </div>
              <span className="text-[12px] text-ink-muted">{fix.windowNote}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
