export type ViewKey =
  | 'chat'
  | 'load'
  | 'tag'
  | 'diagnosis'
  | 'actions'
  | 'weekly'
  | 'specs'
  | 'reasons'
  | 'history'
  | 'test';

export type OperatorRole = 'Sneha' | 'Aditya' | 'Product' | 'Farhan';

export interface CreativeTags {
  sizeClaim: '16" claim' | '15.6" accurate' | '30L legacy' | 'No size claim';
  laptopShown: '16" prop' | '15.6" prop' | 'No laptop';
  creatorScale: 'Petite build' | 'Average build' | 'Studio flatlay';
  colourGrading: 'Warm-filtered' | 'Cool-shifted' | 'True colour';
  productVersion: 'Old 30L v1' | 'Current 28L v2';
  tagged: boolean;
  taggedAt?: string;
}

export interface DataSourceState {
  id: 'meta' | 'shopify' | 'returns' | 'freshdesk' | 'marketplaces';
  name: string;
  subtitle: string;
  status: 'not_loaded' | 'loaded';
  historyWindow?: 'jan' | '60d' | '30d';
  csvUploaded?: boolean;
  rowsLoaded: number;
  lastSyncedAt?: string;
}

export interface OnboardingChecklist {
  returnWindowWebDays: number;
  returnWindowMyntraDays: number;
  returnWindowAmazonDays: number;
  approverName: string;
  boardReaderName: string;
  crmTool: 'Freshdesk' | 'Other (export CSV)';
  logoFileName?: string;
  logoDataUrl?: string;
  specsConfirmed: boolean;
}

export interface WeeklyAgent {
  id: 'monday_board' | 'creative_check' | 'meta_refresh' | 'competitor_watch';
  name: string;
  schedule: string;
  description: string;
  optional?: boolean;
  enabled: boolean;
  mode: 'draft' | 'live';
  lastPracticeRun?: string;
  lastSummary?: string;
}

export interface FixMeasurement {
  id: string;
  title: string;
  status: 'Active' | 'Planned' | 'Measured';
  windowNote: string;
  beforeReturnPct: number;
  afterReturnPct: number | null;
  beforeConversionPct: number;
  afterConversionPct: number | null;
  note: string;
}

export interface ChannelListingCheck {
  id: string;
  channel: string;
  listedClaim: string;
  expectedClaim: string;
  resolved: boolean;
  resolvedBy?: string;
  resolvedAt?: string;
}

export interface ProductSpec {
  id: string;
  sku: string;
  name: string;
  category: string;
  maxLaptopInch: number; // 0 means does not fit a laptop
  capacityLiters: number;
  dimensionsCm: string;
  approvedColors: string[];
  bannedPhrases: string[];
  approvedClaimHint: string;
  skuAvgReturnPct: number;
  gradeAUnusedPct: number;
  imageUrl: string;
  updatedBy: string;
  updatedAt: string;
  externalListings: ChannelListingCheck[];
}

export interface VisualFlag {
  id: string;
  label: string;
  note: string;
  reviewed: boolean;
}

export interface AdItem {
  id: string;
  name: string;
  adId: string;
  channel: 'Meta' | 'Instagram Reels';
  productId: string;
  status: 'Active' | 'Paused' | 'Draft';
  launchedDate: string;
  dataDate: string;
  primaryCopy: string;
  overlayText: string;
  dailyBudgetInr: number;
  spendAttributedInr: number;
  metaReportedRoas: number;
  // Order accounting (R2 & R3)
  totalOrders: number;
  matchedOrders: number;
  unmatchedOrders: number;
  maturedOrders: number;
  maturedReturnedItems: number;
  maturedKeptItems: number;
  maturedKeptSalesInr: number;
  maturedSpendInr: number;
  openWindowOrders: number;
  exchangesCount: number;
  rtoExcludedCount: number;
  conversionRatePct: number;
  contributionMarginPct: number;
  avgOrderValueInr: number;
  matchMethodBreakdown: string;
  // Edge cases
  missingDataReason?: string;
  // Creative visual preview & R9 flags
  imageUrl: string;
  creativeFormat: string;
  visualFlags: VisualFlag[];
  creativeTags?: CreativeTags;
  // Operator workflow state
  resolution?: {
    state: 'approved' | 'deferred';
    actionLabel: string;
    note?: string;
    by: string;
    at: string;
  };
}

export interface DecisionThresholds {
  minMaturedPct: number; // default 80
  minMaturedOrders: number; // default 50
  highReturnDeltaPts: number; // default 10
  pauseKeptRoas: number; // default 1.8
  scaleKeptRoas: number; // default 3.0
  budgetStepPct: number; // default 20
  lowMatchWarningPct: number; // default 55
}

export interface ClaimIssue {
  id: string;
  field: 'primaryCopy' | 'overlayText';
  matchedText: string;
  reason: string;
  suggestedReplacement: string;
  severity: 'conflict' | 'review';
}

export type RuleActionType =
  | 'fix_claim'
  | 'data_needed'
  | 'wait'
  | 'investigate'
  | 'pause'
  | 'scale'
  | 'hold';

export interface AdMetrics {
  matchRatePct: number;
  maturedPct: number;
  maturedReturnRatePct: number;
  provisionalReturnLowPct: number;
  provisionalReturnHighPct: number;
  keptRoas: number;
  metaRoasGap: number;
}

export interface AdEvaluation {
  ruleOrder: number; // 1..6 (0 for missing data)
  actionType: RuleActionType;
  actionLabel: string;
  shortLabel: string;
  tone: 'danger' | 'caution' | 'positive' | 'investigate' | 'neutral';
  headlineFigure: string;
  headlineCaption: string;
  reason: string;
  lowMatchCaveat: boolean;
  needsReview: boolean;
  claimIssues: ClaimIssue[];
  metrics: AdMetrics;
  suggestedBudgetInr?: number;
}

export type TicketThemeId =
  | 'laptop_fit'
  | 'smaller_than_expected'
  | 'color_mismatch'
  | 'feel_hardware'
  | 'unexplained_grade_a';

export interface SupportTicket {
  id: string;
  orderId: string;
  date: string;
  sku: string;
  productId: string;
  adId?: string;
  checkoutReason: string;
  qcGrade: 'Grade A (unused)' | 'Grade B (minor wear)' | 'Damaged';
  themeId: TicketThemeId;
  customerQuote: string;
  channel: 'Website' | 'WhatsApp Support';
  outcome: 'Refund' | 'Exchange';
}

export interface ChangeLogSnapshot {
  status: AdItem['status'];
  primaryCopy: string;
  overlayText: string;
  dailyBudgetInr: number;
  resolution?: AdItem['resolution'];
}

export interface ChangeLogOutcome {
  windowLabel: string;
  beforeReturnPct: number;
  afterReturnPct: number;
  beforeConversionPct: number;
  afterConversionPct: number;
  beforeMarginPct: number;
  afterMarginPct: number;
}

export interface ChangeLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  entityType: 'ad' | 'spec' | 'listing';
  entityId: string;
  entityName: string;
  actionSummary: string;
  detail: string;
  beforeSummary: string;
  afterSummary: string;
  reverted: boolean;
  revertSnapshot?: ChangeLogSnapshot;
  outcome?: ChangeLogOutcome;
}

export interface ExperimentArm {
  id: 'honest_size' | 'no_size';
  label: string;
  overlayCopy: string;
  primaryCopy: string;
  budgetCapInr: number;
  spentInr: number;
  totalOrders: number;
  maturedOrders: number;
  maturedReturned: number;
  openOrders: number;
  conversionPct: number;
  contributionMarginPerOrderInr: number;
  ctrPct: number;
  imageUrl: string;
}

export interface AppState {
  specs: ProductSpec[];
  ads: AdItem[];
  tickets: SupportTicket[];
  changeLog: ChangeLogEntry[];
  thresholds: DecisionThresholds;
  experimentArms: ExperimentArm[];
  experimentStatus: 'Running' | 'Paused' | 'Concluded';
  activeOperator: OperatorRole;
  // 5-stage sandbox state
  dataSources: DataSourceState[];
  onboarding: OnboardingChecklist;
  analysisPrompt: string;
  promptApproved: boolean;
  creditsUsed: number;
  weeklyAgents: WeeklyAgent[];
  fixMeasurements: FixMeasurement[];
}
