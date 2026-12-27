import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, RotateCcw, X } from 'lucide-react';
import type {
  AdEvaluation,
  AdItem,
  DecisionThresholds,
  ProductSpec,
  SupportTicket,
} from '../types/breltz';
import {
  autoFixCopyText,
  checkAdClaims,
  formatDateShort,
  formatINR,
} from '../lib/rules';

interface AdEvidenceDrawerProps {
  ad: AdItem | null;
  spec?: ProductSpec;
  evaluation: AdEvaluation | null;
  thresholds: DecisionThresholds;
  relatedTickets: SupportTicket[];
  activeOperator: string;
  onClose: () => void;
  onApproveAction: (params: {
    adId: string;
    actionLabel: string;
    primaryCopy: string;
    overlayText: string;
    dailyBudgetInr: number;
    status: AdItem['status'];
    note: string;
  }) => void;
  onDeferAction: (adId: string, note: string) => void;
  onReopenAction: (adId: string) => void;
  onToggleVisualFlag: (adId: string, flagId: string) => void;
  onAttachMissingData: (adId: string) => void;
}

export function AdEvidenceDrawer({
  ad,
  spec,
  evaluation,
  thresholds,
  relatedTickets,
  activeOperator,
  onClose,
  onApproveAction,
  onDeferAction,
  onReopenAction,
  onToggleVisualFlag,
  onAttachMissingData,
}: AdEvidenceDrawerProps) {
  const [draftCopy, setDraftCopy] = useState('');
  const [draftOverlay, setDraftOverlay] = useState('');
  const [draftBudget, setDraftBudget] = useState(0);
  const [note, setNote] = useState('');
  const [copiedNote, setCopiedNote] = useState(false);

  useEffect(() => {
    if (!ad || !evaluation) return;
    setDraftCopy(ad.primaryCopy);
    setDraftOverlay(ad.overlayText);
    setDraftBudget(
      evaluation.suggestedBudgetInr !== undefined
        ? evaluation.suggestedBudgetInr
        : ad.dailyBudgetInr,
    );
    setNote('');
    setCopiedNote(false);
  }, [ad?.id]);

  useEffect(() => {
    if (!ad) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ad, onClose]);

  const liveIssues = useMemo(() => {
    if (!spec) return [];
    return checkAdClaims(draftCopy, draftOverlay, spec);
  }, [draftCopy, draftOverlay, spec]);

  if (!ad || !evaluation) return null;

  const { metrics } = evaluation;
  const totalWindow = Math.max(ad.maturedOrders + ad.openWindowOrders, 1);
  const keptPctBar = (ad.maturedKeptItems / totalWindow) * 100;
  const returnedPctBar = (ad.maturedReturnedItems / totalWindow) * 100;
  const openPctBar = (ad.openWindowOrders / totalWindow) * 100;

  const handleApplyAutoFix = () => {
    if (!spec) return;
    setDraftCopy(autoFixCopyText(draftCopy, spec));
    setDraftOverlay(autoFixCopyText(draftOverlay, spec));
  };

  const isLiveClaimConflict =
    evaluation.actionType === 'fix_claim' && ad.status === 'Active';

  const handleCopyAgencyNote = async () => {
    const firstIssue = evaluation.claimIssues[0];
    const msg = firstIssue
      ? `${ad.name} (${ad.adId}): "${firstIssue.matchedText}" conflicts with ${spec?.name ?? 'product'} spec (${spec?.approvedClaimHint ?? ''}). Please pause/replace creative overlay before re-launching.`
      : `${ad.name} (${ad.adId}): please align creative overlay and copy with ${spec?.approvedClaimHint ?? 'approved spec'}.`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedNote(true);
      window.setTimeout(() => setCopiedNote(false), 2000);
    } catch {
      setCopiedNote(true);
    }
  };

  const handleApprove = () => {
    let nextStatus: AdItem['status'] = ad.status;
    let nextBudget = draftBudget;
    let actionLabel = evaluation.actionLabel;
    let nextPrimaryCopy = draftCopy;
    let nextOverlayText = draftOverlay;

    if (isLiveClaimConflict) {
      // Real Meta reality: pause delivery so the wrong claim stops running;
      // baked-in carousel/video overlays cannot be edited from a dashboard.
      nextStatus = 'Paused';
      nextBudget = ad.dailyBudgetInr;
      nextPrimaryCopy = ad.primaryCopy;
      nextOverlayText = ad.overlayText;
      actionLabel = 'Paused ad (wrong claim — awaiting fixed creative)';
    } else if (evaluation.actionType === 'fix_claim') {
      actionLabel = 'Saved fixed draft (still paused)';
      nextBudget = ad.dailyBudgetInr;
    } else if (evaluation.actionType === 'pause') {
      nextStatus = 'Paused';
      nextBudget = ad.dailyBudgetInr;
      actionLabel = 'Paused ad';
    } else if (evaluation.actionType === 'scale') {
      actionLabel = `Budget set to ${formatINR(draftBudget)}/day`;
    } else if (evaluation.actionType === 'investigate') {
      actionLabel = 'Reviewed creative flags';
      nextBudget = ad.dailyBudgetInr;
    } else if (evaluation.actionType === 'hold') {
      actionLabel = 'Confirmed hold';
    } else if (evaluation.actionType === 'wait') {
      actionLabel = 'Kept waiting for window';
    }

    onApproveAction({
      adId: ad.id,
      actionLabel,
      primaryCopy: nextPrimaryCopy,
      overlayText: nextOverlayText,
      dailyBudgetInr: nextBudget,
      status: nextStatus,
      note: note.trim(),
    });
  };

  const canApproveFix =
    isLiveClaimConflict ||
    evaluation.actionType !== 'fix_claim' ||
    liveIssues.length === 0;

  // Real Meta Ads mechanics: budget lives on the ad set, not the single ad
  const sharesAdSet =
    ad.id === 'ad-cmt-carousel' || ad.id === 'ad-cmt-reel';
  const adSetName = sharesAdSet
    ? 'Commuter — Broad (shared ad set)'
    : `${ad.name} (own ad set)`;
  const budgetChangePct =
    ad.dailyBudgetInr > 0
      ? Math.round(
          (Math.abs(draftBudget - ad.dailyBudgetInr) / ad.dailyBudgetInr) * 100,
        )
      : 0;
  const requiresAditya =
    (evaluation.actionType === 'scale' ||
      evaluation.actionType === 'pause' ||
      evaluation.actionType === 'hold') &&
    Math.max(draftBudget, ad.dailyBudgetInr) > 10000;
  const blockedByApprover =
    requiresAditya && activeOperator !== 'Aditya';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-ad-title"
    >
      <div
        className="fixed inset-0 bg-shell/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="animate-modal relative z-10 w-full max-w-[920px] max-h-[90vh] bg-surface border border-line rounded-2xl overflow-hidden flex flex-col">
        {/* Clean top bar */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-line shrink-0">
          <div className="flex items-center gap-2 text-[12px] text-ink-muted min-w-0 truncate">
            <span className="font-medium text-ink">Proposal card</span>
            <span aria-hidden="true">·</span>
            <span>Spotted → Approve → Meta updated → Undoable</span>
            <span aria-hidden="true">·</span>
            <span>{ad.adId}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 text-ink-secondary hover:text-ink rounded-lg hover:bg-surface-subtle transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Calm two-column body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-[320px_1fr] divide-y md:divide-y-0 md:divide-x divide-line">
          {/* Left column: visual creative */}
          <div className="p-6 bg-canvas/50 space-y-5">
            <div className="relative rounded-xl overflow-hidden border border-line bg-surface aspect-[4/5]">
              <img
                src={ad.imageUrl}
                alt={`${ad.name} creative preview`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {draftOverlay.trim() && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-4 pt-10">
                  <p className="text-[13px] font-medium text-white leading-snug">
                    {draftOverlay}
                  </p>
                </div>
              )}
            </div>

            {spec && (
              <div className="space-y-1 text-[12px] text-ink-secondary">
                <div className="font-medium text-ink">Approved spec</div>
                <p>{spec.approvedClaimHint}</p>
                <p className="text-ink-muted">{spec.dimensionsCm}</p>
              </div>
            )}

            {ad.visualFlags.length > 0 && (
              <div className="pt-4 border-t border-line space-y-2.5">
                <div className="text-[12px] font-medium text-ink">
                  Visual review
                </div>
                {ad.visualFlags.map((flag) => (
                  <div key={flag.id} className="space-y-1 text-[12px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-ink">{flag.label}</span>
                      <button
                        type="button"
                        onClick={() => onToggleVisualFlag(ad.id, flag.id)}
                        className="text-ink-secondary hover:text-ink underline underline-offset-4 cursor-pointer whitespace-nowrap"
                      >
                        {flag.reviewed ? 'Checked' : 'Mark ok'}
                      </button>
                    </div>
                    <p className="text-ink-secondary leading-snug">
                      {flag.note}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right column: calm explanation + edit & approve */}
          <div className="p-6 sm:p-7 space-y-7">
            {/* Editorial heading & verdict */}
            <section className="space-y-2">
              <h2
                id="drawer-ad-title"
                className="font-display text-[28px] font-normal tracking-[-0.02em] text-ink leading-tight"
              >
                {ad.name}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
                <span
                  className={
                    evaluation.tone === 'danger'
                      ? 'text-danger font-medium'
                      : evaluation.tone === 'caution'
                        ? 'text-caution font-medium'
                        : evaluation.tone === 'positive'
                          ? 'text-positive font-medium'
                          : 'text-ink-secondary font-medium'
                  }
                >
                  {evaluation.ruleOrder > 0
                    ? `Rule ${evaluation.ruleOrder} · ${evaluation.actionLabel}`
                    : evaluation.actionLabel}
                </span>
                <span aria-hidden="true" className="text-line-strong">
                  ·
                </span>
                <span className="font-mono text-ink tabular-nums">
                  {evaluation.headlineFigure}
                </span>
              </div>
              <p className="text-[14px] text-ink-secondary leading-relaxed pt-1">
                {evaluation.reason}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-[12px] text-ink-muted">
                <span>
                  Live Meta status:{' '}
                  <strong className="text-ink font-medium">{ad.status}</strong>
                </span>
                <span>
                  Scope:{' '}
                  <strong className="text-ink font-medium">{adSetName}</strong>
                </span>
                <span>Data {formatDateShort(ad.dataDate)}</span>
              </div>
              {evaluation.lowMatchCaveat && !ad.missingDataReason && (
                <p className="text-[13px] text-caution pt-1">
                  Only {Math.round(metrics.matchRatePct)}% of orders are matched
                  (below your {thresholds.lowMatchWarningPct}% floor). Review
                  before making big budget moves.
                </p>
              )}
            </section>

            {/* Editable copy & overlay */}
            <section className="pt-6 border-t border-line space-y-3.5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[13px] font-semibold text-ink">
                  Copy &amp; overlay
                </h3>
                {liveIssues.length > 0 && spec && (
                  <button
                    type="button"
                    onClick={handleApplyAutoFix}
                    className="text-[12px] font-medium text-ink underline underline-offset-4 hover:text-ink-secondary cursor-pointer"
                  >
                    Draft approved wording
                  </button>
                )}
              </div>

              {isLiveClaimConflict && (
                <p className="text-[12px] text-ink-secondary bg-canvas border border-line rounded-lg px-3 py-2 leading-snug">
                  Text baked into a live carousel or video overlay can&apos;t be
                  rewritten from here. Approving below{' '}
                  <strong className="text-ink font-medium">
                    pauses the ad on Meta
                  </strong>{' '}
                  (keeps history &amp; learnings) while the agency replaces the
                  creative.
                </p>
              )}

              <label className="block space-y-1">
                <span className="text-[12px] text-ink-muted">Overlay text</span>
                <input
                  type="text"
                  value={draftOverlay}
                  onChange={(e) => setDraftOverlay(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] bg-canvas/50 border border-line rounded-lg text-ink focus:bg-surface focus:border-ink transition-colors"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[12px] text-ink-muted">Primary copy</span>
                <textarea
                  rows={2}
                  value={draftCopy}
                  onChange={(e) => setDraftCopy(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] bg-canvas/50 border border-line rounded-lg text-ink focus:bg-surface focus:border-ink transition-colors resize-none leading-relaxed"
                />
              </label>

              {liveIssues.length > 0 ? (
                <ul className="space-y-1">
                  {liveIssues.map((issue) => (
                    <li
                      key={issue.id}
                      className="text-[12px] text-danger leading-snug"
                    >
                      “{issue.matchedText}” — {issue.reason}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[12px] text-positive inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  <span>Matches {spec?.name ?? 'product'} specs</span>
                </p>
              )}
            </section>

            {/* Maturity & honest accounting */}
            <section className="pt-6 border-t border-line space-y-4">
              <h3 className="text-[13px] font-semibold text-ink">
                Kept sales &amp; return window
              </h3>

              {ad.missingDataReason ? (
                <div className="p-4 bg-caution-soft rounded-lg space-y-3">
                  <p className="text-[13px] text-caution leading-relaxed">
                    {ad.missingDataReason}
                  </p>
                  <button
                    type="button"
                    onClick={() => onAttachMissingData(ad.id)}
                    className="px-3.5 py-2 text-[13px] font-medium bg-surface border border-line-strong rounded-lg text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
                  >
                    Attach sample QC sheet
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <div className="h-2 w-full rounded-full overflow-hidden flex bg-surface-subtle">
                      <div
                        style={{ width: `${keptPctBar}%` }}
                        className="bg-positive h-full"
                      />
                      <div
                        style={{ width: `${returnedPctBar}%` }}
                        className="bg-danger h-full"
                      />
                      <div
                        style={{ width: `${openPctBar}%` }}
                        className="bg-caution/45 h-full"
                      />
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-ink-secondary tabular-nums">
                      <span>{ad.maturedKeptItems} kept</span>
                      <span>{ad.maturedReturnedItems} returned</span>
                      <span>{ad.openWindowOrders} still open (excluded)</span>
                    </div>
                  </div>

                  <dl className="grid grid-cols-3 gap-y-4 gap-x-4 text-[13px]">
                    <div>
                      <dt className="text-[12px] text-ink-muted">Kept ROAS</dt>
                      <dd className="font-mono font-medium text-ink tabular-nums mt-0.5">
                        {metrics.keptRoas.toFixed(2)}×
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[12px] text-ink-muted">Meta ROAS</dt>
                      <dd className="font-mono text-ink-secondary tabular-nums mt-0.5">
                        {ad.metaReportedRoas.toFixed(1)}×
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[12px] text-ink-muted">Matched</dt>
                      <dd className="font-mono text-ink tabular-nums mt-0.5">
                        {Math.round(metrics.matchRatePct)}%
                      </dd>
                    </div>
                  </dl>
                  <p className="text-[12px] text-ink-muted tabular-nums">
                    Exchanges: {ad.exchangesCount} (separate) · RTO excluded:{' '}
                    {ad.rtoExcludedCount} · {ad.matchMethodBreakdown}
                  </p>
                </>
              )}
            </section>

            {/* Ad-set budget control with real Meta mechanics */}
            {(evaluation.actionType === 'scale' ||
              evaluation.actionType === 'hold' ||
              evaluation.actionType === 'pause') && (
              <section className="pt-6 border-t border-line space-y-2.5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[13px] font-medium text-ink">
                      {evaluation.actionType === 'pause'
                        ? 'Action on Meta'
                        : 'Ad-set daily budget (₹)'}
                    </span>
                    <div className="text-[12px] text-ink-muted mt-0.5">
                      {evaluation.actionType === 'pause'
                        ? 'Stops delivery only — keeps history, comments & learnings.'
                        : sharesAdSet
                          ? 'Shared ad set: Meta sets budget here, not per single ad.'
                          : `Current: ${formatINR(ad.dailyBudgetInr)}/day · safe step is 20–30%.`}
                    </div>
                  </div>
                  {evaluation.actionType !== 'pause' && (
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={draftBudget}
                      onChange={(e) =>
                        setDraftBudget(Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-36 px-3 py-1.5 text-right font-mono text-[13px] tabular-nums bg-canvas/50 border border-line rounded-lg text-ink focus:bg-surface focus:border-ink"
                    />
                  )}
                </div>
                {evaluation.actionType !== 'pause' && budgetChangePct > 30 && (
                  <p className="text-[12px] text-caution">
                    {budgetChangePct}% jump may restart Meta&apos;s learning
                    phase. Consider a 20–30% step instead.
                  </p>
                )}
              </section>
            )}

            {/* Source tickets */}
            {relatedTickets.length > 0 && (
              <section className="pt-6 border-t border-line space-y-3">
                <h3 className="text-[13px] font-semibold text-ink">
                  What buyers wrote ({relatedTickets.length})
                </h3>
                <ul className="space-y-3">
                  {relatedTickets.slice(0, 2).map((t) => (
                    <li key={t.id} className="text-[13px] space-y-0.5">
                      <p className="text-ink leading-relaxed">
                        “{t.customerQuote}”
                      </p>
                      <div className="text-[12px] text-ink-muted">
                        <span className="font-mono">{t.orderId}</span> ·{' '}
                        {t.checkoutReason} · {t.qcGrade}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="pt-4">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional note for the change log"
                className="w-full px-3 py-2 text-[13px] bg-canvas/50 border border-line rounded-lg text-ink placeholder:text-ink-muted focus:bg-surface focus:border-ink"
              />
            </section>
          </div>
        </div>

        {/* Governed approval bar */}
        <div className="px-6 py-4 border-t border-line bg-surface shrink-0 flex flex-wrap items-center justify-between gap-3">
          {ad.resolution ? (
            <>
              <span className="text-[13px] text-ink-secondary">
                {ad.resolution.state === 'approved'
                  ? ad.resolution.actionLabel
                  : 'Rejected'}{' '}
                · {ad.resolution.by}
              </span>
              <button
                type="button"
                onClick={() => onReopenAction(ad.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-ink bg-surface border border-line rounded-lg hover:bg-surface-subtle transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Propose undo</span>
              </button>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onDeferAction(ad.id, note.trim())}
                  className="px-4 py-2 text-[13px] font-medium text-ink-secondary hover:text-ink border border-line rounded-lg hover:bg-surface-subtle transition-colors cursor-pointer"
                >
                  Reject
                </button>
                {isLiveClaimConflict && (
                  <button
                    type="button"
                    onClick={handleCopyAgencyNote}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-ink bg-surface border border-line rounded-lg hover:border-line-strong transition-colors cursor-pointer"
                  >
                    {copiedNote ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-positive" />
                        <span>Copied note</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy note for agency</span>
                      </>
                    )}
                  </button>
                )}
                <span className="hidden sm:inline text-[12px] text-ink-muted">
                  {requiresAditya
                    ? 'Over ₹10k/day → Aditya approves'
                    : 'Approver: Sneha'}
                </span>
              </div>
              <button
                type="button"
                disabled={
                  !canApproveFix ||
                  Boolean(ad.missingDataReason) ||
                  blockedByApprover
                }
                onClick={handleApprove}
                className="px-5 py-2 text-[13px] font-medium text-white bg-ink rounded-lg hover:bg-ink/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {blockedByApprover
                  ? 'Switch to Aditya to approve'
                  : isLiveClaimConflict
                    ? 'Approve pause'
                    : evaluation.actionType === 'fix_claim'
                      ? 'Save fixed draft'
                      : evaluation.actionType === 'pause'
                        ? 'Approve pause'
                        : evaluation.actionType === 'scale'
                          ? `Approve ${formatINR(draftBudget)}/day`
                          : evaluation.actionType === 'investigate'
                            ? 'Mark reviewed'
                            : 'Confirm & log'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
