export interface AdReturnRow {
  id: string;
  name: string;
  orders: number;
  returned: number;
  openWindow: number;
  settledReturnPct: number | null;
  grossRoas: number;
  adjRoas: number;
  status: 'Too early' | 'Provisional' | 'Settled';
  honest?: boolean;
}

export interface CreativeTagRow {
  tag: string;
  ads: number;
  orders: number;
  returnPct: number;
  grossRoas: number;
  adjRoas: number;
  honest?: boolean;
}

export interface SkuColourRow {
  sku: string;
  colour: string;
  orders: number;
  returns: number;
  returnPct: number;
  gradeAPct: number;
}

export interface BuyerSegmentRow {
  segment: string;
  orders: number;
  customerReturnPct: number;
  rtoPct: number;
}

export interface ReasonBarRow {
  reason: string;
  count: number;
  isExpectation: boolean;
}

export interface WeeklyCheckRow {
  id: string;
  verdict: 'Block' | 'Fix' | 'OK';
  adName: string;
  issue: string;
  spec: string;
}

export const BOARD_HEADLINE = {
  webOrders: 1880,
  webOrdersDelta: '+4.2%',
  grossRoas: 3.28,
  adjRoas: 2.36,
  webReturnPct: 22.1,
  targetReturnPct: 12,
  codRtoPct: 16.7,
  blendedRtoPct: 5.8,
  keptPct: 72.1,
  dataDate: '26 Dec',
};

export const WEEKLY_TREND = [
  { label: '5 Oct', web: 22.8, rto: 18.6 },
  { label: '12 Oct', web: 21.4, rto: 17.2 },
  { label: '19 Oct', web: 22.5, rto: 17.4 },
  { label: '26 Oct', web: 25.4, rto: 17.7 }, // Diwali week bump
  { label: '2 Nov', web: 23.8, rto: 16.1 },
  { label: '9 Nov', web: 21.9, rto: 16.5 },
  { label: '16 Nov', web: 22.4, rto: 17.9 },
  { label: '23 Nov', web: 20.8, rto: 15.8 },
  { label: '30 Nov', web: 23.5, rto: 17.1 },
  { label: '7 Dec', web: 21.8, rto: 16.4 },
  { label: '14 Dec', web: 22.6, rto: 19.9 },
  { label: '21 Dec', web: 22.1, rto: 16.7 },
];

export const CHANNEL_RETURNS = [
  { channel: 'Website', returnPct: 22.1, note: 'Target under 12%' },
  { channel: 'Myntra', returnPct: 30.9, note: 'Outdated 30L listing still live' },
  { channel: 'Amazon', returnPct: 13.6, note: 'Updated 28L · 15.6" spec' },
];

export const AD_DRIVER_ROWS: AdReturnRow[] = [
  {
    id: 'ad-sage-new',
    name: 'New: Sage true-colour reel',
    orders: 41,
    returned: 3,
    openWindow: 38,
    settledReturnPct: null,
    grossRoas: 3.33,
    adjRoas: 2.92,
    status: 'Too early',
    honest: true,
  },
  {
    id: 'ad-size-model',
    name: 'Size vs avg-height model',
    orders: 112,
    returned: 5,
    openWindow: 21,
    settledReturnPct: 10.9,
    grossRoas: 3.0,
    adjRoas: 2.58,
    status: 'Provisional',
    honest: true,
  },
  {
    id: 'ad-demo-156',
    name: 'Laptop-fit demo 15.6 inch',
    orders: 124,
    returned: 7,
    openWindow: 27,
    settledReturnPct: 11.8,
    grossRoas: 3.03,
    adjRoas: 2.53,
    status: 'Provisional',
    honest: true,
  },
  {
    id: 'ad-sunset-rose',
    name: 'Sunset reel Dusty Rose',
    orders: 122,
    returned: 29,
    openWindow: 36,
    settledReturnPct: 33.8,
    grossRoas: 3.33,
    adjRoas: 2.42,
    status: 'Provisional',
  },
  {
    id: 'ad-riya',
    name: 'Riya commute reel',
    orders: 259,
    returned: 82,
    openWindow: 42,
    settledReturnPct: 37.8,
    grossRoas: 3.61,
    adjRoas: 2.24,
    status: 'Settled',
  },
  {
    id: 'ad-16-carousel',
    name: "Carousel 'Fits 16-inch'",
    orders: 163,
    returned: 54,
    openWindow: 26,
    settledReturnPct: 39.4,
    grossRoas: 3.54,
    adjRoas: 2.17,
    status: 'Settled',
  },
  {
    id: 'ad-weekender',
    name: 'Weekender static',
    orders: 45,
    returned: 2,
    openWindow: 6,
    settledReturnPct: 5.1,
    grossRoas: 2.4,
    adjRoas: 2.15,
    status: 'Settled',
    honest: true,
  },
];

export const CREATIVE_TAG_ROWS: CreativeTagRow[] = [
  { tag: '16 inch claim in overlay', ads: 3, orders: 320, returnPct: 38.8, grossRoas: 3.81, adjRoas: 2.11 },
  { tag: '13 inch laptop shown', ads: 4, orders: 410, returnPct: 36.3, grossRoas: 4.1, adjRoas: 2.37 },
  { tag: 'Petite creator', ads: 5, orders: 520, returnPct: 32.7, grossRoas: 4.33, adjRoas: 2.66 },
  { tag: 'Warm filter / sunset grading', ads: 6, orders: 380, returnPct: 32.4, grossRoas: 4.13, adjRoas: 2.55 },
  { tag: '15.6 inch laptop shown', ads: 4, orders: 260, returnPct: 11.5, grossRoas: 3.42, adjRoas: 2.82, honest: true },
  { tag: 'Size on avg-height model', ads: 2, orders: 150, returnPct: 10.7, grossRoas: 3.41, adjRoas: 2.84, honest: true },
  { tag: 'True-colour product shot', ads: 7, orders: 430, returnPct: 11.9, grossRoas: 3.84, adjRoas: 3.15, honest: true },
];

export const SKU_COLOUR_ROWS: SkuColourRow[] = [
  { sku: 'Commuter 28L', colour: 'Black', orders: 410, returns: 74, returnPct: 18.0, gradeAPct: 71 },
  { sku: 'Commuter 28L', colour: 'Sage Green', orders: 260, returns: 83, returnPct: 31.9, gradeAPct: 81 },
  { sku: 'Commuter 28L', colour: 'Dusty Rose', orders: 230, returns: 79, returnPct: 34.3, gradeAPct: 83 },
  { sku: 'Weekender 40L', colour: 'Black', orders: 180, returns: 14, returnPct: 7.8, gradeAPct: 52 },
  { sku: 'Weekender 40L', colour: 'Sage Green', orders: 95, returns: 12, returnPct: 12.6, gradeAPct: 60 },
  { sku: 'Sling 6L', colour: 'Tan', orders: 140, returns: 15, returnPct: 10.7, gradeAPct: 40 },
  { sku: 'Tote 18L', colour: 'Dusty Rose', orders: 120, returns: 26, returnPct: 21.7, gradeAPct: 77 },
];

export const BUYER_SEGMENT_ROWS: BuyerSegmentRow[] = [
  { segment: 'Prepaid · new', orders: 640, customerReturnPct: 23.1, rtoPct: 0 },
  { segment: 'Prepaid · repeat', orders: 300, customerReturnPct: 10.0, rtoPct: 0 },
  { segment: 'COD · new', orders: 450, customerReturnPct: 22.9, rtoPct: 19.1 },
  { segment: 'COD · repeat', orders: 128, customerReturnPct: 10.2, rtoPct: 7.0 },
];

export const REASON_BAR_ROWS: ReasonBarRow[] = [
  { reason: "Laptop didn't fit / tight zip", count: 212, isExpectation: true },
  { reason: 'Smaller than expected', count: 168, isExpectation: true },
  { reason: 'Colour differs from ad', count: 141, isExpectation: true },
  { reason: 'Ordered 2 colours, kept 1', count: 97, isExpectation: false },
  { reason: 'Changed mind', count: 61, isExpectation: false },
  { reason: 'Damaged / defect', count: 38, isExpectation: false },
  { reason: 'Late delivery', count: 22, isExpectation: false },
];

export const VENDOR_VS_OVERLAY_SERIES = [
  { month: 'Jan', withoutClaim: 19.8, withClaim: null as number | null },
  { month: 'Feb', withoutClaim: 20.1, withClaim: null as number | null },
  { month: 'Mar', withoutClaim: 20.5, withClaim: 31.4 },
  { month: 'Apr', withoutClaim: 21.3, withClaim: 38.8 },
  { month: 'May', withoutClaim: 21.0, withClaim: 39.4 },
  { month: 'Jun', withoutClaim: 21.4, withClaim: 38.1 },
];

export const WEEKLY_CREATIVE_CHECKS: WeeklyCheckRow[] = [
  {
    id: 'wc-1',
    verdict: 'Block',
    adName: 'Diwali Commuter carousel v3',
    issue: 'Overlay says it fits 16-inch laptops',
    spec: 'Spec: 15.6 inch max',
  },
  {
    id: 'wc-2',
    verdict: 'Fix',
    adName: 'Sage reel, golden hour',
    issue: 'Colour reads ~2 shades greener than swatch',
    spec: 'Use true-colour grade',
  },
  {
    id: 'wc-3',
    verdict: 'Block',
    adName: 'Tote 18L creator post',
    issue: 'Title says 20L capacity',
    spec: 'Spec: 18L',
  },
  {
    id: 'wc-4',
    verdict: 'OK',
    adName: 'Weekender static winter',
    issue: 'No issues found',
    spec: '—',
  },
];
