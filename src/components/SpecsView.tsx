import { useState } from 'react';
import { Check } from 'lucide-react';
import type { ProductSpec } from '../types/breltz';
import { formatDateShort } from '../lib/rules';

interface SpecsViewProps {
  specs: ProductSpec[];
  onUpdateSpec: (specId: string, patch: Partial<ProductSpec>) => void;
  onToggleListingResolved: (specId: string, listingId: string) => void;
}

export function SpecsView({
  specs,
  onUpdateSpec,
  onToggleListingResolved,
}: SpecsViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftLaptop, setDraftLaptop] = useState(15.6);
  const [draftCapacity, setDraftCapacity] = useState(28);
  const [draftBanned, setDraftBanned] = useState('');
  const [draftHint, setDraftHint] = useState('');

  const startEdit = (spec: ProductSpec) => {
    setEditingId(spec.id);
    setDraftLaptop(spec.maxLaptopInch);
    setDraftCapacity(spec.capacityLiters);
    setDraftBanned(spec.bannedPhrases.join(', '));
    setDraftHint(spec.approvedClaimHint);
  };

  const saveEdit = (specId: string) => {
    onUpdateSpec(specId, {
      maxLaptopInch: Math.max(0, Number(draftLaptop) || 0),
      capacityLiters: Math.max(1, Number(draftCapacity) || 1),
      bannedPhrases: draftBanned
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      approvedClaimHint: draftHint.trim(),
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-8">
      <section className="max-w-2xl space-y-2 pb-2">
        <h1 className="font-display text-[38px] font-normal tracking-[-0.025em] text-ink leading-[1.08]">
          Approved product specs
        </h1>
        <p className="text-[14px] text-ink-secondary leading-relaxed">
          Every live and draft ad is checked against these limits. Updating a
          spec immediately re-runs claim checks across the daily action queue.
        </p>
      </section>

      <div className="space-y-6">
        {specs.map((spec) => {
          const isEditing = editingId === spec.id;
          return (
            <section
              key={spec.id}
              className="bg-surface border border-line rounded-lg overflow-hidden"
            >
              <div className="p-6 flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="w-20 h-20 rounded-md overflow-hidden border border-line bg-surface-subtle shrink-0">
                  <img
                    src={spec.imageUrl}
                    alt={spec.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="text-[12px] text-ink-muted flex items-center gap-2">
                        <span className="font-mono text-ink-secondary">
                          {spec.sku}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{spec.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>Updated {formatDateShort(spec.updatedAt)}</span>
                      </div>
                      <h2 className="text-[18px] font-semibold text-ink mt-0.5">
                        {spec.name}
                      </h2>
                    </div>

                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 text-[13px] font-medium text-ink-secondary border border-line rounded-md hover:bg-surface-subtle cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEdit(spec.id)}
                          className="px-3.5 py-1.5 text-[13px] font-medium text-white bg-ink rounded-md hover:bg-ink/90 cursor-pointer"
                        >
                          Save spec
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEdit(spec)}
                        className="px-3.5 py-1.5 text-[13px] font-medium text-ink bg-surface border border-line rounded-md hover:border-line-strong transition-colors cursor-pointer"
                      >
                        Edit spec
                      </button>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <label className="block space-y-1">
                        <span className="text-[12px] text-ink-muted">
                          Max laptop fit (inches, 0 = none)
                        </span>
                        <input
                          type="number"
                          step={0.1}
                          min={0}
                          max={20}
                          value={draftLaptop}
                          onChange={(e) =>
                            setDraftLaptop(Number(e.target.value))
                          }
                          className="w-full px-3 py-2 font-mono text-[13px] tabular-nums border border-line rounded-md focus:border-ink"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[12px] text-ink-muted">
                          Capacity (liters)
                        </span>
                        <input
                          type="number"
                          step={1}
                          min={1}
                          max={80}
                          value={draftCapacity}
                          onChange={(e) =>
                            setDraftCapacity(Number(e.target.value))
                          }
                          className="w-full px-3 py-2 font-mono text-[13px] tabular-nums border border-line rounded-md focus:border-ink"
                        />
                      </label>
                      <label className="block space-y-1 sm:col-span-2">
                        <span className="text-[12px] text-ink-muted">
                          Approved claim wording
                        </span>
                        <input
                          type="text"
                          value={draftHint}
                          onChange={(e) => setDraftHint(e.target.value)}
                          className="w-full px-3 py-2 text-[13px] border border-line rounded-md focus:border-ink"
                        />
                      </label>
                      <label className="block space-y-1 sm:col-span-2">
                        <span className="text-[12px] text-ink-muted">
                          Blocked outdated phrases (comma-separated)
                        </span>
                        <input
                          type="text"
                          value={draftBanned}
                          onChange={(e) => setDraftBanned(e.target.value)}
                          className="w-full px-3 py-2 text-[13px] border border-line rounded-md focus:border-ink"
                        />
                      </label>
                    </div>
                  ) : (
                    <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4 text-[13px]">
                      <div>
                        <dt className="text-[12px] text-ink-muted">
                          Max laptop fit
                        </dt>
                        <dd className="font-mono font-medium text-ink tabular-nums mt-0.5">
                          {spec.maxLaptopInch > 0
                            ? `${spec.maxLaptopInch}"`
                            : 'None (tablet only)'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[12px] text-ink-muted">Capacity</dt>
                        <dd className="font-mono font-medium text-ink tabular-nums mt-0.5">
                          {spec.capacityLiters}L
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[12px] text-ink-muted">
                          SKU return avg
                        </dt>
                        <dd className="font-mono font-medium text-ink tabular-nums mt-0.5">
                          {spec.skuAvgReturnPct.toFixed(1)}%
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[12px] text-ink-muted">
                          Grade A unused
                        </dt>
                        <dd className="font-mono font-medium text-ink tabular-nums mt-0.5">
                          {spec.gradeAUnusedPct}%
                        </dd>
                      </div>
                    </dl>
                  )}

                  {!isEditing && (
                    <div className="space-y-1 text-[13px] text-ink-secondary pt-1">
                      <div>
                        <span className="text-ink-muted">Approved copy:</span>{' '}
                        {spec.approvedClaimHint} · {spec.dimensionsCm}
                      </div>
                      <div>
                        <span className="text-ink-muted">Blocked claims:</span>{' '}
                        {spec.bannedPhrases.join(', ') || 'None'}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Manual channel listing checks (Myntra/Amazon reminders, no fake attribution) */}
              {spec.externalListings.length > 0 && (
                <div className="border-t border-line bg-surface-subtle/40 px-6 py-4">
                  <div className="text-[12px] font-medium text-ink-muted mb-2.5">
                    Channel listing accuracy (manual update — no ad attribution)
                  </div>
                  <ul className="divide-y divide-line">
                    {spec.externalListings.map((lst) => (
                      <li
                        key={lst.id}
                        className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px]"
                      >
                        <div className="min-w-0">
                          <span className="font-medium text-ink">
                            {lst.channel}
                          </span>
                          <span className="mx-2 text-line-strong">·</span>
                          <span
                            className={
                              lst.resolved ? 'text-ink-secondary' : 'text-danger'
                            }
                          >
                            {lst.resolved
                              ? lst.expectedClaim
                              : `Shows ${lst.listedClaim}`}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleListingResolved(spec.id, lst.id)}
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {lst.resolved ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-positive" />
                              <span className="text-positive">Updated</span>
                            </>
                          ) : (
                            <span>Mark fixed</span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
