import { useEffect, useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Database,
  FlaskConical,
  History,
  Layers,
  Menu,
  MessageSquare,
  MessageSquareText,
  Plus,
  RotateCcw,
  Ruler,
  X,
} from 'lucide-react';
import { INITIAL_STATE } from './data/seed';
import type { WeeklyCheckRow } from './data/boardData';
import { evaluateAd, formatINR } from './lib/rules';
import type {
  AdItem,
  AppState,
  DataSourceState,
  DecisionThresholds,
  OnboardingChecklist,
  OperatorRole,
  ProductSpec,
  TicketThemeId,
  ViewKey,
} from './types/breltz';
import { LoadCheckView } from './components/LoadCheckView';
import { TagCreativesView } from './components/TagCreativesView';
import { DiagnosisView } from './components/DiagnosisView';
import { ActionQueueView } from './components/ActionQueueView';
import { MondayBoardView } from './components/MondayBoardView';
import { ChatView } from './components/ChatView';
import { AdEvidenceDrawer } from './components/AdEvidenceDrawer';
import { PreLaunchCheckModal } from './components/PreLaunchCheckModal';
import { ThresholdsDrawer } from './components/ThresholdsDrawer';
import { SpecsView } from './components/SpecsView';
import { ReturnReasonsView } from './components/ReturnReasonsView';
import { ChangeLogView } from './components/ChangeLogView';
import { ClaimTestView } from './components/ClaimTestView';

const STORAGE_KEY = 'breltz_sandbox_v2';

const TOP_TABS: { key: ViewKey; label: string; icon: typeof Layers }[] = [
  { key: 'chat', label: 'Chat', icon: MessageSquare },
  { key: 'actions', label: 'Moves today', icon: ClipboardCheck },
  { key: 'weekly', label: 'Returns', icon: Layers },
  { key: 'specs', label: 'Specs', icon: Ruler },
  { key: 'test', label: 'Tests & fixes', icon: FlaskConical },
];

const RAIL_SUPPORT: { key: ViewKey; label: string; icon: typeof Ruler }[] = [
  { key: 'reasons', label: 'Return reasons', icon: MessageSquareText },
  { key: 'history', label: 'Change log', icon: History },
  { key: 'load', label: 'Sources', icon: Database },
];

const ALL_NAV_ITEMS = [...TOP_TABS, ...RAIL_SUPPORT];

const OPERATORS: { role: OperatorRole; subtitle: string }[] = [
  { role: 'Sneha', subtitle: 'Marketing' },
  { role: 'Aditya', subtitle: 'Margin review' },
  { role: 'Product', subtitle: 'Specs owner' },
  { role: 'Farhan', subtitle: 'Returns & QC' },
];

function loadInitialState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.ads) || !Array.isArray(parsed.specs)) {
      return INITIAL_STATE;
    }
    return {
      ...INITIAL_STATE,
      ...parsed,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [activeView, setActiveView] = useState<ViewKey>('chat');
  const [selectedAdId, setSelectedAdId] = useState<string | null>(null);
  const [preLaunchOpen, setPreLaunchOpen] = useState(false);
  const [thresholdsOpen, setThresholdsOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota failures
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const evaluatedAds = useMemo(() => {
    return state.ads.map((ad) => {
      const spec = state.specs.find((s) => s.id === ad.productId);
      const evaluation = evaluateAd(ad, spec, state.thresholds);
      return { ad, spec, evaluation };
    });
  }, [state.ads, state.specs, state.thresholds]);

  const needsActionCount = useMemo(
    () =>
      evaluatedAds.filter((i) => i.evaluation.needsReview && !i.ad.resolution)
        .length,
    [evaluatedAds],
  );

  const openListingsCount = useMemo(
    () =>
      state.specs.reduce(
        (acc, s) => acc + s.externalListings.filter((l) => !l.resolved).length,
        0,
      ),
    [state.specs],
  );

  const selectedEntry = useMemo(
    () => evaluatedAds.find((i) => i.ad.id === selectedAdId) ?? null,
    [evaluatedAds, selectedAdId],
  );

  const selectedRelatedTickets = useMemo(() => {
    if (!selectedEntry) return [];
    const exact = state.tickets.filter(
      (t) => t.adId === selectedEntry.ad.adId,
    );
    if (exact.length > 0) return exact;
    return state.tickets.filter(
      (t) => t.productId === selectedEntry.ad.productId,
    );
  }, [selectedEntry, state.tickets]);

  const handleApproveAction = (params: {
    adId: string;
    actionLabel: string;
    primaryCopy: string;
    overlayText: string;
    dailyBudgetInr: number;
    status: AdItem['status'];
    note: string;
  }) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.ads.find((a) => a.id === params.adId);
      if (!target) return prev;

      const snapshot = {
        status: target.status,
        primaryCopy: target.primaryCopy,
        overlayText: target.overlayText,
        dailyBudgetInr: target.dailyBudgetInr,
        resolution: target.resolution,
      };

      const beforeParts = [`${target.status}`, `${formatINR(target.dailyBudgetInr)}/day`];
      if (target.overlayText !== params.overlayText) {
        beforeParts.push(`"${target.overlayText}"`);
      }
      const afterParts = [`${params.status}`, `${formatINR(params.dailyBudgetInr)}/day`];
      if (target.overlayText !== params.overlayText) {
        afterParts.push(`"${params.overlayText}"`);
      }

      const nextAds = prev.ads.map((a) =>
        a.id === params.adId
          ? {
              ...a,
              primaryCopy: params.primaryCopy,
              overlayText: params.overlayText,
              dailyBudgetInr: params.dailyBudgetInr,
              status: params.status,
              resolution: {
                state: 'approved' as const,
                actionLabel: params.actionLabel,
                note: params.note || undefined,
                by: prev.activeOperator,
                at: now,
              },
            }
          : a,
      );

      return {
        ...prev,
        ads: nextAds,
        changeLog: [
          {
            id: `log-${Date.now()}`,
            timestamp: now,
            actor: prev.activeOperator,
            entityType: 'ad',
            entityId: target.id,
            entityName: target.name,
            actionSummary: params.actionLabel,
            detail: params.note || 'Approved from daily action queue.',
            beforeSummary: beforeParts.join(' · '),
            afterSummary: afterParts.join(' · '),
            reverted: false,
            revertSnapshot: snapshot,
          },
          ...prev.changeLog,
        ],
      };
    });
    setSelectedAdId(null);
    setToast(`Approved and logged: ${params.actionLabel}`);
  };

  const handleDeferAction = (adId: string, note: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.ads.find((a) => a.id === adId);
      if (!target) return prev;
      return {
        ...prev,
        ads: prev.ads.map((a) =>
          a.id === adId
            ? {
                ...a,
                resolution: {
                  state: 'deferred',
                  actionLabel: 'Rejected',
                  note: note || undefined,
                  by: prev.activeOperator,
                  at: now,
                },
              }
            : a,
        ),
        changeLog: [
          {
            id: `log-${Date.now()}`,
            timestamp: now,
            actor: prev.activeOperator,
            entityType: 'ad',
            entityId: target.id,
            entityName: target.name,
            actionSummary: 'Rejected proposal',
            detail: note || 'Nothing changed on Meta. Rejection recorded.',
            beforeSummary: `${target.status} · ${formatINR(target.dailyBudgetInr)}/day`,
            afterSummary: 'Unchanged on Meta',
            reverted: false,
            revertSnapshot: {
              status: target.status,
              primaryCopy: target.primaryCopy,
              overlayText: target.overlayText,
              dailyBudgetInr: target.dailyBudgetInr,
              resolution: target.resolution,
            },
          },
          ...prev.changeLog,
        ],
      };
    });
    setSelectedAdId(null);
    setToast('Rejected. Nothing changed on Meta; logged.');
  };

  const handleReopenAction = (adId: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.ads.find((a) => a.id === adId);
      return {
        ...prev,
        ads: prev.ads.map((a) =>
          a.id === adId ? { ...a, resolution: undefined } : a,
        ),
        changeLog: target
          ? [
              {
                id: `log-${Date.now()}`,
                timestamp: now,
                actor: prev.activeOperator,
                entityType: 'ad',
                entityId: target.id,
                entityName: target.name,
                actionSummary: 'Opened undo proposal',
                detail: 'Returned to review queue — requires approval before Meta changes.',
                beforeSummary: target.resolution?.actionLabel ?? 'Resolved',
                afterSummary: 'Pending approval',
                reverted: false,
              },
              ...prev.changeLog,
            ]
          : prev.changeLog,
      };
    });
    setToast('Undo proposal opened for approval.');
  };

  const handleCreatePausedLaunch = (row: WeeklyCheckRow) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      changeLog: [
        {
          id: `log-${Date.now()}`,
          timestamp: now,
          actor: prev.activeOperator,
          entityType: 'ad',
          entityId: row.id,
          entityName: row.adName,
          actionSummary: 'Created paused launch proposal',
          detail: 'Passed creative check. Queued paused by default — nothing goes live until Sneha approves.',
          beforeSummary: 'Checked draft (OK)',
          afterSummary: 'Paused launch proposal',
          reverted: false,
        },
        ...prev.changeLog,
      ],
    }));
    setToast(`Paused launch proposal created for ${row.adName}.`);
  };

  const handleToggleVisualFlag = (adId: string, flagId: string) => {
    setState((prev) => ({
      ...prev,
      ads: prev.ads.map((a) =>
        a.id === adId
          ? {
              ...a,
              visualFlags: a.visualFlags.map((f) =>
                f.id === flagId ? { ...f, reviewed: !f.reviewed } : f,
              ),
            }
          : a,
      ),
    }));
  };

  const handleAttachMissingData = (adId: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      ads: prev.ads.map((a) =>
        a.id === adId
          ? {
              ...a,
              missingDataReason: undefined,
              matchedOrders: 64,
              unmatchedOrders: 20,
              maturedOrders: 56,
              maturedReturnedItems: 11,
              maturedKeptItems: 45,
              maturedKeptSalesInr: 198000,
              maturedSpendInr: 52000,
              openWindowOrders: 8,
              exchangesCount: 2,
              contributionMarginPct: 16.2,
              matchMethodBreakdown:
                '44 via code CREATOR15 · 20 via UTM · 20 unmatched',
            }
          : a,
      ),
      changeLog: [
        {
          id: `log-${Date.now()}`,
          timestamp: now,
          actor: 'Farhan',
          entityType: 'ad',
          entityId: adId,
          entityName: 'Commuter — Creator Bundle',
          actionSummary: 'Uploaded CREATOR15 returns & QC sheet',
          detail: 'Matched 64 of 84 orders; ad re-entered the rule queue.',
          beforeSummary: '0 matched · returns missing',
          afterSummary: '64 matched · 56 matured orders',
          reverted: false,
        },
        ...prev.changeLog,
      ],
    }));
    setToast('QC sheet attached. Decision rules recalculated.');
  };

  const handleAddDraftAd = (params: {
    name: string;
    productId: string;
    channel: 'Meta' | 'Instagram Reels';
    primaryCopy: string;
    overlayText: string;
    dailyBudgetInr: number;
  }) => {
    const spec = state.specs.find((s) => s.id === params.productId);
    const id = `ad-draft-${Date.now()}`;
    const newAd: AdItem = {
      id,
      name: params.name,
      adId: `DRAFT-${String(Math.floor(1000 + Math.random() * 8999))}`,
      channel: params.channel,
      productId: params.productId,
      status: 'Draft',
      launchedDate: new Date().toISOString().slice(0, 10),
      dataDate: new Date().toISOString().slice(0, 10),
      primaryCopy: params.primaryCopy,
      overlayText: params.overlayText,
      dailyBudgetInr: params.dailyBudgetInr,
      spendAttributedInr: 0,
      metaReportedRoas: 0,
      totalOrders: 0,
      matchedOrders: 0,
      unmatchedOrders: 0,
      maturedOrders: 0,
      maturedReturnedItems: 0,
      maturedKeptItems: 0,
      maturedKeptSalesInr: 0,
      maturedSpendInr: 0,
      openWindowOrders: 0,
      exchangesCount: 0,
      rtoExcludedCount: 0,
      conversionRatePct: 0,
      contributionMarginPct: 0,
      avgOrderValueInr: 4400,
      matchMethodBreakdown: 'Pre-launch draft (no orders yet)',
      imageUrl: spec?.imageUrl ?? state.specs[0].imageUrl,
      creativeFormat:
        params.channel === 'Instagram Reels'
          ? '9:16 vertical reel'
          : 'Single image static',
      visualFlags: [],
    };
    setState((prev) => ({
      ...prev,
      ads: [newAd, ...prev.ads],
    }));
    setActiveView('actions');
    setSelectedAdId(id);
    setToast('Draft added and checked against product specs.');
  };

  const handleUpdateSpec = (specId: string, patch: Partial<ProductSpec>) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.specs.find((s) => s.id === specId);
      if (!target) return prev;
      return {
        ...prev,
        specs: prev.specs.map((s) =>
          s.id === specId
            ? {
                ...s,
                ...patch,
                updatedBy: prev.activeOperator,
                updatedAt: now,
              }
            : s,
        ),
        changeLog: [
          {
            id: `log-${Date.now()}`,
            timestamp: now,
            actor: prev.activeOperator,
            entityType: 'spec',
            entityId: specId,
            entityName: target.name,
            actionSummary: 'Updated canonical product spec',
            detail: 'All live and draft ads were re-checked against the new limits.',
            beforeSummary: `${target.maxLaptopInch}" · ${target.capacityLiters}L`,
            afterSummary: `${patch.maxLaptopInch ?? target.maxLaptopInch}" · ${
              patch.capacityLiters ?? target.capacityLiters
            }L`,
            reverted: false,
          },
          ...prev.changeLog,
        ],
      };
    });
    setToast('Product spec saved. Ad claims re-checked.');
  };

  const handleToggleListingResolved = (specId: string, listingId: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const spec = prev.specs.find((s) => s.id === specId);
      const lst = spec?.externalListings.find((l) => l.id === listingId);
      if (!spec || !lst) return prev;
      const nextResolved = !lst.resolved;
      return {
        ...prev,
        specs: prev.specs.map((s) =>
          s.id === specId
            ? {
                ...s,
                externalListings: s.externalListings.map((l) =>
                  l.id === listingId
                    ? {
                        ...l,
                        resolved: nextResolved,
                        resolvedBy: nextResolved
                          ? prev.activeOperator
                          : undefined,
                        resolvedAt: nextResolved ? now : undefined,
                      }
                    : l,
                ),
              }
            : s,
        ),
        changeLog: [
          {
            id: `log-${Date.now()}`,
            timestamp: now,
            actor: prev.activeOperator,
            entityType: 'listing',
            entityId: listingId,
            entityName: `${spec.name} · ${lst.channel}`,
            actionSummary: nextResolved
              ? `Marked ${lst.channel} updated`
              : `Reopened ${lst.channel} mismatch`,
            detail: nextResolved
              ? `Aligned with ${lst.expectedClaim}.`
              : `Still shows ${lst.listedClaim}.`,
            beforeSummary: lst.resolved ? lst.expectedClaim : lst.listedClaim,
            afterSummary: nextResolved ? lst.expectedClaim : lst.listedClaim,
            reverted: false,
          },
          ...prev.changeLog,
        ],
      };
    });
  };

  const handleReclassifyTicket = (ticketId: string, themeId: TicketThemeId) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId ? { ...t, themeId } : t,
      ),
    }));
  };

  const handleRevertEntry = (entryId: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const entry = prev.changeLog.find((e) => e.id === entryId);
      if (!entry || !entry.revertSnapshot || entry.reverted) return prev;
      const snap = entry.revertSnapshot;

      const nextAds =
        entry.entityType === 'ad'
          ? prev.ads.map((a) =>
              a.id === entry.entityId
                ? {
                    ...a,
                    status: snap.status,
                    primaryCopy: snap.primaryCopy,
                    overlayText: snap.overlayText,
                    dailyBudgetInr: snap.dailyBudgetInr,
                    resolution: snap.resolution,
                  }
                : a,
            )
          : prev.ads;

      return {
        ...prev,
        ads: nextAds,
        changeLog: [
          {
            id: `log-${Date.now()}`,
            timestamp: now,
            actor: prev.activeOperator,
            entityType: entry.entityType,
            entityId: entry.entityId,
            entityName: entry.entityName,
            actionSummary: `Restored earlier setting (${entry.actionSummary})`,
            detail: 'Reverted directly from change log.',
            beforeSummary: entry.afterSummary,
            afterSummary: entry.beforeSummary,
            reverted: false,
          },
          ...prev.changeLog.map((e) =>
            e.id === entryId ? { ...e, reverted: true } : e,
          ),
        ],
      };
    });
    setToast('Restored earlier setting.');
  };

  const handleThresholdsChange = (next: DecisionThresholds) => {
    setState((prev) => ({ ...prev, thresholds: next }));
  };

  const handleJumpToAdByCode = (adCode: string) => {
    const found = state.ads.find((a) => a.adId === adCode);
    if (!found) return;
    setActiveView('actions');
    setSelectedAdId(found.id);
  };

  const handleResetDemo = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
    setSelectedAdId(null);
    setToast('Sample workspace reset.');
  };

  const handleSyncSource = (sourceId: DataSourceState['id']) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      dataSources: prev.dataSources.map((src) =>
        src.id === sourceId
          ? { ...src, status: 'loaded', lastSyncedAt: now }
          : src,
      ),
    }));
    setToast('Sample source refreshed.');
  };

  const handleChangeMetaWindow = (historyWindow: 'jan' | '60d' | '30d') => {
    const rows =
      historyWindow === 'jan' ? 48 : historyWindow === '60d' ? 18 : 9;
    setState((prev) => ({
      ...prev,
      dataSources: prev.dataSources.map((src) =>
        src.id === 'meta'
          ? {
              ...src,
              historyWindow,
              rowsLoaded: rows,
              status: 'loaded',
              lastSyncedAt: new Date().toISOString(),
            }
          : src,
      ),
    }));
    setToast(
      historyWindow === 'jan'
        ? 'Loaded Meta history from January (before/after March ready).'
        : `Updated Meta proxy window to ${historyWindow === '60d' ? 'last 60 days' : 'last 30 days'}.`,
    );
  };

  const handleUploadShopifyCsv = () => {
    setState((prev) => ({
      ...prev,
      dataSources: prev.dataSources.map((src) =>
        src.id === 'shopify'
          ? {
              ...src,
              csvUploaded: true,
              rowsLoaded: 1363,
              status: 'loaded',
              lastSyncedAt: new Date().toISOString(),
            }
          : src,
      ),
    }));
    setToast('Sample Jan–Oct Shopify CSV merged.');
  };

  const handleUpdateOnboarding = (patch: Partial<OnboardingChecklist>) => {
    setState((prev) => ({
      ...prev,
      onboarding: { ...prev.onboarding, ...patch },
    }));
  };

  const handleChangeAnalysisPrompt = (text: string) => {
    setState((prev) => ({
      ...prev,
      analysisPrompt: text,
      promptApproved: false,
    }));
  };

  const handleApprovePrompt = () => {
    setState((prev) => ({ ...prev, promptApproved: true }));
    setToast('Analysis prompt approved. Ready to press Analyse.');
  };

  const handleRunAnalyse = () => {
    const now = new Date().toISOString();
    let newlyTagged = 0;
    setState((prev) => {
      const nextAds = prev.ads.map((ad) => {
        if (ad.creativeTags?.tagged) return ad;
        newlyTagged += 1;
        return {
          ...ad,
          creativeTags: {
            sizeClaim:
              ad.creativeTags?.sizeClaim ??
              (/16/.test(ad.overlayText + ad.primaryCopy)
                ? '16" claim'
                : /30l/i.test(ad.overlayText + ad.primaryCopy)
                  ? '30L legacy'
                  : /15\.6/.test(ad.overlayText + ad.primaryCopy)
                    ? '15.6" accurate'
                    : 'No size claim'),
            laptopShown: ad.creativeTags?.laptopShown ?? 'No laptop',
            creatorScale: ad.creativeTags?.creatorScale ?? 'Studio flatlay',
            colourGrading: ad.creativeTags?.colourGrading ?? 'True colour',
            productVersion: ad.creativeTags?.productVersion ?? 'Current 28L v2',
            tagged: true,
            taggedAt: now,
          },
        };
      });
      return {
        ...prev,
        ads: nextAds,
        creditsUsed: prev.creditsUsed + newlyTagged * 2,
      };
    });
    setToast(`Tagged ${newlyTagged} remaining ads (${newlyTagged * 2} sandbox credits).`);
  };

  const activeNavEntry = ALL_NAV_ITEMS.find((n) => n.key === activeView);
  const activeViewLabel = activeNavEntry?.label ?? 'Moves today';

  const mobileDrawerContent = (
    <div className="flex flex-col h-full justify-between bg-shell text-white">
      <div className="space-y-6 p-4">
        <div className="flex items-center justify-between">
          <span className="font-display text-[20px] tracking-[-0.02em]">
            Breltz
          </span>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileNavOpen(false)}
            className="p-1.5 text-shell-ink hover:text-white rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="space-y-5" aria-label="Mobile navigation">
          <div className="space-y-1">
            {TOP_TABS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveView(item.key);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-shell-hover text-white font-medium'
                      : 'text-shell-ink hover:text-white hover:bg-shell-hover/60'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {item.key === 'actions' && needsActionCount > 0 && (
                    <span className="font-mono text-[11px] tabular-nums">
                      {needsActionCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-1 pt-4 border-t border-white/10">
            {RAIL_SUPPORT.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveView(item.key);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-shell-hover text-white font-medium'
                      : 'text-shell-ink hover:text-white hover:bg-shell-hover/60'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {item.key === 'specs' && openListingsCount > 0 && (
                    <span className="font-mono text-[11px] text-[#f2a294] tabular-nums">
                      {openListingsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      <div className="p-4 border-t border-white/10 space-y-3">
        <select
          aria-label="Acting operator"
          value={state.activeOperator}
          onChange={(e) =>
            setState((prev) => ({
              ...prev,
              activeOperator: e.target.value as OperatorRole,
            }))
          }
          className="w-full px-2.5 py-1.5 text-[12px] bg-shell-hover border border-white/10 rounded-md text-white cursor-pointer"
        >
          {OPERATORS.map((op) => (
            <option key={op.role} value={op.role} className="text-ink bg-white">
              {op.role} · {op.subtitle}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleResetDemo}
          className="text-[12px] text-shell-ink hover:text-white underline underline-offset-4 cursor-pointer"
        >
          Reset sandbox data
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-shell text-ink">
      {/* Thin dark icon rail (desktop) */}
      <aside className="hidden lg:flex flex-col items-center justify-between w-[54px] shrink-0 bg-shell py-3 sticky top-0 h-screen">
        <div className="flex flex-col items-center gap-5">
          <button
            type="button"
            title="Breltz — Chat"
            onClick={() => setActiveView('chat')}
            className="w-8 h-8 rounded-lg bg-white text-shell font-display text-[17px] leading-none flex items-center justify-center cursor-pointer"
          >
            B
          </button>

          <nav className="flex flex-col items-center gap-1" aria-label="Primary sections">
            {TOP_TABS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  onClick={() => setActiveView(item.key)}
                  className={`relative w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-shell-hover text-white'
                      : 'text-shell-ink hover:text-white hover:bg-shell-hover/60'
                  }`}
                >
                  <Icon className="w-[17px] h-[17px]" strokeWidth={1.75} />
                </button>
              );
            })}

            <div className="w-5 h-px bg-white/10 my-2" />

            {RAIL_SUPPORT.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  onClick={() => setActiveView(item.key)}
                  className={`relative w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-shell-hover text-white'
                      : 'text-shell-ink hover:text-white hover:bg-shell-hover/60'
                  }`}
                >
                  <Icon className="w-[17px] h-[17px]" strokeWidth={1.75} />
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            title="Reset sandbox data"
            aria-label="Reset sandbox data"
            onClick={handleResetDemo}
            className="w-9 h-9 rounded-lg text-shell-ink hover:text-white hover:bg-shell-hover/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-[15px] h-[15px]" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            title={`Acting as ${state.activeOperator}`}
            onClick={() => {
              const idx = OPERATORS.findIndex((o) => o.role === state.activeOperator);
              const next = OPERATORS[(idx + 1) % OPERATORS.length];
              setState((prev) => ({ ...prev, activeOperator: next.role }));
              setToast(`Acting as ${next.role} (${next.subtitle})`);
            }}
            className="w-8 h-8 rounded-full bg-shell-hover text-white text-[11px] font-semibold flex items-center justify-center border border-white/10 cursor-pointer"
          >
            {state.activeOperator.slice(0, 2).toUpperCase()}
          </button>
        </div>
      </aside>

      {/* Mobile navigation drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-[256px] max-w-[82vw] h-full">
            {mobileDrawerContent}
          </aside>
        </div>
      )}

      {/* Main workspace column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Browser-style dark tab strip */}
        <header className="h-[44px] bg-shell flex items-end justify-between gap-4 px-3 lg:px-2 lg:pr-4 shrink-0 overflow-x-auto">
          <div className="flex items-end gap-1 min-w-0 h-full pt-1.5">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden mb-1 p-1.5 text-shell-ink hover:text-white rounded-md cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            {TOP_TABS.map((tab) => {
              const active = activeView === tab.key;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveView(tab.key)}
                  className={`inline-flex items-center gap-2 px-3.5 h-full text-[13px] transition-colors whitespace-nowrap shrink-0 cursor-pointer rounded-t-[10px] ${
                    active
                      ? 'bg-canvas text-ink font-medium'
                      : 'text-shell-ink hover:text-white hover:bg-shell-hover/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 opacity-75" strokeWidth={1.75} />
                  <span>{tab.label}</span>
                  {tab.key === 'actions' && needsActionCount > 0 && !active && (
                    <span className="font-mono text-[11px] opacity-70 tabular-nums">
                      {needsActionCount}
                    </span>
                  )}
                </button>
              );
            })}

            {!TOP_TABS.some((t) => t.key === activeView) && (
              <div className="inline-flex items-center gap-2 px-3.5 h-full text-[13px] bg-canvas text-ink font-medium rounded-t-[10px] whitespace-nowrap shrink-0">
                <span>{activeViewLabel}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setPreLaunchOpen(true)}
            className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 text-[12px] font-medium text-white bg-shell-hover border border-white/15 rounded-md hover:bg-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Check draft</span>
          </button>
        </header>

        {/* Rounded warm alabaster canvas sheet */}
        <div
          className={`flex-1 bg-canvas lg:rounded-tl-[16px] ${
            activeView === 'chat' ? 'overflow-hidden' : 'overflow-x-clip'
          }`}
        >
          {activeView === 'chat' ? (
            <ChatView
              evaluatedAds={evaluatedAds}
              dataSources={state.dataSources}
              onOpenMoves={() => setActiveView('actions')}
              onOpenReturns={() => setActiveView('weekly')}
              onOpenSpecs={() => setActiveView('specs')}
              onOpenSources={() => setActiveView('load')}
              onSelectAd={setSelectedAdId}
            />
          ) : (
            <main className="w-full max-w-[1140px] mx-auto px-5 sm:px-10 py-8 sm:py-10">
          {activeView === 'load' && (
            <LoadCheckView
              dataSources={state.dataSources}
              onboarding={state.onboarding}
              ads={state.ads}
              ticketsCount={state.tickets.length}
              onSyncSource={handleSyncSource}
              onChangeMetaWindow={handleChangeMetaWindow}
              onUploadShopifyCsv={handleUploadShopifyCsv}
              onUpdateOnboarding={handleUpdateOnboarding}
              onGoToSpecs={() => setActiveView('specs')}
              onNextStage={() => setActiveView('tag')}
            />
          )}

          {activeView === 'tag' && (
            <TagCreativesView
              ads={state.ads}
              analysisPrompt={state.analysisPrompt}
              promptApproved={state.promptApproved}
              creditsUsed={state.creditsUsed}
              onChangePrompt={handleChangeAnalysisPrompt}
              onApprovePrompt={handleApprovePrompt}
              onRunAnalyse={handleRunAnalyse}
              onSelectAd={setSelectedAdId}
              onNextStage={() => setActiveView('diagnosis')}
            />
          )}

          {activeView === 'diagnosis' && (
            <DiagnosisView
              ads={state.ads}
              tickets={state.tickets}
              onGoToReasons={() => setActiveView('reasons')}
              onNextStage={() => setActiveView('actions')}
            />
          )}

          {activeView === 'actions' && (
            <ActionQueueView
              items={evaluatedAds}
              specs={state.specs}
              activeOperator={state.activeOperator}
              onSelectAd={setSelectedAdId}
              onOpenThresholds={() => setThresholdsOpen(true)}
              onGoToSpecs={() => setActiveView('specs')}
              onCreatePausedLaunch={handleCreatePausedLaunch}
            />
          )}

          {activeView === 'weekly' && (
            <MondayBoardView
              onGoToMoves={() => setActiveView('actions')}
              onGoToReasons={() => setActiveView('reasons')}
            />
          )}

          {activeView === 'specs' && (
            <SpecsView
              specs={state.specs}
              onUpdateSpec={handleUpdateSpec}
              onToggleListingResolved={handleToggleListingResolved}
            />
          )}

          {activeView === 'reasons' && (
            <ReturnReasonsView
              tickets={state.tickets}
              specs={state.specs}
              onReclassifyTicket={handleReclassifyTicket}
              onJumpToAd={handleJumpToAdByCode}
            />
          )}

          {activeView === 'history' && (
            <ChangeLogView
              entries={state.changeLog}
              onRevertEntry={handleRevertEntry}
            />
          )}

          {activeView === 'test' && (
            <ClaimTestView
              arms={state.experimentArms}
              fixes={state.fixMeasurements}
              status={state.experimentStatus}
              thresholds={state.thresholds}
              onChangeStatus={(next) =>
                setState((prev) => ({ ...prev, experimentStatus: next }))
              }
            />
          )}
            </main>
          )}
        </div>
      </div>

      {/* Overlays */}
      <AdEvidenceDrawer
        ad={selectedEntry?.ad ?? null}
        spec={selectedEntry?.spec}
        evaluation={selectedEntry?.evaluation ?? null}
        thresholds={state.thresholds}
        relatedTickets={selectedRelatedTickets}
        activeOperator={state.activeOperator}
        onClose={() => setSelectedAdId(null)}
        onApproveAction={handleApproveAction}
        onDeferAction={handleDeferAction}
        onReopenAction={handleReopenAction}
        onToggleVisualFlag={handleToggleVisualFlag}
        onAttachMissingData={handleAttachMissingData}
      />

      <PreLaunchCheckModal
        open={preLaunchOpen}
        specs={state.specs}
        onClose={() => setPreLaunchOpen(false)}
        onAddDraftAd={handleAddDraftAd}
      />

      <ThresholdsDrawer
        open={thresholdsOpen}
        thresholds={state.thresholds}
        onChange={handleThresholdsChange}
        onClose={() => setThresholdsOpen(false)}
      />

      {/* Quiet confirmation toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-ink text-white text-[13px] rounded-md shadow-md animate-modal"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
