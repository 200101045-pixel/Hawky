import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { ChangeLogEntry } from '../types/breltz';
import { formatTimestamp } from '../lib/rules';

interface ChangeLogViewProps {
  entries: ChangeLogEntry[];
  onRevertEntry: (entryId: string) => void;
}

export function ChangeLogView({ entries, onRevertEntry }: ChangeLogViewProps) {
  const [pendingUndoId, setPendingUndoId] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <section className="max-w-2xl space-y-2 pb-2">
        <h1 className="font-display text-[38px] font-normal tracking-[-0.025em] text-ink leading-[1.08]">
          Change log &amp; outcomes
        </h1>
        <p className="text-[14px] text-ink-secondary leading-relaxed">
          Every approved copy fix, budget change, pause, rejection, and spec
          update is recorded with who, what, and when. Undo always creates a new
          proposal for approval—nothing flips silently.
        </p>
      </section>

      <section className="bg-surface border border-line rounded-lg overflow-hidden">
        {entries.length === 0 ? (
          <div className="px-6 py-14 text-center space-y-2">
            <p className="text-[15px] font-medium text-ink">
              No changes recorded yet.
            </p>
            <p className="text-[13px] text-ink-secondary">
              Approving or rejecting a proposal logs it here with governed undo.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {entries.map((entry) => {
              const confirming = pendingUndoId === entry.id;
              return (
              <li key={entry.id} className="px-6 py-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 text-[12px] text-ink-muted">
                      <span className="font-medium text-ink">{entry.actor}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatTimestamp(entry.timestamp)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.entityName}</span>
                      {entry.reverted && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-caution font-medium">
                            Undone via proposal
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="text-[15px] font-semibold text-ink">
                      {entry.actionSummary}
                    </h2>
                    {entry.detail && (
                      <p className="text-[13px] text-ink-secondary leading-relaxed">
                        {entry.detail}
                      </p>
                    )}
                  </div>

                  {entry.revertSnapshot && !entry.reverted && !confirming && (
                    <button
                      type="button"
                      onClick={() => setPendingUndoId(entry.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-ink bg-surface border border-line rounded-md hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Propose undo</span>
                    </button>
                  )}
                </div>

                {confirming && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-canvas border border-line text-[13px]">
                    <span className="text-ink-secondary">
                      Undo proposal: restore{' '}
                      <strong className="text-ink font-mono text-[12px]">
                        {entry.beforeSummary}
                      </strong>
                      ?
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPendingUndoId(null)}
                        className="px-3 py-1 text-[12px] font-medium text-ink-secondary border border-line rounded-md bg-surface hover:text-ink cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onRevertEntry(entry.id);
                          setPendingUndoId(null);
                        }}
                        className="px-3 py-1 text-[12px] font-medium text-white bg-ink rounded-md hover:bg-ink/90 cursor-pointer"
                      >
                        Approve undo
                      </button>
                    </div>
                  </div>
                )}

                {/* Before -> After setting */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[12px] pt-1">
                  <div>
                    <span className="text-ink-muted">Before: </span>
                    <span className="text-ink-secondary font-mono">
                      {entry.beforeSummary}
                    </span>
                  </div>
                  <div>
                    <span className="text-ink-muted">After: </span>
                    <span className="text-ink font-mono">
                      {entry.afterSummary}
                    </span>
                  </div>
                </div>

                {/* R8 Before/after outcome table when return window closed */}
                {entry.outcome && (
                  <div className="pt-3 border-t border-line">
                    <div className="text-[12px] text-ink-muted mb-2">
                      Outcome · {entry.outcome.windowLabel}
                    </div>
                    <div className="grid grid-cols-3 gap-4 max-w-lg text-[13px]">
                      <div>
                        <div className="text-[12px] text-ink-muted">
                          Return rate
                        </div>
                        <div className="font-mono tabular-nums mt-0.5 text-ink">
                          <span className="text-ink-muted">
                            {entry.outcome.beforeReturnPct.toFixed(1)}%
                          </span>
                          {' → '}
                          <span className="font-medium text-positive">
                            {entry.outcome.afterReturnPct.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="text-[12px] text-ink-muted">
                          Conversion
                        </div>
                        <div className="font-mono tabular-nums mt-0.5 text-ink">
                          <span className="text-ink-muted">
                            {entry.outcome.beforeConversionPct.toFixed(1)}%
                          </span>
                          {' → '}
                          <span className="font-medium">
                            {entry.outcome.afterConversionPct.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="text-[12px] text-ink-muted">
                          Contribution margin
                        </div>
                        <div className="font-mono tabular-nums mt-0.5 text-ink">
                          <span className="text-ink-muted">
                            {entry.outcome.beforeMarginPct.toFixed(1)}%
                          </span>
                          {' → '}
                          <span className="font-medium text-positive">
                            {entry.outcome.afterMarginPct.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
