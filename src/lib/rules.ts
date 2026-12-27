import type {
  AdEvaluation,
  AdItem,
  AdMetrics,
  ClaimIssue,
  DecisionThresholds,
  ProductSpec,
} from '../types/breltz';

export const DEFAULT_THRESHOLDS: DecisionThresholds = {
  minMaturedPct: 80,
  minMaturedOrders: 50,
  highReturnDeltaPts: 10,
  pauseKeptRoas: 1.8,
  scaleKeptRoas: 3.0,
  budgetStepPct: 20,
  lowMatchWarningPct: 55,
};

export function formatINR(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const sign = amount < 0 ? '-' : '';
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(2).replace(/\.00$/, '')}L`;
  }
  return `${sign}₹${abs.toLocaleString('en-IN')}`;
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function scanTextForClaims(
  text: string,
  field: 'primaryCopy' | 'overlayText',
  spec: ProductSpec,
): ClaimIssue[] {
  if (!text.trim()) return [];
  const issues: ClaimIssue[] = [];
  const seenSpans = new Set<string>();

  const pushIssue = (
    matchedText: string,
    reason: string,
    suggestedReplacement: string,
    severity: 'conflict' | 'review' = 'conflict',
  ) => {
    const key = `${field}:${matchedText.toLowerCase()}`;
    if (seenSpans.has(key)) return;
    seenSpans.add(key);
    issues.push({
      id: `${field}-${issues.length + 1}`,
      field,
      matchedText,
      reason,
      suggestedReplacement,
      severity,
    });
  };

  // 1. Laptop inch claims: e.g. 16-inch, 16 inch, 16", 17"
  const inchRegex = /\b(\d{1,2}(?:\.\d)?)\s*(?:-?\s*inch(?:es)?|"|”|″)\b/gi;
  for (const match of text.matchAll(inchRegex)) {
    const raw = match[0];
    const value = parseFloat(match[1]);
    if (Number.isNaN(value) || value < 11 || value > 20) continue;

    if (spec.maxLaptopInch === 0) {
      pushIssue(
        raw,
        `Claims ${value}-inch fit, but ${spec.name} does not have a laptop compartment.`,
        spec.approvedClaimHint,
      );
    } else if (value > spec.maxLaptopInch) {
      pushIssue(
        raw,
        `Claims ${value}-inch laptop fit, but approved spec is max ${spec.maxLaptopInch}-inch.`,
        `up to ${spec.maxLaptopInch}-inch`,
      );
    }
  }

  // 2. Liter capacity claims: e.g. 30L, 32 L, 30-liter
  const literRegex = /\b(\d{1,2})\s*(?:-\s*)?(?:l|L|litre|liter|litres|liters)\b/g;
  for (const match of text.matchAll(literRegex)) {
    const raw = match[0];
    const value = parseInt(match[1], 10);
    if (Number.isNaN(value) || value < 3 || value > 90) continue;
    // Ignore unrelated small numbers attached to lowercase 'l' words
    if (/^[0-9]+l$/.test(raw.toLowerCase()) && value > 60) continue;

    if (value > spec.capacityLiters) {
      pushIssue(
        raw,
        `Claims ${value}L capacity, but the current ${spec.name} is ${spec.capacityLiters}L.`,
        `${spec.capacityLiters}L`,
      );
    }
  }

  // 3. Explicit banned phrases maintained by Product team
  const lowerText = text.toLowerCase();
  for (const phrase of spec.bannedPhrases) {
    const trimmed = phrase.trim();
    if (!trimmed) continue;
    const idx = lowerText.indexOf(trimmed.toLowerCase());
    if (idx !== -1) {
      const exactSpan = text.slice(idx, idx + trimmed.length);
      pushIssue(
        exactSpan,
        `Matches outdated claim "${trimmed}" blocked by Product team for ${spec.name}.`,
        spec.approvedClaimHint,
      );
    }
  }

  // 4. Absolute fit language when paired with laptop keywords
  if (
    spec.maxLaptopInch > 0 &&
    /\bfits\s+(?:any|all|every)\s+laptop/i.test(text)
  ) {
    const m = text.match(/\bfits\s+(?:any|all|every)\s+laptop/i);
    if (m) {
      pushIssue(
        m[0],
        `Overstates laptop compatibility; ${spec.name} fits up to ${spec.maxLaptopInch}-inch only.`,
        `fits up to ${spec.maxLaptopInch}-inch laptops`,
      );
    }
  }

  return issues;
}

export function checkAdClaims(
  primaryCopy: string,
  overlayText: string,
  spec: ProductSpec,
): ClaimIssue[] {
  return [
    ...scanTextForClaims(overlayText, 'overlayText', spec),
    ...scanTextForClaims(primaryCopy, 'primaryCopy', spec),
  ];
}

export function autoFixCopyText(text: string, spec: ProductSpec): string {
  let fixed = text;
  fixed = fixed.replace(
    /\b(\d{1,2}(?:\.\d)?)\s*(?:-?\s*inch(?:es)?|"|”|″)\b/gi,
    (full, numStr) => {
      const value = parseFloat(numStr);
      if (Number.isNaN(value) || value < 11 || value > 20) return full;
      if (spec.maxLaptopInch === 0) return 'tablet up to 11-inch';
      if (value > spec.maxLaptopInch) return `up to ${spec.maxLaptopInch}-inch`;
      return full;
    },
  );

  fixed = fixed.replace(
    /\b(\d{1,2})\s*(?:-\s*)?(?:l|L|litre|liter|litres|liters)\b/g,
    (full, numStr) => {
      const value = parseInt(numStr, 10);
      if (Number.isNaN(value) || value < 3 || value > 90) return full;
      if (value > spec.capacityLiters) return `${spec.capacityLiters}L`;
      return full;
    },
  );

  fixed = fixed.replace(/\bfits\s+(?:any|all|every)\s+laptop/gi, () =>
    spec.maxLaptopInch > 0
      ? `fits up to ${spec.maxLaptopInch}-inch laptops`
      : 'fits everyday essentials (no laptop sleeve)',
  );

  for (const phrase of spec.bannedPhrases) {
    const trimmed = phrase.trim();
    if (!trimmed) continue;
    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'gi');
    fixed = fixed.replace(regex, spec.approvedClaimHint);
  }

  return fixed;
}

export function computeMetrics(ad: AdItem): AdMetrics {
  const matchRatePct =
    ad.totalOrders > 0 ? (ad.matchedOrders / ad.totalOrders) * 100 : 0;

  const maturedPct =
    ad.matchedOrders > 0 ? (ad.maturedOrders / ad.matchedOrders) * 100 : 0;

  const maturedReturnRatePct =
    ad.maturedOrders > 0
      ? (ad.maturedReturnedItems / ad.maturedOrders) * 100
      : 0;

  const totalWindowDenominator = ad.maturedOrders + ad.openWindowOrders;
  const provisionalReturnLowPct =
    totalWindowDenominator > 0
      ? (ad.maturedReturnedItems / totalWindowDenominator) * 100
      : 0;
  const provisionalReturnHighPct =
    totalWindowDenominator > 0
      ? ((ad.maturedReturnedItems + ad.openWindowOrders) /
          totalWindowDenominator) *
        100
      : 0;

  const keptRoas =
    ad.maturedSpendInr > 0 ? ad.maturedKeptSalesInr / ad.maturedSpendInr : 0;

  const metaRoasGap = ad.metaReportedRoas - keptRoas;

  return {
    matchRatePct,
    maturedPct,
    maturedReturnRatePct,
    provisionalReturnLowPct,
    provisionalReturnHighPct,
    keptRoas,
    metaRoasGap,
  };
}

export function evaluateAd(
  ad: AdItem,
  spec: ProductSpec | undefined,
  thresholds: DecisionThresholds,
): AdEvaluation {
  const metrics = computeMetrics(ad);
  const claimIssues = spec
    ? checkAdClaims(ad.primaryCopy, ad.overlayText, spec)
    : [];
  const lowMatchCaveat =
    !ad.missingDataReason &&
    ad.totalOrders > 0 &&
    metrics.matchRatePct < thresholds.lowMatchWarningPct;

  // Rule 1: Claim conflicts with approved product spec
  if (claimIssues.length > 0 && spec) {
    const first = claimIssues[0];
    return {
      ruleOrder: 1,
      actionType: 'fix_claim',
      actionLabel: 'Fix the claim',
      shortLabel: 'Fix claim',
      tone: 'danger',
      headlineFigure: `${metrics.maturedReturnRatePct.toFixed(1)}% returned`,
      headlineCaption:
        ad.maturedOrders > 0
          ? `${ad.maturedReturnedItems} of ${ad.maturedOrders} past window`
          : 'Pre-launch check',
      reason: `Says "${first.matchedText}" in ${
        first.field === 'overlayText' ? 'video overlay' : 'ad copy'
      }. Approved spec for ${spec.name} is ${
        spec.maxLaptopInch > 0 && /inch|"|laptop/i.test(first.matchedText)
          ? `max ${spec.maxLaptopInch}-inch`
          : `${spec.capacityLiters}L`
      }.`,
      lowMatchCaveat,
      needsReview: true,
      claimIssues,
      metrics,
    };
  }

  // Edge case: Missing returns/QC data — never recommend a budget change
  if (ad.missingDataReason) {
    return {
      ruleOrder: 0,
      actionType: 'data_needed',
      actionLabel: 'Upload missing returns',
      shortLabel: 'Missing returns',
      tone: 'caution',
      headlineFigure: `${ad.totalOrders} orders`,
      headlineCaption: 'No returns joined',
      reason: ad.missingDataReason,
      lowMatchCaveat: true,
      needsReview: true,
      claimIssues,
      metrics,
    };
  }

  // Rule 2: Under maturity threshold % OR under minimum matured orders
  if (
    metrics.maturedPct < thresholds.minMaturedPct ||
    ad.maturedOrders < thresholds.minMaturedOrders
  ) {
    const why =
      metrics.maturedPct < thresholds.minMaturedPct
        ? `Only ${Math.round(metrics.maturedPct)}% of matched orders are past the return window (${thresholds.minMaturedPct}% needed).`
        : `Only ${ad.maturedOrders} orders past the return window so far (${thresholds.minMaturedOrders} needed before judging).`;
    return {
      ruleOrder: 2,
      actionType: 'wait',
      actionLabel: 'Wait for window',
      shortLabel: 'Window open',
      tone: 'caution',
      headlineFigure: `${Math.round(metrics.maturedPct)}% closed`,
      headlineCaption: `${metrics.provisionalReturnLowPct.toFixed(0)}–${metrics.provisionalReturnHighPct.toFixed(0)}% provisional`,
      reason: `${why} Open orders are not counted as kept sales.`,
      lowMatchCaveat,
      needsReview: false,
      claimIssues,
      metrics,
    };
  }

  // Rule 3: Return rate ≥ X points above SKU average
  if (
    spec &&
    metrics.maturedReturnRatePct >=
      spec.skuAvgReturnPct + thresholds.highReturnDeltaPts
  ) {
    const delta = metrics.maturedReturnRatePct - spec.skuAvgReturnPct;
    return {
      ruleOrder: 3,
      actionType: 'investigate',
      actionLabel: 'Investigate creative',
      shortLabel: 'Inspect creative',
      tone: 'investigate',
      headlineFigure: `${metrics.maturedReturnRatePct.toFixed(1)}% returned`,
      headlineCaption: `+${delta.toFixed(1)} pts vs SKU avg`,
      reason: `Claims match spec, yet returns are ${delta.toFixed(1)} points above ${spec.name} average (${spec.skuAvgReturnPct.toFixed(1)}%). Check creative visuals and tickets.`,
      lowMatchCaveat,
      needsReview: true,
      claimIssues,
      metrics,
    };
  }

  // Rule 4: Kept ROAS below pause threshold
  if (metrics.keptRoas < thresholds.pauseKeptRoas) {
    return {
      ruleOrder: 4,
      actionType: 'pause',
      actionLabel: 'Propose pause',
      shortLabel: 'Pause ad',
      tone: 'danger',
      headlineFigure: `${metrics.keptRoas.toFixed(2)}× kept ROAS`,
      headlineCaption: `Meta shows ${ad.metaReportedRoas.toFixed(1)}×`,
      reason: `Below the ${thresholds.pauseKeptRoas.toFixed(1)}× floor after deducting returned items. Meta overstates it by ${metrics.metaRoasGap.toFixed(1)}×.`,
      lowMatchCaveat,
      needsReview: true,
      claimIssues,
      metrics,
      suggestedBudgetInr: 0,
    };
  }

  // Rule 5: Kept ROAS at or above scale threshold
  if (metrics.keptRoas >= thresholds.scaleKeptRoas) {
    const step = 1 + thresholds.budgetStepPct / 100;
    const nextBudget = Math.round((ad.dailyBudgetInr * step) / 100) * 100;
    return {
      ruleOrder: 5,
      actionType: 'scale',
      actionLabel: `Propose +${thresholds.budgetStepPct}% budget`,
      shortLabel: `Raise +${thresholds.budgetStepPct}%`,
      tone: 'positive',
      headlineFigure: `${metrics.keptRoas.toFixed(2)}× kept ROAS`,
      headlineCaption: `${metrics.maturedReturnRatePct.toFixed(1)}% returned`,
      reason: `Clears the ${thresholds.scaleKeptRoas.toFixed(1)}× scale bar on ${ad.maturedOrders} orders past the return window${
        lowMatchCaveat
          ? ` — confirm ${Math.round(metrics.matchRatePct)}% match coverage before scaling.`
          : '.'
      }`,
      lowMatchCaveat,
      needsReview: true,
      claimIssues,
      metrics,
      suggestedBudgetInr: nextBudget,
    };
  }

  // Rule 6: Hold
  return {
    ruleOrder: 6,
    actionType: 'hold',
    actionLabel: 'Hold spend',
    shortLabel: 'Hold',
    tone: 'neutral',
    headlineFigure: `${metrics.keptRoas.toFixed(2)}× kept ROAS`,
    headlineCaption: `${metrics.maturedReturnRatePct.toFixed(1)}% returned`,
    reason: `Within ${thresholds.pauseKeptRoas.toFixed(1)}×–${thresholds.scaleKeptRoas.toFixed(1)}× range with clean claims and closed return windows. Keep monitoring.`,
    lowMatchCaveat,
    needsReview: false,
    claimIssues,
    metrics,
  };
}
