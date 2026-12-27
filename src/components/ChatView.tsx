import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  MessageSquare,
  PanelLeft,
  Plus,
} from 'lucide-react';
import type {
  AdEvaluation,
  AdItem,
  DataSourceState,
  ProductSpec,
} from '../types/breltz';
import {
  buildReplyForPrompt,
  CREATOR_RETURN_ROWS,
  FOLLOWUP_SUGGESTIONS,
  INITIAL_RECENT_THREADS,
  PREFILLED_ASSESSMENT_PROMPT,
  RIYA_COMPARE_ROWS,
  STARTER_PROMPTS,
  type ChatCardType,
  type ChatMessage,
  type ChatThread,
} from '../data/chatData';
import { BOARD_HEADLINE } from '../data/boardData';
import { formatINR } from '../lib/rules';

interface EvaluatedAd {
  ad: AdItem;
  spec?: ProductSpec;
  evaluation: AdEvaluation;
}

interface ChatViewProps {
  evaluatedAds: EvaluatedAd[];
  dataSources: DataSourceState[];
  onOpenMoves: () => void;
  onOpenReturns: () => void;
  onOpenSpecs: () => void;
  onOpenSources: () => void;
  onSelectAd: (adId: string) => void;
}

function formatTimeNow(): string {
  return new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function ChatView({
  evaluatedAds,
  dataSources,
  onOpenMoves,
  onOpenReturns,
  onOpenSpecs,
  onOpenSources,
  onSelectAd,
}: ChatViewProps) {
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_RECENT_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [input, setInput] = useState(PREFILLED_ASSESSMENT_PROMPT);
  const [isThinking, setIsThinking] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const endRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? null,
    [threads, activeThreadId],
  );

  const connectedSources = useMemo(
    () => dataSources.filter((s) => s.status === 'loaded'),
    [dataSources],
  );

  const topMoves = useMemo(() => {
    const priority = (t: AdEvaluation['actionType']) => {
      switch (t) {
        case 'fix_claim':
          return 1;
        case 'pause':
          return 2;
        case 'scale':
          return 3;
        case 'investigate':
          return 4;
        case 'data_needed':
          return 5;
        case 'wait':
          return 6;
        default:
          return 7;
      }
    };
    return [...evaluatedAds]
      .sort((a, b) => {
        const aRes = a.ad.resolution ? 1 : 0;
        const bRes = b.ad.resolution ? 1 : 0;
        if (aRes !== bRes) return aRes - bRes;
        return (
          priority(a.evaluation.actionType) - priority(b.evaluation.actionType)
        );
      })
      .slice(0, 4);
  }, [evaluatedAds]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeThread?.messages.length, isThinking]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 148)}px`;
  }, [input]);

  const handleNewChat = () => {
    setActiveThreadId(null);
    setInput(PREFILLED_ASSESSMENT_PROMPT);
    setIsThinking(false);
    window.setTimeout(() => textareaRef.current?.focus(), 0);
  };

  const submitPrompt = (rawText: string) => {
    const text = rawText.trim();
    if (!text || isThinking) return;

    const now = formatTimeNow();
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: now,
    };

    const reply = buildReplyForPrompt(text);
    let targetId = activeThreadId;

    if (!targetId) {
      targetId = `thread-${Date.now()}`;
      const newThread: ChatThread = {
        id: targetId,
        title: reply.title,
        updatedAtLabel: 'Just now',
        messages: [userMsg],
      };
      setThreads((prev) => [newThread, ...prev]);
      setActiveThreadId(targetId);
    } else {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetId
            ? {
                ...t,
                updatedAtLabel: 'Just now',
                messages: [...t.messages, userMsg],
              }
            : t,
        ),
      );
    }

    setInput('');
    setIsThinking(true);

    const threadToUpdate = targetId;
    window.setTimeout(() => {
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: reply.content,
        timestamp: formatTimeNow(),
        cardType: reply.cardType,
      };
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadToUpdate
            ? { ...t, messages: [...t.messages, assistantMsg] }
            : t,
        ),
      );
      setIsThinking(false);
    }, 620);
  };

  const renderCard = (cardType: ChatCardType) => {
    if (cardType === 'overview_board') {
      const needsCount = evaluatedAds.filter(
        (i) => i.evaluation.needsReview && !i.ad.resolution,
      ).length;

      return (
        <div className="bg-surface border border-line rounded-xl overflow-hidden mt-3.5">
          {/* Quiet card header */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-line bg-canvas/40">
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-ink">
                Breltz · Ad actions &amp; returns
              </div>
              <div className="text-[12px] text-ink-muted mt-0.5">
                Meta Ads · Shopify · Returns &amp; QC · Freshdesk · updated{' '}
                {BOARD_HEADLINE.dataDate}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenReturns}
                className="px-3 py-1.5 text-[12px] font-medium text-ink bg-surface border border-line rounded-lg hover:border-line-strong transition-colors whitespace-nowrap cursor-pointer"
              >
                Open Returns
              </button>
              <button
                type="button"
                onClick={onOpenMoves}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-white bg-ink rounded-lg hover:bg-ink/90 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Open Moves today</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 4 calm headline figures */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line border-b border-line">
            <div className="px-4 py-3.5">
              <div className="text-[11px] text-ink-muted">Web returns</div>
              <div className="font-display text-[26px] leading-tight text-ink tabular-nums mt-0.5">
                {BOARD_HEADLINE.webReturnPct}%
              </div>
              <div className="text-[11px] text-attention">Target under 12%</div>
            </div>
            <div className="px-4 py-3.5">
              <div className="text-[11px] text-ink-muted">
                Gross → Adj. ROAS
              </div>
              <div className="font-display text-[26px] leading-tight text-ink tabular-nums mt-0.5">
                {BOARD_HEADLINE.adjRoas.toFixed(2)}×
              </div>
              <div className="text-[11px] text-ink-muted tabular-nums">
                Meta says {BOARD_HEADLINE.grossRoas.toFixed(2)}×
              </div>
            </div>
            <div className="px-4 py-3.5">
              <div className="text-[11px] text-ink-muted">RTO rate (COD)</div>
              <div className="font-display text-[26px] leading-tight text-ink tabular-nums mt-0.5">
                {BOARD_HEADLINE.codRtoPct}%
              </div>
              <div className="text-[11px] text-ink-muted">Kept separate</div>
            </div>
            <div className="px-4 py-3.5">
              <div className="text-[11px] text-ink-muted">Needs approval</div>
              <div className="font-display text-[26px] leading-tight text-ink tabular-nums mt-0.5">
                {needsCount}
              </div>
              <div className="text-[11px] text-ink-muted">
                Nothing changes yet
              </div>
            </div>
          </div>

          {/* Embedded live preview rows from Moves today */}
          <div className="divide-y divide-line">
            {topMoves.map(({ ad, evaluation }) => (
              <button
                key={ad.id}
                type="button"
                onClick={() => onSelectAd(ad.id)}
                className="w-full text-left flex items-center justify-between gap-4 px-5 py-3 hover:bg-canvas/60 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={ad.imageUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded object-cover border border-line shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-ink truncate">
                      {ad.name}
                    </div>
                    <div className="text-[12px] text-ink-muted truncate">
                      {evaluation.reason}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0 text-right">
                  <span className="hidden sm:inline font-mono text-[12px] text-ink-secondary tabular-nums">
                    {formatINR(ad.dailyBudgetInr)}/day
                  </span>
                  <span
                    className={`text-[12px] font-medium whitespace-nowrap ${
                      evaluation.actionType === 'fix_claim' ||
                      evaluation.actionType === 'pause'
                        ? 'text-attention'
                        : evaluation.actionType === 'scale'
                          ? 'text-positive'
                          : 'text-ink-muted'
                    }`}
                  >
                    {ad.resolution ? 'Done' : evaluation.shortLabel}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (cardType === 'riya_compare') {
      return (
        <div className="bg-surface border border-line rounded-xl overflow-hidden mt-3.5">
          <div className="flex items-center justify-between gap-2 px-5 py-3 border-b border-line bg-canvas/40">
            <span className="text-[13px] font-semibold text-ink">
              Old reel vs 15.6&quot; re-shoot
            </span>
            <button
              type="button"
              onClick={onOpenReturns}
              className="text-[12px] font-medium text-ink underline underline-offset-4 cursor-pointer"
            >
              Open Returns
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] border-collapse min-w-[500px]">
              <thead>
                <tr className="border-b border-line text-[12px] text-ink-muted text-left">
                  <th className="py-2.5 px-5 font-medium">Version</th>
                  <th className="py-2.5 px-3 font-medium text-right">Orders</th>
                  <th className="py-2.5 px-3 font-medium text-right">Return</th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    Adj. ROAS
                  </th>
                  <th className="py-2.5 px-5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {RIYA_COMPARE_ROWS.map((row) => (
                  <tr key={row.version}>
                    <td className="py-3 px-5 font-medium text-ink">
                      {row.version}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-ink-secondary">
                      {row.orders}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono tabular-nums font-medium ${
                        row.status === 'Provisional'
                          ? 'text-positive'
                          : 'text-attention'
                      }`}
                    >
                      {row.returnRate}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-ink">
                      {row.adjRoas}
                    </td>
                    <td className="py-3 px-5 text-right text-[12px] text-ink-muted">
                      {row.status} ({row.openWindow} open)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (cardType === 'creators') {
      return (
        <div className="bg-surface border border-line rounded-xl overflow-hidden mt-3.5 divide-y divide-line">
          {CREATOR_RETURN_ROWS.map((row) => (
            <div
              key={row.creator}
              className="flex items-center justify-between gap-4 px-5 py-3 text-[13px]"
            >
              <div className="min-w-0">
                <div className="font-medium text-ink truncate">
                  {row.creator}
                </div>
                <div className="text-[12px] text-ink-muted">{row.note}</div>
              </div>
              <div className="flex items-center gap-4 font-mono tabular-nums shrink-0">
                <span
                  className={`font-medium ${
                    row.honest ? 'text-positive' : 'text-attention'
                  }`}
                >
                  {row.returnRate}
                </span>
                <span className="text-ink-secondary text-[12px]">
                  adj {row.adjRoas}
                </span>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (cardType === 'diwali_cost') {
      return (
        <div className="bg-surface border border-line rounded-xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-line mt-3.5">
          <div className="px-5 py-4">
            <div className="text-[12px] text-ink-muted">Diwali week returns</div>
            <div className="font-display text-[28px] leading-tight text-attention tabular-nums mt-0.5">
              25.4%
            </div>
          </div>
          <div className="px-5 py-4">
            <div className="text-[12px] text-ink-muted">Regular baseline</div>
            <div className="font-display text-[28px] leading-tight text-ink tabular-nums mt-0.5">
              22.1%
            </div>
          </div>
          <div className="px-5 py-4">
            <div className="text-[12px] text-ink-muted">Margin eroded (est.)</div>
            <div className="font-display text-[28px] leading-tight text-ink tabular-nums mt-0.5">
              ₹1.9L
            </div>
          </div>
        </div>
      );
    }

    if (cardType === 'myntra_check') {
      return (
        <div className="bg-surface border border-line rounded-xl p-5 mt-3.5 space-y-4">
          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-[13px]">
                <span className="font-medium text-ink">
                  Myntra (outdated 30L listing)
                </span>
                <span className="font-mono font-medium text-attention tabular-nums">
                  30.9%
                </span>
              </div>
              <div className="h-2.5 rounded-sm bg-surface-subtle overflow-hidden">
                <div
                  className="h-full bg-attention rounded-sm"
                  style={{ width: '86%' }}
                />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[13px]">
                <span className="font-medium text-ink">
                  Amazon (updated 28L · 15.6&quot;)
                </span>
                <span className="font-mono font-medium text-positive tabular-nums">
                  13.6%
                </span>
              </div>
              <div className="h-2.5 rounded-sm bg-surface-subtle overflow-hidden">
                <div
                  className="h-full bg-positive rounded-sm"
                  style={{ width: '38%' }}
                />
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSpecs}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink underline underline-offset-4 cursor-pointer"
          >
            <span>Open Specs to mark Myntra updated</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      );
    }

    return (
      <div className="bg-surface border border-line rounded-xl p-5 mt-3.5 space-y-3">
        <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
          <div className="bg-positive" style={{ width: '72.1%' }} />
          <div className="bg-[#2457A6]" style={{ width: '22.1%' }} />
          <div className="bg-attention" style={{ width: '5.8%' }} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 text-[12px] text-ink-secondary">
          <span>
            <strong className="text-ink font-mono">72.1%</strong> Kept
          </span>
          <span>
            <strong className="text-[#2457A6] font-mono">22.1%</strong> Customer
            returns
          </span>
          <span>
            <strong className="text-attention font-mono">5.8%</strong> COD RTO
            (blended)
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenReturns}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink underline underline-offset-4 cursor-pointer"
        >
          <span>Open Returns breakdown</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  };

  const composer = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitPrompt(input);
      }}
      className="bg-surface border border-line rounded-2xl p-3 shadow-[0_1px_2px_rgba(20,20,19,0.03)] focus-within:border-line-strong transition-colors"
    >
      <textarea
        ref={textareaRef}
        rows={2}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submitPrompt(input);
          }
        }}
        placeholder="Ask about Breltz ads, returns, creators, or specs…"
        aria-label="Message Breltz"
        className="w-full resize-none bg-transparent text-[14px] leading-relaxed text-ink placeholder:text-ink-muted px-2 pt-1 focus:outline-none"
      />
      <div className="flex items-center justify-between gap-3 pt-2 px-1">
        <span className="text-[12px] text-ink-muted truncate">
          {connectedSources.length} sources connected · Press Enter to run
        </span>
        <button
          type="submit"
          disabled={!input.trim() || isThinking}
          aria-label="Send message"
          className="w-8 h-8 rounded-full bg-ink text-white flex items-center justify-center shrink-0 hover:bg-ink/90 disabled:opacity-35 disabled:cursor-not-allowed transition-opacity cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </div>
    </form>
  );

  return (
    <div className="flex h-[calc(100vh-44px)] min-h-[560px] w-full overflow-hidden">
      {/* Calm inner Recent chats sidebar */}
      {sidebarOpen && (
        <aside className="hidden md:flex flex-col justify-between w-[248px] shrink-0 bg-[#f2f0ea] border-r border-line p-3">
          <div className="space-y-4 min-h-0 flex-1 flex flex-col">
            <button
              type="button"
              onClick={handleNewChat}
              className="w-full flex items-center gap-2 px-3 py-2 text-[13px] font-medium text-ink bg-surface border border-line rounded-lg hover:border-line-strong transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-ink-secondary" />
              <span>New chat</span>
            </button>

            <div className="space-y-1 overflow-y-auto flex-1">
              <div className="px-2.5 pb-1 text-[11px] font-medium text-ink-muted">
                Recent chats
              </div>
              {threads.map((thread) => {
                const active = thread.id === activeThreadId;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => setActiveThreadId(thread.id)}
                    className={`w-full text-left flex items-start gap-2 px-2.5 py-2 rounded-lg transition-colors cursor-pointer ${
                      active
                        ? 'bg-surface text-ink border border-line'
                        : 'text-ink-secondary hover:bg-surface/60 hover:text-ink border border-transparent'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 mt-0.5 shrink-0 opacity-60" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] truncate font-medium">
                        {thread.title}
                      </div>
                      <div className="text-[11px] text-ink-muted mt-0.5">
                        {thread.updatedAtLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Connected sources footer */}
          <div className="pt-3 mt-3 border-t border-line space-y-2 px-1">
            <div className="flex items-center justify-between text-[11px] text-ink-muted">
              <span className="font-medium">Connected sources</span>
              <button
                type="button"
                onClick={onOpenSources}
                className="underline underline-offset-2 hover:text-ink cursor-pointer"
              >
                Manage
              </button>
            </div>
            <div className="space-y-1.5">
              {connectedSources.slice(0, 4).map((src) => (
                <div
                  key={src.id}
                  className="flex items-center justify-between text-[12px] text-ink-secondary"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <span className="w-1.5 h-1.5 rounded-full bg-positive shrink-0" />
                    <span className="truncate">{src.name}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      )}

      {/* Main chat canvas */}
      <div className="flex-1 min-w-0 flex flex-col bg-canvas">
        {/* Quiet inner top strip */}
        <div className="h-[46px] px-4 sm:px-6 flex items-center justify-between gap-3 border-b border-line/70 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle recent chats"
              className="hidden md:flex p-1.5 text-ink-muted hover:text-ink hover:bg-surface-subtle rounded-md transition-colors cursor-pointer"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNewChat}
              className="md:hidden inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium text-ink bg-surface border border-line rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New</span>
            </button>
            <span className="text-[13px] font-medium text-ink truncate">
              {activeThread ? activeThread.title : 'Breltz'}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenSources}
            className="inline-flex items-center gap-2 text-[12px] text-ink-secondary hover:text-ink transition-colors whitespace-nowrap cursor-pointer"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-positive" />
            <span>{connectedSources.length} connected</span>
          </button>
        </div>

        {/* Thread messages OR calm prefilled start state */}
        {!activeThread ? (
          <div className="flex-1 overflow-y-auto px-5 sm:px-8 flex flex-col justify-center">
            <div className="w-full max-w-[740px] mx-auto space-y-6 py-10">
              <div className="space-y-2 text-center">
                <h1 className="font-display text-[36px] sm:text-[40px] font-normal tracking-[-0.025em] text-ink leading-[1.1]">
                  What should we check today?
                </h1>
                <p className="text-[14px] text-ink-secondary">
                  Meta Ads, Shopify orders, Returns &amp; QC, and Freshdesk are
                  already connected.
                </p>
              </div>

              {composer}

              <div className="flex flex-wrap items-center justify-center gap-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => submitPrompt(prompt)}
                    className="px-3 py-1.5 text-[12px] text-ink-secondary bg-surface border border-line rounded-lg hover:border-line-strong hover:text-ink transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-8">
              <div className="w-full max-w-[760px] mx-auto space-y-7">
                {activeThread.messages.map((msg) =>
                  msg.role === 'user' ? (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] sm:max-w-[72%] bg-surface border border-line rounded-2xl px-4 py-3 text-[14px] leading-relaxed text-ink">
                        {msg.content}
                      </div>
                    </div>
                  ) : (
                    <div key={msg.id} className="space-y-2">
                      <div className="border-l-2 border-attention pl-4 py-0.5 text-[14.5px] leading-relaxed text-ink">
                        {msg.content}
                      </div>
                      {msg.cardType && renderCard(msg.cardType)}
                    </div>
                  ),
                )}

                {isThinking && (
                  <div className="border-l-2 border-line-strong pl-4 py-1 text-[13.5px] text-ink-muted">
                    Checking Meta Ads, Shopify, Returns &amp; QC, and Freshdesk…
                  </div>
                )}

                {!isThinking &&
                  activeThread.messages[activeThread.messages.length - 1]
                    ?.role === 'assistant' && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {FOLLOWUP_SUGGESTIONS.slice(0, 3).map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => submitPrompt(prompt)}
                          className="px-3 py-1.5 text-[12px] text-ink-secondary bg-surface border border-line rounded-lg hover:border-line-strong hover:text-ink transition-colors cursor-pointer"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  )}

                <div ref={endRef} />
              </div>
            </div>

            <div className="px-5 sm:px-8 pb-5 pt-2 shrink-0 bg-canvas">
              <div className="w-full max-w-[760px] mx-auto">{composer}</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
