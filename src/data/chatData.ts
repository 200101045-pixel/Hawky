export type ChatCardType =
  | 'overview_board'
  | 'riya_compare'
  | 'creators'
  | 'diwali_cost'
  | 'myntra_check'
  | 'rto_split';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  cardType?: ChatCardType;
}

export interface ChatThread {
  id: string;
  title: string;
  updatedAtLabel: string;
  messages: ChatMessage[];
}

export const PREFILLED_ASSESSMENT_PROMPT =
  'Check Breltz’s live Meta ads against Shopify orders, returns, Freshdesk tickets, and our real specs (Commuter = 15.6" / 28L). Flag wrong claims, split RTO from customer returns, and tell me what to pause, fix, or scale today.';

export const STARTER_PROMPTS = [
  'Did the Riya re-shoot with the 15.6" laptop work?',
  'Which creator brings the fewest returns?',
  'What did free returns cost us in the Diwali sale?',
];

export const FOLLOWUP_SUGGESTIONS = [
  'Did the Riya re-shoot with the 15.6" laptop work?',
  'Which creator brings the fewest returns?',
  'What did free returns cost us in the Diwali sale?',
  'Why is Myntra still at 30.9%?',
];

export const INITIAL_RECENT_THREADS: ChatThread[] = [
  {
    id: 'thread-myntra',
    title: 'Why is Myntra stuck at 30.9%?',
    updatedAtLabel: '2h ago',
    messages: [
      {
        id: 'm-1',
        role: 'user',
        content: 'Why is Myntra still at 30.9% returns while Amazon dropped to 13.6%?',
        timestamp: '10:14 AM',
      },
      {
        id: 'm-2',
        role: 'assistant',
        content:
          'Myntra is still showing the old 30L capacity and legacy product photos for the Commuter bag, whereas Amazon was updated to 28L · fits up to 15.6-inch on 11 Dec. Freshdesk tickets cite "smaller than expected" as the top reason on orders cross-checked against Myntra.',
        timestamp: '10:14 AM',
        cardType: 'myntra_check',
      },
    ],
  },
  {
    id: 'thread-riya',
    title: 'Riya re-shoot: 15.6" vs old reel',
    updatedAtLabel: 'Yesterday',
    messages: [
      {
        id: 'r-1',
        role: 'user',
        content: 'Did the Riya re-shoot with the 15.6" laptop work?',
        timestamp: '4:42 PM',
      },
      {
        id: 'r-2',
        role: 'assistant',
        content:
          'Early numbers look much cleaner — returns dropped by more than half when the 15.6-inch laptop was shown honestly. However, 27 orders are still inside the 14-day return window, so I am keeping the verdict provisional until those close.',
        timestamp: '4:42 PM',
        cardType: 'riya_compare',
      },
    ],
  },
  {
    id: 'thread-diwali',
    title: 'Diwali free-returns cost',
    updatedAtLabel: '24 Dec',
    messages: [
      {
        id: 'd-1',
        role: 'user',
        content: 'What did free returns cost us in the Diwali sale?',
        timestamp: '11:08 AM',
      },
      {
        id: 'd-2',
        role: 'assistant',
        content:
          'Diwali week pushed web customer returns up to 25.4% (vs 22.1% baseline). Excluding RTO, reverse logistics, QC handling, and packaging loss erased roughly ₹1.9L in contribution margin — mostly on Commuter 28L orders driven by the 16-inch overlay and filtered reels.',
        timestamp: '11:08 AM',
        cardType: 'diwali_cost',
      },
    ],
  },
];

export interface ReplyPayload {
  title: string;
  content: string;
  cardType: ChatCardType;
}

export function buildReplyForPrompt(prompt: string): ReplyPayload {
  const q = prompt.toLowerCase();

  if (q.includes('riya') || q.includes('re-shoot') || q.includes('reshoot')) {
    return {
      title: 'Riya re-shoot: 15.6" vs old reel',
      content:
        'Early numbers look much cleaner — returns dropped sharply with the 15.6-inch laptop shown honestly. Because 27 orders are still inside the 14-day return window, the verdict stays provisional until those close.',
      cardType: 'riya_compare',
    };
  }

  if (q.includes('creator') || q.includes('fewest')) {
    return {
      title: 'Creator return comparison',
      content:
        'Creators who film at eye-level with an average-height model and true-colour lighting bring ~11% returns and higher adjusted ROAS. Petite framing and warm sunset filters return 32–38% even when Meta ranks them higher.',
      cardType: 'creators',
    };
  }

  if (q.includes('diwali') || q.includes('free return') || q.includes('cost')) {
    return {
      title: 'Diwali free-returns cost',
      content:
        'Diwali week pushed web customer returns up to 25.4%. Reverse freight, QC repacking, and Grade A handling cost roughly ₹1.9L in lost margin during the sale window — separate from COD RTO.',
      cardType: 'diwali_cost',
    };
  }

  if (q.includes('myntra') || q.includes('30l') || q.includes('amazon')) {
    return {
      title: 'Myntra 30L listing mismatch',
      content:
        'Myntra is still at 30.9% returns because the outdated 30L listing is still live. Amazon sits at 13.6% after updating to 28L · fits up to 15.6-inch. Updating Myntra is a no-spend fix you can ship immediately.',
      cardType: 'myntra_check',
    };
  }

  if (q.includes('rto') || q.includes('pincode') || q.includes('cod') || q.includes('30%')) {
    return {
      title: 'Split: RTO vs customer returns',
      content:
        'Your headline “30%” mixes two separate problems: 22.1 points are website customer returns (expectation mismatch) and 5.8 blended points are COD RTO (16.7% on COD orders alone). RTO needs checkout/pincode work, not creative edits.',
      cardType: 'rto_split',
    };
  }

  return {
    title: 'Daily ad actions & returns check',
    content:
      'I joined Meta Ads, Shopify orders (54% matched to an ad/code), Returns & QC, and Freshdesk tickets against your real specs. Website customer returns are 22.1% (target <12%), with 78% of returned Commuters coming back Grade A unused. Before changing spend, fix the 16-inch and 30L mismatches and hold judgment on ads with open return windows.',
    cardType: 'overview_board',
  };
}

export const RIYA_COMPARE_ROWS = [
  {
    version: 'Riya commute reel (old)',
    orders: 259,
    grossRoas: '3.61×',
    adjRoas: '2.24×',
    returnRate: '37.8%',
    openWindow: 42,
    status: 'Settled',
  },
  {
    version: 'Laptop-fit demo 15.6"',
    orders: 124,
    grossRoas: '3.03×',
    adjRoas: '2.53×',
    returnRate: '11.8%',
    openWindow: 27,
    status: 'Provisional',
  },
];

export const CREATOR_RETURN_ROWS = [
  {
    creator: 'Size vs avg-height model',
    note: 'True colour · 15.6" shown',
    returnRate: '10.9%',
    adjRoas: '2.58×',
    honest: true,
  },
  {
    creator: 'Laptop-fit demo 15.6"',
    note: 'Natural studio light',
    returnRate: '11.8%',
    adjRoas: '2.53×',
    honest: true,
  },
  {
    creator: 'Sunset reel Dusty Rose',
    note: 'Warm filter · shifted hue',
    returnRate: '33.8%',
    adjRoas: '2.42×',
    honest: false,
  },
  {
    creator: 'Riya commute reel',
    note: 'Petite framing · 13" prop',
    returnRate: '37.8%',
    adjRoas: '2.24×',
    honest: false,
  },
];
