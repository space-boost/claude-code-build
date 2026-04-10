export type ClientStatus = 'Active' | 'Paused' | 'Alert';
export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type CampaignStatus = 'Active' | 'Paused';

export interface Client {
  id: string;
  name: string;
  location: string;
  status: ClientStatus;
  monthlySpend: number;
  leads: number;
  cpl: number;
  cplTrend: number; // positive = up (bad), negative = down (good)
  benchmarkCPL: number;
  industry: string;
  initials: string;
  avatarColor: string;
  metaAccountId: string;
  campaigns: Campaign[];
  adSets: AdSet[];
  ads: Ad[];
  recommendations: Recommendation[];
  marketResearch: MarketResearch;
}

export interface Campaign {
  id: string;
  clientId: string;
  name: string;
  status: CampaignStatus;
  budget: number;
  spend: number;
  impressions: number;
  cpm: number;
  ctr: number;
  clicks: number;
  leads: number;
  cpl: number;
  score: number;
  startDate: string;
}

export interface AdSet {
  id: string;
  clientId: string;
  campaignId: string;
  name: string;
  audience: string;
  budget: number;
  spend: number;
  reach: number;
  frequency: number;
  impressions: number;
  cpl: number;
  status: CampaignStatus;
  budgetUtilization: number;
}

export interface Ad {
  id: string;
  clientId: string;
  adSetId: string;
  name: string;
  format: 'Single Image' | 'Video' | 'Carousel' | 'Story';
  status: CampaignStatus;
  performanceScore: number;
  scoreHistory: number[]; // last 14 days, oldest → newest
  ctr: number;
  cpl: number;
  frequency: number;
  impressions: number;
  clicks: number;
  leads: number;
  spend: number;
  headline: string;
  primaryText: string;
}

export interface Alert {
  id: string;
  clientId: string;
  clientName: string;
  severity: AlertSeverity;
  type: string;
  title: string;
  description: string;
  recommendedAction: string;
  timestamp: string;
  dismissed: boolean;
}

export interface Recommendation {
  id: string;
  clientId: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
  title: string;
  description: string;
  expectedImpact: string;
}

export interface Competitor {
  id: string;
  name: string;
  estimatedSpendRange: string;
  activeAds: number;
  topOffer: string;
  reviewScore: number;
  reviewCount: number;
  sentiment: 'positive' | 'neutral' | 'negative';
  keywords: string[];
}

export interface MarketResearch {
  clientId: string;
  competitors: Competitor[];
  radarData: RadarDataPoint[];
  messagingMatrix: MessagingPoint[];
  sentimentData: SentimentData[];
  adVolumeData: AdVolumeDataPoint[];
}

export interface RadarDataPoint {
  subject: string;
  [key: string]: string | number;
}

export interface MessagingPoint {
  company: string;
  x: number; // -1 to 1: Price → Value
  y: number; // -1 to 1: Urgency → Trust
  color: string;
}

export interface SentimentData {
  company: string;
  rating: number;
  reviewCount: number;
  color: string;
  keywords: string[];
}

export interface AdVolumeDataPoint {
  week: string;
  [key: string]: string | number;
}

export interface Template {
  id: string;
  name: string;
  category: 'Free Quote' | '% Discount' | 'Seasonal' | 'Financing' | 'Warranty';
  format: 'Single Image' | 'Carousel' | 'Video 15s' | 'Video 30s' | 'Story';
  performance: 'Hall of Fame' | 'Proven' | 'Experimental';
  score: number;
  cplAchieved: number;
  timesUsed: number;
  tags: string[];
}

export interface TimeSeriesPoint {
  date: string;
  spend: number;
  leads: number;
  cpl: number;
}

// ============= CLIENTS =============

const proWindowCampaigns: Campaign[] = [
  {
    id: 'c1-1', clientId: 'client-1', name: 'Window Replacement - Lead Gen', status: 'Active',
    budget: 5000, spend: 4800, impressions: 156000, cpm: 30.77, ctr: 2.3, clicks: 3588,
    leads: 89, cpl: 53.9, score: 8, startDate: '2024-01-15'
  },
  {
    id: 'c1-2', clientId: 'client-1', name: 'Door Installation - Retargeting', status: 'Active',
    budget: 3000, spend: 2850, impressions: 82000, cpm: 34.76, ctr: 1.8, clicks: 1476,
    leads: 53, cpl: 53.8, score: 7, startDate: '2024-02-01'
  },
  {
    id: 'c1-3', clientId: 'client-1', name: 'Storm Protection - Awareness', status: 'Paused',
    budget: 1500, spend: 750, impressions: 45000, cpm: 16.67, ctr: 0.9, clicks: 405,
    leads: 0, cpl: 0, score: 4, startDate: '2024-03-01'
  }
];

const coastalCampaigns: Campaign[] = [
  {
    id: 'c2-1', clientId: 'client-2', name: 'Impact Windows - Hurricane Season', status: 'Active',
    budget: 7000, spend: 6900, impressions: 198000, cpm: 34.85, ctr: 1.4, clicks: 2772,
    leads: 54, cpl: 127.8, score: 4, startDate: '2024-01-20'
  },
  {
    id: 'c2-2', clientId: 'client-2', name: 'Sliding Doors - Premium', status: 'Active',
    budget: 5000, spend: 4800, impressions: 134000, cpm: 35.82, ctr: 1.2, clicks: 1608,
    leads: 44, cpl: 109.1, score: 5, startDate: '2024-02-15'
  }
];

const premierCampaigns: Campaign[] = [
  {
    id: 'c3-1', clientId: 'client-3', name: 'Energy Efficient Windows - Chicago', status: 'Active',
    budget: 4000, spend: 3850, impressions: 145000, cpm: 26.55, ctr: 2.8, clicks: 4060,
    leads: 112, cpl: 34.4, score: 9, startDate: '2024-01-10'
  },
  {
    id: 'c3-2', clientId: 'client-3', name: 'Patio Door Replacement', status: 'Active',
    budget: 3000, spend: 2750, impressions: 98000, cpm: 28.06, ctr: 2.2, clicks: 2156,
    leads: 75, cpl: 36.7, score: 8, startDate: '2024-02-01'
  }
];

const sunshieldCampaigns: Campaign[] = [
  {
    id: 'c4-1', clientId: 'client-4', name: 'Solar Windows - Phoenix Heat', status: 'Active',
    budget: 5000, spend: 4900, impressions: 167000, cpm: 29.34, ctr: 2.6, clicks: 4342,
    leads: 118, cpl: 41.5, score: 9, startDate: '2024-01-05'
  },
  {
    id: 'c4-2', clientId: 'client-4', name: 'Desert Door Solutions', status: 'Active',
    budget: 4000, spend: 3800, impressions: 121000, cpm: 31.4, ctr: 2.1, clicks: 2541,
    leads: 85, cpl: 44.7, score: 7, startDate: '2024-02-10'
  }
];

const pacificCampaigns: Campaign[] = [
  {
    id: 'c6-1', clientId: 'client-6', name: 'Pacific Northwest Windows', status: 'Active',
    budget: 4500, spend: 4300, impressions: 138000, cpm: 31.16, ctr: 2.4, clicks: 3312,
    leads: 96, cpl: 44.8, score: 8, startDate: '2024-01-18'
  },
  {
    id: 'c6-2', clientId: 'client-6', name: 'Seattle Door Install', status: 'Active',
    budget: 3000, spend: 2700, impressions: 87000, cpm: 31.03, ctr: 1.9, clicks: 1653,
    leads: 60, cpl: 45, score: 7, startDate: '2024-02-20'
  }
];

const generateAdSets = (clientId: string, campaignId: string, prefix: string): AdSet[] => [
  {
    id: `as-${clientId}-1`, clientId, campaignId, name: `${prefix} - Homeowners 35-55`,
    audience: 'Homeowners 35-55, HHI $75k+', budget: 2000, spend: 1900, reach: 45000,
    frequency: 2.1, impressions: 94500, cpl: 48, status: 'Active', budgetUtilization: 95
  },
  {
    id: `as-${clientId}-2`, clientId, campaignId, name: `${prefix} - Lookalike Audience`,
    audience: '2% Lookalike - Past Customers', budget: 1500, spend: 1450, reach: 32000,
    frequency: 3.8, impressions: 121600, cpl: 62, status: 'Active', budgetUtilization: 97
  },
  {
    id: `as-${clientId}-3`, clientId, campaignId, name: `${prefix} - Retargeting`,
    audience: 'Website Visitors 30 Days', budget: 1000, spend: 920, reach: 8500,
    frequency: 1.4, impressions: 11900, cpl: 38, status: 'Active', budgetUtilization: 92
  }
];

const generateAds = (clientId: string, adSetId: string): Ad[] => [
  {
    id: `ad-${clientId}-1`, clientId, adSetId, name: 'Energy Savings Hero Image',
    format: 'Single Image', status: 'Active', performanceScore: 9,
    scoreHistory: [6, 7, 7, 8, 8, 8, 9, 9, 8, 9, 9, 9, 9, 9],
    ctr: 3.2, cpl: 38, frequency: 1.8, impressions: 45000, clicks: 1440, leads: 28, spend: 1064,
    headline: 'Cut Energy Bills by 30%', primaryText: 'Upgrade to energy-efficient windows today. Free in-home estimate. Limited spots available this month.'
  },
  {
    id: `ad-${clientId}-2`, clientId, adSetId, name: 'Before/After Carousel',
    format: 'Carousel', status: 'Active', performanceScore: 8,
    scoreHistory: [5, 6, 7, 7, 7, 8, 8, 8, 7, 8, 8, 8, 8, 8],
    ctr: 2.8, cpl: 44, frequency: 2.1, impressions: 38000, clicks: 1064, leads: 21, spend: 924,
    headline: 'Transform Your Home in Days', primaryText: 'See the stunning results our customers achieved. New windows, new look, new energy savings.'
  },
  {
    id: `ad-${clientId}-3`, clientId, adSetId, name: 'Testimonial Video 30s',
    format: 'Video', status: 'Active', performanceScore: 7,
    scoreHistory: [7, 8, 8, 8, 7, 7, 7, 7, 6, 7, 7, 7, 7, 7],
    ctr: 2.2, cpl: 52, frequency: 2.6, impressions: 29000, clicks: 638, leads: 14, spend: 728,
    headline: 'Real Customers, Real Results', primaryText: 'Hear from Dallas homeowners who saved thousands with ProWindow Co.'
  },
  {
    id: `ad-${clientId}-4`, clientId, adSetId, name: 'Urgency Offer Static',
    format: 'Single Image', status: 'Active', performanceScore: 6,
    scoreHistory: [8, 8, 7, 7, 7, 6, 6, 6, 6, 5, 6, 6, 6, 6],
    ctr: 1.9, cpl: 61, frequency: 3.1, impressions: 22000, clicks: 418, leads: 9, spend: 549,
    headline: 'Limited Time: 0% Financing', primaryText: 'Act now - this offer ends soon. Get new windows with no money down and 0% financing for 18 months.'
  },
  {
    id: `ad-${clientId}-5`, clientId, adSetId, name: 'Story Format - Quick Tip',
    format: 'Story', status: 'Paused', performanceScore: 3,
    scoreHistory: [6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 3, 3, 3],
    ctr: 0.8, cpl: 142, frequency: 4.2, impressions: 18000, clicks: 144, leads: 2, spend: 284,
    headline: '5 Signs You Need New Windows', primaryText: 'Swipe up to learn when its time to replace your windows and save on energy bills.'
  },
  {
    id: `ad-${clientId}-6`, clientId, adSetId, name: 'Competitor Comparison Ad',
    format: 'Single Image', status: 'Active', performanceScore: 5,
    scoreHistory: [4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
    ctr: 1.5, cpl: 75, frequency: 2.9, impressions: 16000, clicks: 240, leads: 5, spend: 375,
    headline: 'Compare & Save on Windows', primaryText: 'Why pay more? Get the same quality at 20% less. See how we compare to the big brands.'
  }
];

const generateRecommendations = (clientId: string, name: string): Recommendation[] => {
  const isCritical = clientId === 'client-2'; // Coastal Door is in trouble
  return [
    ...(isCritical ? [{
      id: `rec-${clientId}-0`, clientId, priority: 'CRITICAL' as const,
      category: 'CPL Spike',
      title: 'CPL 65% Over Benchmark — Immediate Action Required',
      description: `${name} CPL has reached $127.80 over the last 7 days, 69% above your $75 target. The "Impact Windows - Hurricane Season" campaign is the primary driver. Pause the 2 lowest-performing ad sets and refresh creative immediately. Do not let this run another 48 hours at current pace.`,
      expectedImpact: 'Potential CPL reduction of $40-60 within 5 days'
    }] : []),
    {
      id: `rec-${clientId}-1`, clientId, priority: isCritical ? 'HIGH' as const : 'HIGH' as const,
      category: 'Creative Optimization',
      title: isCritical ? 'Replace all ads with frequency > 3.0 immediately' : 'Refresh fatigued creatives',
      description: isCritical
        ? `3 ads in ${name} have frequency above 3.5. The Lookalike Audience ad set has reached 4.1 frequency with CTR dropping 41% WoW. Create replacement creatives using the financing offer angle — competitors are not running this.`
        : `2 ads in the ${name} account have frequency above 3.5 and declining CTR. Replace these with fresh variations to prevent audience fatigue.`,
      expectedImpact: 'Est. +15-25% CPL improvement'
    },
    {
      id: `rec-${clientId}-2`, clientId, priority: isCritical ? 'HIGH' as const : 'HIGH' as const,
      category: 'Budget Allocation',
      title: isCritical ? 'Reduce daily budget caps by 30% until CPL stabilizes' : 'Reallocate budget from underperformers',
      description: isCritical
        ? `At current spend rate, ${name} will overspend monthly budget by $2,400. Lower daily caps on the "Impact Windows" campaign from $233/day to $163/day. Do not pause entire campaigns — just reduce spend until new creatives prove out.`
        : 'Campaign "Storm Protection - Awareness" has spent 50% of budget with zero leads. Pause and reallocate to top-performing lead gen campaigns.',
      expectedImpact: isCritical ? 'Saves $2,400, stabilizes budget pacing' : 'Est. +12 additional leads/month'
    },
    {
      id: `rec-${clientId}-3`, clientId, priority: 'MEDIUM' as const,
      category: 'Audience Expansion',
      title: 'Test new lookalike audience',
      description: 'Create a 3% lookalike audience from your best leads (LTV > $8,000) to expand reach while maintaining quality.',
      expectedImpact: 'Est. 20-30% reach increase'
    },
    {
      id: `rec-${clientId}-4`, clientId, priority: 'MEDIUM' as const,
      category: 'Seasonal Opportunity',
      title: clientId === 'client-4' ? 'Monsoon season prep — launch urgency campaign in 3 weeks' : 'Spring remodeling season — increase budget 20%',
      description: clientId === 'client-4'
        ? 'Phoenix monsoon season starts July. Homeowners actively search for storm protection windows in June-July. Launch a "Monsoon-Ready Windows" campaign 3 weeks before season to capture early demand at lower CPL before competitors ramp up.'
        : 'Spring remodeling season (April-June) drives a 40% increase in window replacement searches. Recommend increasing monthly budget from current level by 20% and launching a spring-specific creative with seasonal urgency.',
      expectedImpact: 'Est. +20-35% lead volume increase during peak'
    },
    {
      id: `rec-${clientId}-5`, clientId, priority: 'LOW' as const,
      category: 'Creative Testing',
      title: 'Test video format for top ad set',
      description: 'Your best-performing image ad could be converted to a 15-second video testimonial. Video typically outperforms images by 30% in this market.',
      expectedImpact: 'Est. +8-12 additional leads/month'
    }
  ];
};

const generateMarketResearch = (clientId: string, clientName: string): MarketResearch => ({
  clientId,
  competitors: [
    {
      id: `comp-${clientId}-1`, name: 'HomeStars Windows', estimatedSpendRange: '$8k-$12k/mo',
      activeAds: 24, topOffer: '20% Off Installation', reviewScore: 4.2, reviewCount: 287,
      sentiment: 'positive', keywords: ['affordable', 'fast', 'reliable', 'warranty']
    },
    {
      id: `comp-${clientId}-2`, name: 'ClearView Solutions', estimatedSpendRange: '$15k-$22k/mo',
      activeAds: 41, topOffer: '0% Financing 24mo', reviewScore: 3.8, reviewCount: 156,
      sentiment: 'neutral', keywords: ['financing', 'quality', 'delayed', 'premium']
    },
    {
      id: `comp-${clientId}-3`, name: 'Budget Window Pros', estimatedSpendRange: '$3k-$6k/mo',
      activeAds: 12, topOffer: 'Free Quote + $500 Off', reviewScore: 3.2, reviewCount: 89,
      sentiment: 'negative', keywords: ['cheap', 'issues', 'followup', 'price']
    },
    {
      id: `comp-${clientId}-4`, name: 'Elite Glass & Doors', estimatedSpendRange: '$10k-$16k/mo',
      activeAds: 31, topOffer: 'Lifetime Warranty', reviewScore: 4.6, reviewCount: 412,
      sentiment: 'positive', keywords: ['excellent', 'professional', 'luxury', 'trusted']
    }
  ],
  radarData: [
    { subject: 'Pricing Transparency', [clientName]: 7, 'HomeStars Windows': 8, 'ClearView Solutions': 5, 'Budget Window Pros': 9 },
    { subject: 'Urgency Tactics', [clientName]: 6, 'HomeStars Windows': 9, 'ClearView Solutions': 7, 'Budget Window Pros': 8 },
    { subject: 'Social Proof', [clientName]: 8, 'HomeStars Windows': 7, 'ClearView Solutions': 6, 'Budget Window Pros': 4 },
    { subject: 'Guarantee Messaging', [clientName]: 9, 'HomeStars Windows': 6, 'ClearView Solutions': 8, 'Budget Window Pros': 5 },
    { subject: 'Financing Offers', [clientName]: 5, 'HomeStars Windows': 6, 'ClearView Solutions': 9, 'Budget Window Pros': 4 },
    { subject: 'Visual Quality', [clientName]: 8, 'HomeStars Windows': 7, 'ClearView Solutions': 8, 'Budget Window Pros': 5 }
  ],
  messagingMatrix: [
    { company: clientName, x: 0.2, y: 0.6, color: '#D4AF37' },
    { company: 'HomeStars Windows', x: -0.4, y: 0.3, color: '#6B7280' },
    { company: 'ClearView Solutions', x: 0.6, y: -0.2, color: '#9CA3AF' },
    { company: 'Budget Window Pros', x: -0.7, y: 0.1, color: '#4B5563' }
  ],
  sentimentData: [
    { company: clientName, rating: 4.4, reviewCount: 324, color: '#22C55E', keywords: ['professional', 'quality', 'on time', 'clean'] },
    { company: 'HomeStars Windows', rating: 4.2, reviewCount: 287, color: '#22C55E', keywords: ['affordable', 'fast', 'reliable', 'warranty'] },
    { company: 'ClearView Solutions', rating: 3.8, reviewCount: 156, color: '#F59E0B', keywords: ['financing', 'quality', 'delayed', 'premium'] },
    { company: 'Budget Window Pros', rating: 3.2, reviewCount: 89, color: '#EF4444', keywords: ['cheap', 'issues', 'followup', 'price'] }
  ],
  adVolumeData: [
    { week: 'Week 1', [clientName]: 18, 'HomeStars Windows': 24, 'ClearView Solutions': 41, 'Budget Window Pros': 12 },
    { week: 'Week 2', [clientName]: 22, 'HomeStars Windows': 27, 'ClearView Solutions': 38, 'Budget Window Pros': 14 },
    { week: 'Week 3', [clientName]: 20, 'HomeStars Windows': 23, 'ClearView Solutions': 44, 'Budget Window Pros': 11 },
    { week: 'Week 4', [clientName]: 25, 'HomeStars Windows': 29, 'ClearView Solutions': 40, 'Budget Window Pros': 13 }
  ]
});

export const clients: Client[] = [
  {
    id: 'client-1', name: 'ProWindow Co', location: 'Dallas, TX',
    status: 'Active', monthlySpend: 8400, leads: 142, cpl: 59,
    cplTrend: -8.4, benchmarkCPL: 75, industry: 'Windows & Doors',
    initials: 'PW', avatarColor: '#1D4ED8', metaAccountId: 'act_12345678901',
    campaigns: proWindowCampaigns,
    adSets: generateAdSets('client-1', 'c1-1', 'Window Replacement'),
    ads: generateAds('client-1', 'as-client-1-1'),
    recommendations: generateRecommendations('client-1', 'ProWindow Co'),
    marketResearch: generateMarketResearch('client-1', 'ProWindow Co')
  },
  {
    id: 'client-2', name: 'Coastal Door Systems', location: 'Miami, FL',
    status: 'Alert', monthlySpend: 12200, leads: 98, cpl: 124,
    cplTrend: 22.3, benchmarkCPL: 75, industry: 'Windows & Doors',
    initials: 'CD', avatarColor: '#0891B2', metaAccountId: 'act_23456789012',
    campaigns: coastalCampaigns,
    adSets: generateAdSets('client-2', 'c2-1', 'Impact Windows'),
    ads: generateAds('client-2', 'as-client-2-1'),
    recommendations: generateRecommendations('client-2', 'Coastal Door Systems'),
    marketResearch: generateMarketResearch('client-2', 'Coastal Door Systems')
  },
  {
    id: 'client-3', name: 'Premier Windows', location: 'Chicago, IL',
    status: 'Active', monthlySpend: 6800, leads: 187, cpl: 36,
    cplTrend: -12.1, benchmarkCPL: 75, industry: 'Windows & Doors',
    initials: 'PW', avatarColor: '#7C3AED', metaAccountId: 'act_34567890123',
    campaigns: premierCampaigns,
    adSets: generateAdSets('client-3', 'c3-1', 'Energy Windows'),
    ads: generateAds('client-3', 'as-client-3-1'),
    recommendations: generateRecommendations('client-3', 'Premier Windows'),
    marketResearch: generateMarketResearch('client-3', 'Premier Windows')
  },
  {
    id: 'client-4', name: 'SunShield Windows', location: 'Phoenix, AZ',
    status: 'Active', monthlySpend: 9100, leads: 203, cpl: 45,
    cplTrend: -5.2, benchmarkCPL: 75, industry: 'Windows & Doors',
    initials: 'SW', avatarColor: '#DC2626', metaAccountId: 'act_45678901234',
    campaigns: sunshieldCampaigns,
    adSets: generateAdSets('client-4', 'c4-1', 'Solar Windows'),
    ads: generateAds('client-4', 'as-client-4-1'),
    recommendations: generateRecommendations('client-4', 'SunShield Windows'),
    marketResearch: generateMarketResearch('client-4', 'SunShield Windows')
  },
  {
    id: 'client-5', name: 'Northeast Glass', location: 'Boston, MA',
    status: 'Paused', monthlySpend: 0, leads: 0, cpl: 0,
    cplTrend: 0, benchmarkCPL: 75, industry: 'Windows & Doors',
    initials: 'NG', avatarColor: '#065F46', metaAccountId: 'act_56789012345',
    campaigns: [],
    adSets: [],
    ads: [],
    recommendations: [],
    marketResearch: generateMarketResearch('client-5', 'Northeast Glass')
  },
  {
    id: 'client-6', name: 'Pacific View Windows', location: 'Seattle, WA',
    status: 'Active', monthlySpend: 7300, leads: 156, cpl: 47,
    cplTrend: -3.8, benchmarkCPL: 75, industry: 'Windows & Doors',
    initials: 'PV', avatarColor: '#9333EA', metaAccountId: 'act_67890123456',
    campaigns: pacificCampaigns,
    adSets: generateAdSets('client-6', 'c6-1', 'Pacific Windows'),
    ads: generateAds('client-6', 'as-client-6-1'),
    recommendations: generateRecommendations('client-6', 'Pacific View Windows'),
    marketResearch: generateMarketResearch('client-6', 'Pacific View Windows')
  }
];

// ============= ALERTS =============

export const alerts: Alert[] = [
  {
    id: 'alert-1', clientId: 'client-2', clientName: 'Coastal Door Systems',
    severity: 'CRITICAL', type: 'CPL Spike',
    title: 'CPL 65% Over Benchmark',
    description: 'Campaign "Impact Windows - Hurricane Season" CPL reached $127.80, far exceeding $75 benchmark.',
    recommendedAction: 'Pause underperforming ad sets, refresh creative, review audience targeting',
    timestamp: '2024-04-10T08:30:00Z', dismissed: false
  },
  {
    id: 'alert-2', clientId: 'client-2', clientName: 'Coastal Door Systems',
    severity: 'CRITICAL', type: 'Budget Overspend',
    title: 'Monthly Budget on Track to Overspend',
    description: 'At current spend rate, Coastal Door Systems will exceed monthly budget by $2,400.',
    recommendedAction: 'Lower daily budget caps by 20% or pause 1-2 campaigns immediately',
    timestamp: '2024-04-10T07:15:00Z', dismissed: false
  },
  {
    id: 'alert-3', clientId: 'client-1', clientName: 'ProWindow Co',
    severity: 'HIGH', type: 'Creative Fatigue',
    title: 'Ad Frequency Above 3.5',
    description: '"Urgency Offer Static" ad has reached frequency 4.2. CTR dropped 38% in last 7 days.',
    recommendedAction: 'Refresh ad creative. Consider new offer angle or visual approach.',
    timestamp: '2024-04-09T14:00:00Z', dismissed: false
  },
  {
    id: 'alert-4', clientId: 'client-3', clientName: 'Premier Windows',
    severity: 'HIGH', type: 'Audience Saturation',
    title: 'Lookalike Audience Near Saturation',
    description: 'Ad Set "Lookalike Audience" reach has plateaued. Frequency is 3.8 with declining unique reach.',
    recommendedAction: 'Expand lookalike to 3-5% or create new interest-based audience',
    timestamp: '2024-04-09T11:45:00Z', dismissed: false
  },
  {
    id: 'alert-5', clientId: 'client-4', clientName: 'SunShield Windows',
    severity: 'MEDIUM', type: 'CTR Drop',
    title: 'CTR Dropped 15% Week-Over-Week',
    description: 'Campaign "Desert Door Solutions" CTR fell from 2.4% to 2.1% over the past 7 days.',
    recommendedAction: 'A/B test new headlines. Consider adding social proof elements.',
    timestamp: '2024-04-08T16:20:00Z', dismissed: false
  },
  {
    id: 'alert-6', clientId: 'client-6', clientName: 'Pacific View Windows',
    severity: 'MEDIUM', type: 'Budget Utilization',
    title: 'Budget Under-Utilized',
    description: '"Seattle Door Install" campaign is only spending 82% of daily budget. Missing impressions.',
    recommendedAction: 'Broaden audience targeting or increase bid by 10-15%',
    timestamp: '2024-04-08T09:30:00Z', dismissed: false
  },
  {
    id: 'alert-7', clientId: 'client-1', clientName: 'ProWindow Co',
    severity: 'LOW', type: 'New Competitor',
    title: 'New Competitor Detected in Market',
    description: 'HomeStars Windows launched 8 new ads in the Dallas area targeting your core keywords.',
    recommendedAction: 'Review competitor messaging and update your differentiation angle',
    timestamp: '2024-04-07T13:00:00Z', dismissed: false
  },
  {
    id: 'alert-8', clientId: 'client-3', clientName: 'Premier Windows',
    severity: 'LOW', type: 'Seasonal Opportunity',
    title: 'Spring Replacement Season Peak',
    description: 'Google Trends shows "window replacement Chicago" searches up 34% this week.',
    recommendedAction: 'Increase budget 20% to capture peak season demand',
    timestamp: '2024-04-07T08:00:00Z', dismissed: false
  }
];

// ============= TIME SERIES DATA =============

export const generateTimeSeries = (days: number): TimeSeriesPoint[] => {
  const data: TimeSeriesPoint[] = [];
  const now = new Date();
  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const baseSpend = 1400 + Math.random() * 400;
    const baseLeads = 22 + Math.floor(Math.random() * 12);
    data.push({
      date: dateStr,
      spend: Math.round(baseSpend),
      leads: baseLeads,
      cpl: Math.round(baseSpend / baseLeads)
    });
  }
  return data;
};

export const timeSeriesData30 = generateTimeSeries(30);
export const timeSeriesData60 = generateTimeSeries(60);
export const timeSeriesData90 = generateTimeSeries(90);

// ============= SEASONAL TRENDS =============

export const seasonalTrendsData = [
  { month: 'Jan', windowReplacement: 42, doorInstallation: 38, heat: 'low' },
  { month: 'Feb', windowReplacement: 45, doorInstallation: 41, heat: 'low' },
  { month: 'Mar', windowReplacement: 68, doorInstallation: 62, heat: 'medium' },
  { month: 'Apr', windowReplacement: 88, doorInstallation: 79, heat: 'high' },
  { month: 'May', windowReplacement: 95, doorInstallation: 88, heat: 'peak' },
  { month: 'Jun', windowReplacement: 89, doorInstallation: 82, heat: 'high' },
  { month: 'Jul', windowReplacement: 76, doorInstallation: 71, heat: 'medium' },
  { month: 'Aug', windowReplacement: 74, doorInstallation: 68, heat: 'medium' },
  { month: 'Sep', windowReplacement: 85, doorInstallation: 78, heat: 'high' },
  { month: 'Oct', windowReplacement: 91, doorInstallation: 84, heat: 'peak' },
  { month: 'Nov', windowReplacement: 62, doorInstallation: 58, heat: 'medium' },
  { month: 'Dec', windowReplacement: 44, doorInstallation: 40, heat: 'low' }
];

// ============= TEMPLATES =============

export const templates: Template[] = [
  {
    id: 'tmpl-1', name: 'Free Quote Hero', category: 'Free Quote', format: 'Single Image',
    performance: 'Hall of Fame', score: 9.2, cplAchieved: 38, timesUsed: 47,
    tags: ['window', 'lead gen', 'hero image', 'free quote']
  },
  {
    id: 'tmpl-2', name: 'Before/After Reveal Carousel', category: 'Free Quote', format: 'Carousel',
    performance: 'Hall of Fame', score: 8.8, cplAchieved: 42, timesUsed: 31,
    tags: ['before after', 'transformation', 'carousel', 'social proof']
  },
  {
    id: 'tmpl-3', name: '20% Off This Month', category: '% Discount', format: 'Single Image',
    performance: 'Proven', score: 7.9, cplAchieved: 52, timesUsed: 23,
    tags: ['discount', 'urgency', 'offer', 'limited time']
  },
  {
    id: 'tmpl-4', name: 'Spring Season Rush', category: 'Seasonal', format: 'Video 15s',
    performance: 'Proven', score: 7.4, cplAchieved: 48, timesUsed: 18,
    tags: ['spring', 'seasonal', 'video', 'energy savings']
  },
  {
    id: 'tmpl-5', name: '0% Financing 18 Months', category: 'Financing', format: 'Single Image',
    performance: 'Proven', score: 8.1, cplAchieved: 45, timesUsed: 29,
    tags: ['financing', 'no money down', 'budget friendly', 'offer']
  },
  {
    id: 'tmpl-6', name: 'Lifetime Warranty Story', category: 'Warranty', format: 'Story',
    performance: 'Proven', score: 6.8, cplAchieved: 61, timesUsed: 14,
    tags: ['warranty', 'trust', 'lifetime', 'story format']
  },
  {
    id: 'tmpl-7', name: 'Hurricane Season Video', category: 'Seasonal', format: 'Video 30s',
    performance: 'Proven', score: 7.6, cplAchieved: 55, timesUsed: 9,
    tags: ['hurricane', 'impact windows', 'seasonal', 'video', 'safety']
  },
  {
    id: 'tmpl-8', name: '15% Senior Discount', category: '% Discount', format: 'Single Image',
    performance: 'Experimental', score: 5.3, cplAchieved: 78, timesUsed: 4,
    tags: ['senior', 'discount', 'demographic', 'experimental']
  }
];

// ============= AGGREGATED STATS =============

export const dashboardStats = {
  totalSpend: 44000,
  totalLeads: 786,
  blendedCPL: 56,
  benchmarkCPL: 75,
  activeAccounts: 5,
  totalAccounts: 6,
  criticalAlerts: 3,
};
