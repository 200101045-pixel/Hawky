import { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import type { WeeklyCheckRow } from '../data/boardData';

interface CreativeCheckModalProps {
  row: WeeklyCheckRow | null;
  activeOperator: string;
  onClose: () => void;
  onMarkFixed: (rowId: string) => void;
  onCreatePausedLaunch: (row: WeeklyCheckRow) => void;
}

export function CreativeCheckModal({
  row,
  activeOperator,
  onClose,
  onMarkFixed,
  onCreatePausedLaunch,
}: CreativeCheckModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [row?.id]);

  useEffect(() => {
    if (!row) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [row, onClose]);

  if (!row) return null;

  const agencyNote =
    row.verdict === 'Block'
      ? `${row.adName}: ${row.issue}. ${row.spec}. Please fix before launch.`
      : `${row.adName}: ${row.issue}. ${row.spec} and send back for re-check.`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(agencyNote);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="creative-check-title"
    >
      <div
        className="fixed inset-0 bg-shell/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="animate-modal relative z-10 w-full max-w-[520px] bg-surface border border-line rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-line">
          <div className="flex items-center gap-2 text-[12px] text-ink-muted">
            <span className="font-medium text-ink">Creative check</span>
            <span aria-hidden="true">·</span>
            <span>Does not touch Meta</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 text-ink-secondary hover:text-ink rounded-lg hover:bg-surface-subtle cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="space-y-1.5">
            <span
              className={`text-[12px] font-semibold ${
                row.verdict === 'Block'
                  ? 'text-attention'
                  : row.verdict === 'Fix'
                    ? 'text-caution'
                    : 'text-positive'
              }`}
            >
              {row.verdict === 'Block'
                ? 'Blocked — do not approve'
                : row.verdict === 'Fix'
                  ? 'Fix — softer flag'
                  : 'OK — checked & approved'}
            </span>
            <h2
              id="creative-check-title"
              className="font-display text-[26px] font-normal tracking-[-0.02em] text-ink leading-tight"
            >
              {row.adName}
            </h2>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-canvas border border-line text-[13px]">
            <div>
              <dt className="text-[11px] font-medium text-ink-muted">
                Finding
              </dt>
              <dd className="text-ink mt-1 leading-snug">{row.issue}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium text-ink-muted">
                True spec
              </dt>
              <dd className="font-mono text-ink mt-1 leading-snug">
                {row.spec}
              </dd>
            </div>
          </dl>

          {row.verdict === 'Block' && (
            <p className="text-[12.5px] text-ink-secondary leading-relaxed">
              <strong className="text-ink font-medium">
                What Block can&apos;t do:
              </strong>{' '}
              this is a gate in your approval process, not a lock on Meta. If an
              agency uploads straight into Ads Manager, nothing physically stops
              them unless the team rule is “nothing goes live until this check
              says OK.”
            </p>
          )}

          {row.verdict === 'Fix' && (
            <p className="text-[12.5px] text-ink-secondary leading-relaxed">
              This ad can run once colour-graded to match the real product
              swatch. Once updated, mark it fixed to re-check against specs.
            </p>
          )}

          {row.verdict === 'OK' && (
            <p className="text-[12.5px] text-ink-secondary leading-relaxed">
              Checked and approved on 26 Dec by {activeOperator}. Creating a
              launch proposal queues the ad{' '}
              <strong className="text-ink font-medium">paused by default</strong>{' '}
              — nothing spends until Sneha approves it.
            </p>
          )}
        </div>

        <div className="px-6 py-4 border-t border-line bg-canvas/40 flex flex-wrap items-center justify-end gap-2.5">
          {(row.verdict === 'Block' || row.verdict === 'Fix') && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-ink bg-surface border border-line rounded-lg hover:border-line-strong transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-positive" />
                  <span>Copied note</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>
                    Copy note for {row.verdict === 'Block' ? 'agency' : 'editor'}
                  </span>
                </>
              )}
            </button>
          )}

          {row.verdict === 'Fix' && (
            <button
              type="button"
              onClick={() => {
                onMarkFixed(row.id);
                onClose();
              }}
              className="px-4 py-2 text-[13px] font-medium text-white bg-ink rounded-lg hover:bg-ink/90 transition-colors cursor-pointer"
            >
              Mark fixed &amp; re-check
            </button>
          )}

          {row.verdict === 'OK' && (
            <button
              type="button"
              onClick={() => {
                onCreatePausedLaunch(row);
                onClose();
              }}
              className="px-4 py-2 text-[13px] font-medium text-white bg-ink rounded-lg hover:bg-ink/90 transition-colors cursor-pointer"
            >
              Create paused launch proposal
            </button>
          )}

          {row.verdict === 'Block' && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[13px] font-medium text-white bg-ink rounded-lg hover:bg-ink/90 transition-colors cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
