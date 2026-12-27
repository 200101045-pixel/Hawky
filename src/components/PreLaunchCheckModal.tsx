import { useEffect, useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import type { ProductSpec } from '../types/breltz';
import { autoFixCopyText, checkAdClaims } from '../lib/rules';

interface PreLaunchCheckModalProps {
  open: boolean;
  specs: ProductSpec[];
  onClose: () => void;
  onAddDraftAd: (params: {
    name: string;
    productId: string;
    channel: 'Meta' | 'Instagram Reels';
    primaryCopy: string;
    overlayText: string;
    dailyBudgetInr: number;
  }) => void;
}

export function PreLaunchCheckModal({
  open,
  specs,
  onClose,
  onAddDraftAd,
}: PreLaunchCheckModalProps) {
  const [name, setName] = useState('');
  const [productId, setProductId] = useState(specs[0]?.id ?? '');
  const [channel, setChannel] = useState<'Meta' | 'Instagram Reels'>('Meta');
  const [overlayText, setOverlayText] = useState('Fits 16-inch laptop · 30L');
  const [primaryCopy, setPrimaryCopy] = useState(
    'Carry your 16-inch laptop and weekend gear effortlessly in one sleek pack.',
  );
  const [dailyBudgetInr, setDailyBudgetInr] = useState(5000);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const spec = useMemo(
    () => specs.find((s) => s.id === productId) ?? specs[0],
    [specs, productId],
  );

  const issues = useMemo(() => {
    if (!spec) return [];
    return checkAdClaims(primaryCopy, overlayText, spec);
  }, [primaryCopy, overlayText, spec]);

  if (!open || !spec) return null;

  const handleAutoFix = () => {
    setOverlayText(autoFixCopyText(overlayText, spec));
    setPrimaryCopy(autoFixCopyText(primaryCopy, spec));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddDraftAd({
      name: name.trim() || `${spec.name} — Draft creative`,
      productId: spec.id,
      channel,
      primaryCopy: primaryCopy.trim(),
      overlayText: overlayText.trim(),
      dailyBudgetInr: Math.max(500, dailyBudgetInr || 5000),
    });
    setName('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prelaunch-title"
    >
      <div
        className="fixed inset-0 bg-ink/25 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <form
        onSubmit={handleSubmit}
        className="animate-modal relative z-10 w-full max-w-[540px] bg-surface border border-line rounded-lg overflow-hidden"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-line">
          <div>
            <h2
              id="prelaunch-title"
              className="text-[18px] font-semibold text-ink tracking-[-0.015em]"
            >
              Check ad before launch
            </h2>
            <p className="text-[13px] text-ink-secondary mt-0.5">
              Catch size, capacity, or outdated wording against approved specs.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-ink-secondary hover:text-ink rounded-md hover:bg-surface-subtle cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-[12px] text-ink-muted">Product</span>
              <select
                value={spec.id}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full px-3 py-2 text-[13px] bg-surface border border-line rounded-md text-ink focus:border-ink"
              >
                {specs.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.sku})
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-[12px] text-ink-muted">Placement</span>
              <select
                value={channel}
                onChange={(e) =>
                  setChannel(e.target.value as 'Meta' | 'Instagram Reels')
                }
                className="w-full px-3 py-2 text-[13px] bg-surface border border-line rounded-md text-ink focus:border-ink"
              >
                <option value="Meta">Meta</option>
                <option value="Instagram Reels">Instagram Reels</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-4">
            <label className="block space-y-1">
              <span className="text-[12px] text-ink-muted">Ad name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Commuter — Honest Size V2"
                className="w-full px-3 py-2 text-[13px] bg-surface border border-line rounded-md text-ink placeholder:text-ink-muted focus:border-ink"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[12px] text-ink-muted">Daily budget (₹)</span>
              <input
                type="number"
                min={500}
                step={500}
                value={dailyBudgetInr}
                onChange={(e) => setDailyBudgetInr(Number(e.target.value))}
                className="w-full px-3 py-2 font-mono text-[13px] tabular-nums bg-surface border border-line rounded-md text-ink focus:border-ink"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[12px] text-ink-muted">Overlay text</span>
            <input
              type="text"
              value={overlayText}
              onChange={(e) => setOverlayText(e.target.value)}
              className="w-full px-3 py-2 text-[13px] bg-surface border border-line rounded-md text-ink focus:border-ink"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[12px] text-ink-muted">Primary copy</span>
            <textarea
              rows={3}
              value={primaryCopy}
              onChange={(e) => setPrimaryCopy(e.target.value)}
              className="w-full px-3 py-2 text-[13px] bg-surface border border-line rounded-md text-ink focus:border-ink resize-none leading-relaxed"
            />
          </label>

          {/* Live spec check output */}
          <div
            className={`p-3.5 rounded-md border text-[13px] space-y-2 ${
              issues.length > 0
                ? 'bg-danger-soft border-danger/20'
                : 'bg-positive-soft border-positive/20'
            }`}
          >
            {issues.length > 0 ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-danger">
                    {issues.length}{' '}
                    {issues.length === 1 ? 'claim conflict' : 'claim conflicts'}{' '}
                    found
                  </span>
                  <button
                    type="button"
                    onClick={handleAutoFix}
                    className="text-[12px] font-medium text-ink underline underline-offset-4 cursor-pointer"
                  >
                    Fix to match spec
                  </button>
                </div>
                <ul className="space-y-1 text-[12px] text-danger">
                  {issues.map((issue) => (
                    <li key={issue.id}>
                      “{issue.matchedText}” — {issue.reason}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-positive font-medium inline-flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>Ready for launch · matches {spec.approvedClaimHint}</span>
              </p>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-line bg-surface-subtle/50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-[13px] font-medium text-ink-secondary hover:text-ink border border-line bg-surface rounded-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-[13px] font-medium text-white bg-ink rounded-md hover:bg-ink/90 transition-colors cursor-pointer"
          >
            {issues.length > 0 ? 'Save flagged draft to queue' : 'Add to queue'}
          </button>
        </div>
      </form>
    </div>
  );
}
