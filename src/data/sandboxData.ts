import type {
  CreativeTags,
  DataSourceState,
  FixMeasurement,
  OnboardingChecklist,
  WeeklyAgent,
} from '../types/breltz';

export const DEFAULT_ANALYSIS_PROMPT = `Inspect every Breltz Meta ad creative (video overlay, primary text, and product framing) and output structured tags:
1. Size claim in overlay: flag 16-inch or 30L claims against canonical specs (Commuter = 15.6", 28L).
2. Laptop size shown: note whether the prop laptop appears 16", 15.6", or absent.
3. Creator build & bag scale: petite build, average build, or studio flatlay.
4. Colour filter & grading: warm-filtered (shifts Dusty Rose / charcoal), cool-shifted, or true colour.
5. Product version shown: old 30L v1 silhouette or current 28L v2.`;

export const INITIAL_DATA_SOURCES: DataSourceState[] = [
  {
    id: 'meta',
    name: 'Meta Ads',
    subtitle: 'Free load. Choose history from January to compare before/after March.',
    status: 'loaded',
    historyWindow: 'jan',
    rowsLoaded: 48,
    lastSyncedAt: '2026-12-26T06:00:00Z',
  },
  {
    id: 'shopify',
    name: 'Shopify orders',
    subtitle: 'Last 60 days sync automatically. CSV export fills Jan–Oct history.',
    status: 'loaded',
    csvUploaded: true,
    rowsLoaded: 1363,
    lastSyncedAt: '2026-12-26T06:12:00Z',
  },
  {
    id: 'returns',
    name: 'Returns & QC sheet',
    subtitle: 'Order ID, return reason, QC grade (A/B/damaged), refund vs exchange.',
    status: 'loaded',
    rowsLoaded: 284,
    lastSyncedAt: '2026-12-25T19:40:00Z',
  },
  {
    id: 'freshdesk',
    name: 'Freshdesk tickets',
    subtitle: 'Customer support export revealing reasons hidden behind generic dropdowns.',
    status: 'loaded',
    rowsLoaded: 14,
    lastSyncedAt: '2026-12-25T20:00:00Z',
  },
  {
    id: 'marketplaces',
    name: 'Amazon & Myntra reports',
    subtitle: 'Channel-level return exports (no ad-level attribution claimed).',
    status: 'loaded',
    rowsLoaded: 612,
    lastSyncedAt: '2026-12-24T17:15:00Z',
  },
];

export const INITIAL_ONBOARDING: OnboardingChecklist = {
  returnWindowWebDays: 14,
  returnWindowMyntraDays: 30,
  returnWindowAmazonDays: 10,
  approverName: 'Sneha',
  boardReaderName: 'Aditya',
  crmTool: 'Freshdesk',
  specsConfirmed: true,
};

export const INITIAL_WEEKLY_AGENTS: WeeklyAgent[] = [
  {
    id: 'monday_board',
    name: 'Monday returns board',
    schedule: 'Every Monday · 8:00 AM',
    description:
      'Keeps RTO and customer returns separate, reports return-adjusted ROAS by ad/creator/SKU, marks open-window ads provisional, and tracks progress toward <12% web returns and 18% margin.',
    enabled: true,
    mode: 'draft',
    lastPracticeRun: '2026-12-22T08:00:00Z',
    lastSummary: 'Web returns 21.4% (RTO excluded) · 2 ads flagged provisional',
  },
  {
    id: 'creative_check',
    name: 'Weekly creative check',
    schedule: 'Every Friday · 11:00 AM',
    description:
      'Compares every new ad’s copy and overlay text against approved specs (15.6", 28L, true colours) and flags mismatches before approval.',
    enabled: true,
    mode: 'draft',
    lastPracticeRun: '2026-12-20T11:00:00Z',
    lastSummary: 'Caught 2 conflicts (16-inch overlay, 30L flatlay)',
  },
  {
    id: 'meta_refresh',
    name: 'Daily Meta refresh',
    schedule: 'Daily · 6:00 AM',
    description:
      'Pulls fresh spend, ad status, and attributed orders so Kept ROAS and the daily action queue are never stale.',
    enabled: true,
    mode: 'draft',
    lastPracticeRun: '2026-12-26T06:00:00Z',
    lastSummary: 'Synced 8 active ads · ₹6,93,000 spend in window',
  },
  {
    id: 'competitor_watch',
    name: 'Competitor watch',
    schedule: 'Bi-weekly · Wednesday',
    description:
      'Optional scan of how other commuter bag brands show laptop fit, dimensions, and true scale in long-running ads.',
    optional: true,
    enabled: false,
    mode: 'draft',
  },
];

export const INITIAL_FIX_MEASUREMENTS: FixMeasurement[] = [
  {
    id: 'fix-myntra',
    title: 'Myntra Commuter listing (30L → 28L)',
    status: 'Planned',
    windowNote: 'Waiting on manual Myntra catalogue update',
    beforeReturnPct: 31.2,
    afterReturnPct: null,
    beforeConversionPct: 2.1,
    afterConversionPct: null,
    note: 'Proxy baseline from Myntra dataset. Will compare 30-day cohort after update goes live.',
  },
  {
    id: 'fix-pdp',
    title: 'Website PDP honest laptop & scale photos',
    status: 'Active',
    windowNote: '12 days live · 4 days left in early cohort',
    beforeReturnPct: 22.1,
    afterReturnPct: 16.4,
    beforeConversionPct: 2.7,
    afterConversionPct: 2.5,
    note: 'Early read only (open return windows excluded from final verdict).',
  },
  {
    id: 'fix-sling-copy',
    title: 'Daily Sling copy (removed "compact work tech")',
    status: 'Measured',
    windowNote: '14-day matured cohort complete',
    beforeReturnPct: 14.1,
    afterReturnPct: 9.2,
    beforeConversionPct: 3.6,
    afterConversionPct: 3.4,
    note: 'Margin lifted from 16.4% to 19.6% with modest -0.2 pt conversion dip.',
  },
];

export const PROXY_CREATIVE_TAGS: Record<string, CreativeTags> = {
  'ad-cmt-carousel': {
    sizeClaim: '16" claim',
    laptopShown: '16" prop',
    creatorScale: 'Studio flatlay',
    colourGrading: 'True colour',
    productVersion: 'Current 28L v2',
    tagged: true,
    taggedAt: '2026-12-25T16:10:00Z',
  },
  'ad-cmt-30l': {
    sizeClaim: '30L legacy',
    laptopShown: 'No laptop',
    creatorScale: 'Studio flatlay',
    colourGrading: 'True colour',
    productVersion: 'Old 30L v1',
    tagged: true,
    taggedAt: '2026-12-25T16:10:00Z',
  },
  'ad-cmt-reel': {
    sizeClaim: '15.6" accurate',
    laptopShown: '15.6" prop',
    creatorScale: 'Petite build',
    colourGrading: 'Warm-filtered',
    productVersion: 'Current 28L v2',
    tagged: true,
    taggedAt: '2026-12-25T16:10:00Z',
  },
  'ad-wkd-airport': {
    sizeClaim: 'No size claim',
    laptopShown: 'No laptop',
    creatorScale: 'Average build',
    colourGrading: 'Warm-filtered',
    productVersion: 'Current 28L v2',
    tagged: false,
  },
  'ad-slg-handsfree': {
    sizeClaim: 'No size claim',
    laptopShown: 'No laptop',
    creatorScale: 'Average build',
    colourGrading: 'True colour',
    productVersion: 'Current 28L v2',
    tagged: false,
  },
  'ad-cmt-rain': {
    sizeClaim: '15.6" accurate',
    laptopShown: '15.6" prop',
    creatorScale: 'Average build',
    colourGrading: 'Cool-shifted',
    productVersion: 'Current 28L v2',
    tagged: false,
  },
  'ad-wkd-olive': {
    sizeClaim: 'No size claim',
    laptopShown: 'No laptop',
    creatorScale: 'Studio flatlay',
    colourGrading: 'True colour',
    productVersion: 'Current 28L v2',
    tagged: false,
  },
  'ad-cmt-creator': {
    sizeClaim: '15.6" accurate',
    laptopShown: '15.6" prop',
    creatorScale: 'Petite build',
    colourGrading: 'Warm-filtered',
    productVersion: 'Current 28L v2',
    tagged: false,
  },
};

// Proxy datasets for Stage 3: First diagnosis (Monday board)
export const DIAGNOSIS_PROXY = {
  rtoSplit: {
    codOrderSharePct: 35,
    prepaidOrderSharePct: 65,
    codRtoPct: 17.6,
    prepaidRtoPct: 1.8,
    blendedRtoPct: 7.3,
    webCustomerReturnPct: 21.4,
    codCustomerReturnPct: 24.8,
    prepaidCustomerReturnPct: 19.6,
    combinedHeadlinePct: 28.7,
    pincodes: [
      { label: 'Tier-1 metros (BLR, BOM, DEL)', orders: 742, rtoPct: 4.9, returnPct: 23.1 },
      { label: 'Tier-2 hubs (PNQ, HYD, JAI, LKO)', orders: 418, rtoPct: 8.6, returnPct: 20.4 },
      { label: 'Tier-3 & outer pincodes', orders: 203, rtoPct: 13.8, returnPct: 17.2 },
    ],
  },
  byChannel: [
    { label: 'Website (Shopify)', orders: 1363, returnPct: 21.4, rtoPct: 7.3, note: 'Ad-linked for 41% of orders' },
    { label: 'Myntra', orders: 392, returnPct: 31.2, rtoPct: 9.1, note: 'Old 30L listing still live' },
    { label: 'Amazon', orders: 220, returnPct: 13.6, rtoPct: 6.4, note: 'Updated 28L · 15.6" listing' },
  ],
  bySkuColour: [
    { label: 'Commuter 28L · Matte Charcoal', orders: 642, returnPct: 26.8, rtoPct: 7.6, note: '78% returned Grade A' },
    { label: 'Commuter 28L · Slate Navy', orders: 199, returnPct: 19.4, rtoPct: 7.1, note: 'Mostly non-overlay ads' },
    { label: 'Weekender 38L · Slate Olive', orders: 218, returnPct: 14.2, rtoPct: 6.9, note: 'Lighting feedback on olive' },
    { label: 'Daily Sling 6L · Matte Black', orders: 222, returnPct: 10.8, rtoPct: 4.5, note: 'Copy aligned with tablet fit' },
  ],
  byCustomerType: [
    { label: 'New customers', orders: 1014, returnPct: 23.1, rtoPct: 8.4, note: 'Most exposed to first-touch ad claims' },
    { label: 'Repeat customers', orders: 349, returnPct: 14.8, rtoPct: 4.1, note: 'Already know true size and finish' },
  ],
  byCreatorCode: [
    { label: 'OFFICE16 (16" overlay ad)', orders: 132, returnPct: 30.8, rtoPct: 6.8, note: 'High laptop-fit ticket cluster' },
    { label: 'RIYA10 (Petite metro reel)', orders: 128, returnPct: 31.4, rtoPct: 7.0, note: 'Scale & warm-filter review flagged' },
    { label: 'PACK30 (Legacy 30L ad)', orders: 88, returnPct: 26.8, rtoPct: 7.2, note: 'Expectation mismatch vs 28L tag' },
    { label: 'SLING10 (Clean copy)', orders: 151, returnPct: 9.2, rtoPct: 4.2, note: 'Ready to scale carefully' },
    { label: 'Unmatched / WhatsApp COD', orders: 540, returnPct: 18.6, rtoPct: 11.4, note: 'Missing source UTM' },
  ],
  vendorVsOverlay: {
    summary:
      'Testing the April return spike: split orders into Old vs New Ludhiana vendor batch AND ads with vs without the March 16" overlay.',
    cells: [
      { batch: 'Old vendor (Jan–Feb)', claim: 'No 16" claim', orders: 310, returnPct: 14.8 },
      { batch: 'New Ludhiana batch (Mar–Apr)', claim: 'No 16" claim', orders: 286, returnPct: 17.6 },
      { batch: 'Old vendor (remaining stock)', claim: '16" overlay ad', orders: 142, returnPct: 28.9 },
      { batch: 'New Ludhiana batch (Mar–Apr)', claim: '16" overlay ad', orders: 248, returnPct: 31.5 },
    ],
    takeaway:
      'In this proxy dataset, the 16" overlay lifts returns by +13.9 to +14.1 pts across BOTH batches, while the new vendor adds +2.6 to +2.8 pts. Fix the promise first, and keep monitoring vendor QC separately.',
  },
  competitorWatch: [
    {
      brand: 'Mokobara (sample)',
      observation: 'Shows side-by-side 15.6" vs 16" MacBook zip test inside main ad carousel.',
      runningDays: '112 days active',
    },
    {
      brand: 'DailyObjects (sample)',
      observation: 'Labels model height (e.g. 5’8”) in corner of lifestyle reel shots.',
      runningDays: '84 days active',
    },
    {
      brand: 'Bellroy (sample)',
      observation: 'Uses neutral daylight swatch clip at end of video to show true matte charcoal.',
      runningDays: '140 days active',
    },
  ],
};
