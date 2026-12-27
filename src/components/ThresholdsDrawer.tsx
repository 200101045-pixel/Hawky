import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { DecisionThresholds } from '../types/breltz';
import { DEFAULT_THRESHOLDS } from '../lib/rules';

interface ThresholdsDrawerProps {
  open: boolean;
  thresholds: DecisionThresholds;
  onChange: (next: DecisionThresholds) => void;
  onClose: () => void;
}

export function ThresholdsDrawer({
  open,
  thresholds,
  onChange,
  onClose,
}: ThresholdsDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const update = (key: keyof DecisionThresholds, value: number) => {
    onChange({ ...thresholds, [key]: value });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-title"
    >
      <div
        className="fixed inset-0 bg-ink/25 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <aside className="animate-drawer relative z-10 w-full max-w-[420px] h-full bg-surface border-l border-line flex flex-col">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-line">
          <div>
            <h2
              id="rules-title"
              className="text-[18px] font-semibold text-ink tracking-[-0.015em]"
            >
              Decision rules
            </h2>
            <p className="text-[13px] text-ink-secondary mt-0.5">
              Starting assumptions. Adjusting recalculates the queue live.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rules"
            className="p-1.5 text-ink-secondary hover:text-ink rounded-md hover:bg-surface-subtle cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <div className="space-y-4">
            <h3 className="text-[12px] font-semibold text-ink-muted">
              Rule 2 · Return window closed
            </h3>
            <label className="flex items-center justify-between gap-4">
              <span className="text-[13px] text-ink">
                Min % past return window
              </span>
              <input
                type="number"
                min={50}
                max={100}
                step={5}
                value={thresholds.minMaturedPct}
                onChange={(e) =>
                  update('minMaturedPct', Number(e.target.value) || 0)
                }
                className="w-24 px-2.5 py-1.5 text-right font-mono text-[13px] tabular-nums border border-line rounded-md focus:border-ink"
              />
            </label>
            <label className="flex items-center justify-between gap-4">
              <span className="text-[13px] text-ink">
                Min orders past window
              </span>
              <input
                type="number"
                min={10}
                max={300}
                step={5}
                value={thresholds.minMaturedOrders}
                onChange={(e) =>
                  update('minMaturedOrders', Number(e.target.value) || 0)
                }
                className="w-24 px-2.5 py-1.5 text-right font-mono text-[13px] tabular-nums border border-line rounded-md focus:border-ink"
              />
            </label>
          </div>

          <div className="pt-5 border-t border-line space-y-4">
            <h3 className="text-[12px] font-semibold text-ink-muted">
              Rule 3 · Return spike trigger
            </h3>
            <label className="flex items-center justify-between gap-4">
              <span className="text-[13px] text-ink">
                Points above SKU average
              </span>
              <input
                type="number"
                min={2}
                max={30}
                step={1}
                value={thresholds.highReturnDeltaPts}
                onChange={(e) =>
                  update('highReturnDeltaPts', Number(e.target.value) || 0)
                }
                className="w-24 px-2.5 py-1.5 text-right font-mono text-[13px] tabular-nums border border-line rounded-md focus:border-ink"
              />
            </label>
          </div>

          <div className="pt-5 border-t border-line space-y-4">
            <h3 className="text-[12px] font-semibold text-ink-muted">
              Rules 4 & 5 · Kept ROAS limits
            </h3>
            <label className="flex items-center justify-between gap-4">
              <span className="text-[13px] text-ink">Propose pause below</span>
              <input
                type="number"
                min={0.5}
                max={4}
                step={0.1}
                value={thresholds.pauseKeptRoas}
                onChange={(e) =>
                  update('pauseKeptRoas', Number(e.target.value) || 0)
                }
                className="w-24 px-2.5 py-1.5 text-right font-mono text-[13px] tabular-nums border border-line rounded-md focus:border-ink"
              />
            </label>
            <label className="flex items-center justify-between gap-4">
              <span className="text-[13px] text-ink">Propose raise at or above</span>
              <input
                type="number"
                min={1.5}
                max={8}
                step={0.1}
                value={thresholds.scaleKeptRoas}
                onChange={(e) =>
                  update('scaleKeptRoas', Number(e.target.value) || 0)
                }
                className="w-24 px-2.5 py-1.5 text-right font-mono text-[13px] tabular-nums border border-line rounded-md focus:border-ink"
              />
            </label>
            <label className="flex items-center justify-between gap-4">
              <span className="text-[13px] text-ink">Budget step (%)</span>
              <input
                type="number"
                min={5}
                max={50}
                step={5}
                value={thresholds.budgetStepPct}
                onChange={(e) =>
                  update('budgetStepPct', Number(e.target.value) || 0)
                }
                className="w-24 px-2.5 py-1.5 text-right font-mono text-[13px] tabular-nums border border-line rounded-md focus:border-ink"
              />
            </label>
          </div>

          <div className="pt-5 border-t border-line space-y-4">
            <h3 className="text-[12px] font-semibold text-ink-muted">
              Data trust caveat
            </h3>
            <label className="flex items-center justify-between gap-4">
              <span className="text-[13px] text-ink">
                Warn when match rate below (%)
              </span>
              <input
                type="number"
                min={20}
                max={95}
                step={5}
                value={thresholds.lowMatchWarningPct}
                onChange={(e) =>
                  update('lowMatchWarningPct', Number(e.target.value) || 0)
                }
                className="w-24 px-2.5 py-1.5 text-right font-mono text-[13px] tabular-nums border border-line rounded-md focus:border-ink"
              />
            </label>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-line flex items-center justify-between">
          <button
            type="button"
            onClick={() => onChange(DEFAULT_THRESHOLDS)}
            className="text-[13px] font-medium text-ink-secondary hover:text-ink underline underline-offset-4 cursor-pointer"
          >
            Reset defaults
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-[13px] font-medium text-white bg-ink rounded-md hover:bg-ink/90 cursor-pointer"
          >
            Done
          </button>
        </div>
      </aside>
    </div>
  );
}
