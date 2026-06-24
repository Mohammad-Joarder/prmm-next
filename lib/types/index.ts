export type UserRole = 'merchant' | 'ecc' | 'agency' | 'admin'

export type ProductGroup = 'event' | 'awareness' | 'direct'

export type CampaignStatus = 'live' | 'paused' | 'review' | 'ended' | 'draft'

export type MerchantStatus = 'healthy' | 'attention' | 'renewal' | 'new'

export interface Merchant {
  id: string
  name: string
  nameJa: string
  plan: 'Growth' | 'Pro' | 'Enterprise'
  ecc: string
  eccId: string
  status: MerchantStatus
  spend7d: number
  roas7d: number
  impressions7d: number
  orders7d: number
  currentCredits: number
  usedCredits: number
  category: string
  shopRank: 'S' | 'A' | 'B' | 'C' | 'D' | 'E'
  joinedAt: string
  timezone: string
}

export interface Campaign {
  id: string
  merchantId: string
  name: string
  productGroup: ProductGroup
  status: CampaignStatus
  channel: string
  mode: 'auto' | 'semi' | 'manual'
  dailyBudget: number
  totalBudget: number
  startDate: string
  endDate: string
  spend7d: number
  impressions7d: number
  clicks7d: number
  orders7d: number
  roas7d: number | null
  reach7d: number
  ctr7d: number
  cpc7d: number
  bidStrategy: string
  subProducts?: SubProductConfig[]
  keywords?: Keyword[]
  itemBids?: ItemBid[]
  excludeItems?: ExcludeItem[]
  bidMultipliers?: BidMultiplier[]
  audienceIds?: string[]
  aiRecommendations?: AiRecommendation[]
  autoActivities?: AutoActivity[]
  extensions: string[]
  createdAt: string
}

export type SubProductType =
  | 'RPP' | 'BTA' | 'ITA' | 'BTA_GENRE' | 'CA' | 'CPA'
  | 'RPP_EXP_PMAX' | 'TDA_EXP_PSO'
  | 'TDA' | 'TDA_KW' | 'CPD'

export interface SubProductConfig {
  type: SubProductType
  autoManaged: boolean
  dailyBudget?: number
  bidStrategy?: string
  targetRoas?: number
  googleAdsAccount?: string
  merchantCenterId?: string
  metaAdAccount?: string
  metaPixelId?: string
  metaCatalogId?: string
  status: 'pending' | 'live' | 'paused'
}

export interface Keyword {
  text: string
  bid: number | null
  matchType: 'broad' | 'phrase' | 'exact'
  ngStatus: 'ok' | 'review' | 'blocked'
  impressions7d: number
  clicks7d: number
  ctr7d: number
}

export interface ItemBid {
  itemId: string
  itemName: string
  cpc: number
}

export interface ExcludeItem {
  itemId: string
  itemName: string
  reason: string
}

export interface AiRecommendation {
  id: string
  type: 'cpc' | 'budget' | 'keyword' | 'item' | 'bid_strategy'
  title: string
  currentValue?: string
  recommendedValue?: string
  expectedImpact: string
  confidence: number
}

export interface AutoActivity {
  timestamp: string
  type: 'bid' | 'budget' | 'keyword' | 'ng' | 'roas' | 'pacing' | 'item'
  action: string
  detail: string
  impact?: string
}

export interface BidMultiplier {
  id: string
  label: string
  category: 'device' | 'time' | 'event'
  multiplier: number
  active: boolean
}

export interface ReportData {
  days: string[]
  spend: number[]
  orders: number[]
  impressions: number[]
  roas: number[]
  totals: {
    spend: number
    orders: number
    roas: number
    impressions: number
    clicks: number
    ctr: number
    cpc: number
  }
  productGroupBreakdown: {
    event: { spendPct: number; spend: number }
    awareness: { spendPct: number; spend: number }
    direct: { spendPct: number; spend: number }
  }
}

export interface AudienceSegment {
  id: string
  name: string
  source: 'crm' | 'pixel' | 'first_party' | 'ai_lookalike' | 'behavioral'
  description: string
  size: number
  status: 'active' | 'building' | 'ready'
  readyStatus: string
  createdAt: string
}

export interface Invoice {
  id: string
  period: string
  amount: number
  paid: boolean
  issuedAt: string
}

export interface BillingData {
  currentCredits: number
  usedCredits: number
  invoices: Invoice[]
}

export interface ApiEndpoint {
  key: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  path: string
  description: string
  scope: string
  serviceOwner: string
  requestBody?: string
  responseBody: string
  params?: { name: string; in: 'path' | 'query'; required: boolean; description: string }[]
}

export interface WebhookEvent {
  id: string
  type: string
  merchantId?: string
  campaignId?: string
  payload: Record<string, unknown>
  deliveredAt: string
  status: 'delivered' | 'failed' | 'pending'
}

export interface AuditEntry {
  id: string
  timestamp: string
  actorType: 'merchant' | 'ecc' | 'agency_api' | 'system'
  actorId: string
  action: string
  target: string
  detail: string
  merchantId?: string
}

export interface EccAction {
  id: string
  type: 'upsell' | 'attention' | 'roas_drop' | 'renewal' | 'extension_opportunity'
  merchantId: string
  merchantName: string
  title: string
  aiRationale: string
  impact: string
  priority: number
}

export interface ProductGroupConfig {
  key: ProductGroup
  creative_formats: string[]
  bid_strategies: string[]
  extensions: string[]
  max_daily_budget: number
  min_daily_budget: number
  review_sla_minutes: number
  version: string
}

export interface NgRule {
  id: string
  name: string
  pattern: string
  action: 'block' | 'review'
  scope: 'all' | ProductGroup
  createdAt: string
  createdBy: string
}

export interface ServiceStatus {
  name: string
  layer: 'foundation' | 'cmp' | 'rap'
  technology: string
  status: 'operational' | 'degraded' | 'down'
  latency: number
  uptime: number
  lastIncident?: string
}

export interface MigrationPhase {
  number: number
  name: string
  description: string
  status: 'complete' | 'in-progress' | 'planned'
  progress: number
  eta: string
}
