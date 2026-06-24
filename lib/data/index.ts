import type {
  Merchant, Campaign, ReportData, AudienceSegment, BillingData,
  ApiEndpoint, WebhookEvent, AuditEntry, EccAction, ProductGroupConfig,
  NgRule, ServiceStatus, MigrationPhase, AiRecommendation, AutoActivity, BidMultiplier
} from '@/lib/types'

export const merchants: Record<string, Merchant> = {
  sano: {
    id: 'mch_8841200', name: 'Sano Yarn Goods Co.', nameJa: '佐野毛糸商店',
    plan: 'Growth', ecc: 'Tanaka Keiko', eccId: 'ecc_001',
    status: 'healthy', spend7d: 487200, roas7d: 3.2, impressions7d: 1482000,
    orders7d: 148, currentCredits: 320000, usedCredits: 212500,
    category: 'Hobbies & Crafts', shopRank: 'A', joinedAt: '2021-04-01', timezone: 'Asia/Tokyo'
  },
  hayashi: {
    id: 'mch_7723410', name: 'Hayashi Home & Kitchen', nameJa: '林ホームキッチン',
    plan: 'Pro', ecc: 'Tanaka Keiko', eccId: 'ecc_001',
    status: 'attention', spend7d: 312400, roas7d: 1.8, impressions7d: 890000,
    orders7d: 56, currentCredits: 180000, usedCredits: 171000,
    category: 'Home & Living', shopRank: 'B', joinedAt: '2020-09-15', timezone: 'Asia/Tokyo'
  },
  tsuru: {
    id: 'mch_6612005', name: 'Tsuru Electronics', nameJa: '鶴エレクトロニクス',
    plan: 'Enterprise', ecc: 'Yamamoto Ren', eccId: 'ecc_002',
    status: 'healthy', spend7d: 1240000, roas7d: 4.8, impressions7d: 3200000,
    orders7d: 596, currentCredits: 1500000, usedCredits: 620000,
    category: 'Electronics', shopRank: 'S', joinedAt: '2019-03-20', timezone: 'Asia/Tokyo'
  },
  kobe: {
    id: 'mch_5509871', name: 'Kobe Sweets Factory', nameJa: '神戸スイーツ工場',
    plan: 'Growth', ecc: 'Tanaka Keiko', eccId: 'ecc_001',
    status: 'renewal', spend7d: 98400, roas7d: 2.4, impressions7d: 410000,
    orders7d: 24, currentCredits: 12000, usedCredits: 11800,
    category: 'Food & Gourmet', shopRank: 'C', joinedAt: '2022-07-10', timezone: 'Asia/Tokyo'
  },
  yamamoto: {
    id: 'mch_4481234', name: 'Yamamoto Sports Lab', nameJa: '山本スポーツラボ',
    plan: 'Pro', ecc: 'Yamamoto Ren', eccId: 'ecc_002',
    status: 'healthy', spend7d: 560000, roas7d: 3.7, impressions7d: 1680000,
    orders7d: 207, currentCredits: 750000, usedCredits: 280000,
    category: 'Sports & Outdoors', shopRank: 'A', joinedAt: '2020-01-08', timezone: 'Asia/Tokyo'
  },
  fujiwara: {
    id: 'mch_3312890', name: 'Fujiwara Beauty Co.', nameJa: '藤原ビューティー',
    plan: 'Growth', ecc: 'Tanaka Keiko', eccId: 'ecc_001',
    status: 'attention', spend7d: 145200, roas7d: 1.4, impressions7d: 520000,
    orders7d: 20, currentCredits: 90000, usedCredits: 82000,
    category: 'Beauty & Health', shopRank: 'C', joinedAt: '2023-02-14', timezone: 'Asia/Tokyo'
  }
}

export const campaigns: Campaign[] = [
  {
    id: 'cmp_4471', merchantId: 'mch_8841200', name: '夏糸コレクション — RPP検索',
    productGroup: 'direct', status: 'live', channel: 'RPP Search', mode: 'auto',
    dailyBudget: 18000, totalBudget: 540000, startDate: '2026-06-01', endDate: '2026-06-30',
    spend7d: 124800, impressions7d: 182000, clicks7d: 3640, orders7d: 112, roas7d: 3.8,
    reach7d: 0, ctr7d: 2.0, cpc7d: 34.3, bidStrategy: 'Target ROAS 3.5x', extensions: ['google'],
    createdAt: '2026-05-28',
    audienceIds: ['aud_001', 'aud_003'],
    keywords: [
      { text: '毛糸 夏', bid: null, matchType: 'broad', ngStatus: 'ok', impressions7d: 42000, clicks7d: 840, ctr7d: 2.0 },
      { text: 'サマーヤーン', bid: null, matchType: 'phrase', ngStatus: 'ok', impressions7d: 31000, clicks7d: 650, ctr7d: 2.1 },
      { text: 'コットン糸 手芸', bid: null, matchType: 'exact', ngStatus: 'ok', impressions7d: 28000, clicks7d: 580, ctr7d: 2.1 },
      { text: '無料サンプル', bid: null, matchType: 'broad', ngStatus: 'blocked', impressions7d: 0, clicks7d: 0, ctr7d: 0 },
    ],
    bidMultipliers: [
      { id: 'bm_01', label: 'スマートフォン', category: 'device', multiplier: 1.15, active: true },
      { id: 'bm_02', label: 'PC', category: 'device', multiplier: 1.0, active: false },
      { id: 'bm_03', label: '夜間 (20:00–24:00)', category: 'time', multiplier: 1.25, active: true },
    ],
    aiRecommendations: [
      { id: 'rec_01', type: 'keyword', title: 'キーワード追加: 夏糸 編み物', currentValue: undefined, recommendedValue: '追加 (CPC ¥28)', expectedImpact: '+12% クリック数', confidence: 82 },
      { id: 'rec_02', type: 'cpc', title: 'コットン糸 手芸 の入札引き上げ', currentValue: '¥34 (自動)', recommendedValue: '¥38', expectedImpact: '+8% 表示回数', confidence: 74 },
      { id: 'rec_03', type: 'budget', title: '日予算を ¥20,000 に増額', currentValue: '¥18,000', recommendedValue: '¥20,000', expectedImpact: '+6% ROAS達成確率', confidence: 68 },
    ],
    autoActivities: [
      { timestamp: '2026-06-21 14:32', type: 'bid', action: 'Bid Management Serviceが入札調整', detail: 'サマーヤーン: ¥31→¥36 (競合入札+18%を検知)', impact: '+5% IMP' },
      { timestamp: '2026-06-21 11:15', type: 'keyword', action: 'AI Campaign AssistantがKW追加提案を採用', detail: '毛糸 サマー → 自動ブロード拡張', impact: '新規リーチ +4.2k' },
      { timestamp: '2026-06-21 08:00', type: 'pacing', action: 'Budget Controllerが配信ペース調整', detail: '前日超過 +4% → 本日予算 ¥17,280 に微調整', impact: '月次予算保護' },
      { timestamp: '2026-06-20 22:00', type: 'ng', action: 'NG Management Serviceがキーワードブロック', detail: '「確実に効く」パターン検出 → 自動除外', impact: 'コンプライアンス維持' },
      { timestamp: '2026-06-20 18:45', type: 'roas', action: 'Bid Management ServiceがROAS最適化', detail: '目標ROAS 3.5x達成 → 入札上限を+12%拡大', impact: 'ROAS 3.8x 達成' },
      { timestamp: '2026-06-20 09:30', type: 'item', action: 'Item Recommendationがアイテム候補を追加', detail: 'アクリル糸300g ← GSP在庫スコア上位', impact: 'CTR +0.3%' },
    ],
  },
  {
    id: 'cmp_4472', merchantId: 'mch_8841200', name: 'ブランド認知 — TDA DSP',
    productGroup: 'awareness', status: 'live', channel: 'TDA DSP', mode: 'auto',
    dailyBudget: 9000, totalBudget: 270000, startDate: '2026-06-01', endDate: '2026-07-31',
    spend7d: 62800, impressions7d: 610000, clicks7d: 4880, orders7d: 11, roas7d: 1.8,
    reach7d: 310000, ctr7d: 0.8, cpc7d: 12.9, bidStrategy: 'Target CPM', extensions: ['meta'],
    createdAt: '2026-05-29', keywords: []
  },
  {
    id: 'cmp_4473', merchantId: 'mch_8841200', name: '夏イベント — CPDバナー',
    productGroup: 'event', status: 'live', channel: 'CPD Display', mode: 'auto',
    dailyBudget: 12000, totalBudget: 96000, startDate: '2026-06-10', endDate: '2026-07-10',
    spend7d: 84000, impressions7d: 580000, clicks7d: 2900, orders7d: 0, roas7d: null,
    reach7d: 580000, ctr7d: 0.5, cpc7d: 29.0, bidStrategy: 'Max Reach', extensions: [],
    createdAt: '2026-06-08', keywords: []
  },
  {
    id: 'cmp_4474', merchantId: 'mch_8841200', name: 'CA クーポン — 夏限定',
    productGroup: 'direct', status: 'paused', channel: 'CA', mode: 'manual',
    dailyBudget: 5000, totalBudget: 150000, startDate: '2026-05-15', endDate: '2026-06-15',
    spend7d: 0, impressions7d: 0, clicks7d: 0, orders7d: 0, roas7d: null,
    reach7d: 0, ctr7d: 0, cpc7d: 0, bidStrategy: 'Fixed CPC', extensions: [],
    createdAt: '2026-05-10', keywords: [],
    itemBids: [],
    excludeItems: [],
  },
  {
    id: 'cmp_4476', merchantId: 'mch_8841200', name: '秋毛糸 — RPP手動入札',
    productGroup: 'direct', status: 'live', channel: 'RPP Search', mode: 'manual',
    dailyBudget: 12000, totalBudget: 360000, startDate: '2026-06-15', endDate: '2026-09-30',
    spend7d: 78400, impressions7d: 148000, clicks7d: 2960, orders7d: 84, roas7d: 2.9,
    reach7d: 0, ctr7d: 2.0, cpc7d: 26.5, bidStrategy: 'Fixed CPC', extensions: [],
    createdAt: '2026-06-14',
    keywords: [
      { text: '毛糸 秋', bid: 32, matchType: 'broad', ngStatus: 'ok', impressions7d: 38000, clicks7d: 760, ctr7d: 2.0 },
      { text: 'ウール糸 手芸', bid: 45, matchType: 'phrase', ngStatus: 'ok', impressions7d: 24000, clicks7d: 528, ctr7d: 2.2 },
      { text: 'アクリル毛糸', bid: 28, matchType: 'exact', ngStatus: 'ok', impressions7d: 19000, clicks7d: 380, ctr7d: 2.0 },
      { text: 'かぎ針編み 毛糸', bid: 38, matchType: 'broad', ngStatus: 'ok', impressions7d: 15000, clicks7d: 330, ctr7d: 2.2 },
      { text: '無料サンプル', bid: null, matchType: 'broad', ngStatus: 'blocked', impressions7d: 0, clicks7d: 0, ctr7d: 0 },
    ],
    itemBids: [
      { itemId: 'ITM-4410', itemName: 'メリノウール 100g — ネイビー', cpc: 42 },
      { itemId: 'ITM-4411', itemName: 'カシミヤ混紡 200g — ベージュ', cpc: 58 },
      { itemId: 'ITM-4412', itemName: 'コットン糸 50g — ホワイト', cpc: 25 },
      { itemId: 'ITM-4413', itemName: 'アクリル糸 300g — レッド', cpc: 22 },
    ],
    excludeItems: [
      { itemId: 'ITM-4490', itemName: '在庫処分品 — 毛糸ミックス', reason: '在庫切れ' },
      { itemId: 'ITM-4491', itemName: 'アウトレット糸 セット', reason: '低マージン' },
    ],
    bidMultipliers: [
      { id: 'bm_m01', label: 'スマートフォン', category: 'device', multiplier: 1.2, active: true },
      { id: 'bm_m02', label: 'PC', category: 'device', multiplier: 0.9, active: true },
      { id: 'bm_m03', label: '平日午後 (12:00–14:00)', category: 'time', multiplier: 1.1, active: false },
    ],
    aiRecommendations: [
      { id: 'rec_m01', type: 'cpc', title: 'ウール糸 手芸 の入札が競合に劣後', currentValue: '¥45', recommendedValue: '¥52', expectedImpact: '+18% 表示シェア', confidence: 88 },
      { id: 'rec_m02', type: 'item', title: 'ITM-4414 ウール混紡 150g を入札対象に追加', currentValue: '未設定', recommendedValue: 'CPC ¥35', expectedImpact: '+9% ROAS', confidence: 76 },
      { id: 'rec_m03', type: 'keyword', title: 'ネガティブKW追加: ハンドメイド販売', currentValue: '未除外', recommendedValue: '除外 (exact)', expectedImpact: 'CVR +5%', confidence: 71 },
    ],
  },
  {
    id: 'cmp_4475', merchantId: 'mch_8841200', name: 'Google Shopping 連携 — 新作',
    productGroup: 'direct', status: 'review', channel: 'RPP-EXP (Google)', mode: 'auto',
    dailyBudget: 15000, totalBudget: 450000, startDate: '2026-06-21', endDate: '2026-07-21',
    spend7d: 0, impressions7d: 0, clicks7d: 0, orders7d: 0, roas7d: null,
    reach7d: 0, ctr7d: 0, cpc7d: 0, bidStrategy: 'Smart Shopping', extensions: ['google'],
    createdAt: '2026-06-19', keywords: []
  },
  {
    id: 'cmp_5201', merchantId: 'mch_7723410', name: 'キッチン用品 — RPP秋',
    productGroup: 'direct', status: 'live', channel: 'RPP Search', mode: 'auto',
    dailyBudget: 22000, totalBudget: 660000, startDate: '2026-06-01', endDate: '2026-08-31',
    spend7d: 152400, impressions7d: 420000, clicks7d: 5460, orders7d: 44, roas7d: 1.8,
    reach7d: 0, ctr7d: 1.3, cpc7d: 27.9, bidStrategy: 'Target ROAS 2.0x', extensions: [],
    createdAt: '2026-05-25', keywords: []
  },
  {
    id: 'cmp_5202', merchantId: 'mch_7723410', name: 'インテリア — TDA リターゲ',
    productGroup: 'awareness', status: 'paused', channel: 'TDA-EXP (Meta)', mode: 'auto',
    dailyBudget: 8000, totalBudget: 240000, startDate: '2026-05-01', endDate: '2026-06-30',
    spend7d: 0, impressions7d: 0, clicks7d: 0, orders7d: 0, roas7d: null,
    reach7d: 0, ctr7d: 0, cpc7d: 0, bidStrategy: 'Target CPM', extensions: ['meta'],
    createdAt: '2026-04-28', keywords: []
  },
  {
    id: 'cmp_6301', merchantId: 'mch_6612005', name: 'スマホ最新モデル — RPP',
    productGroup: 'direct', status: 'live', channel: 'RPP Search', mode: 'auto',
    dailyBudget: 85000, totalBudget: 2550000, startDate: '2026-06-01', endDate: '2026-08-31',
    spend7d: 595000, impressions7d: 1840000, clicks7d: 29440, orders7d: 312, roas7d: 5.2,
    reach7d: 0, ctr7d: 1.6, cpc7d: 20.2, bidStrategy: 'Target ROAS 5.0x', extensions: ['google'],
    createdAt: '2026-05-20', keywords: []
  },
  {
    id: 'cmp_7101', merchantId: 'mch_5509871', name: '神戸スイーツ — 夏ギフト',
    productGroup: 'event', status: 'live', channel: 'CPD Display', mode: 'auto',
    dailyBudget: 8000, totalBudget: 56000, startDate: '2026-06-15', endDate: '2026-07-15',
    spend7d: 56000, impressions7d: 350000, clicks7d: 1750, orders7d: 14, roas7d: 2.2,
    reach7d: 350000, ctr7d: 0.5, cpc7d: 32.0, bidStrategy: 'Max Reach', extensions: [],
    createdAt: '2026-06-12', keywords: []
  },
]

export const reportData: ReportData = {
  days: ['Mon 9', 'Tue 10', 'Wed 11', 'Thu 12', 'Fri 13', 'Sat 14', 'Sun 15'],
  spend: [61400, 74200, 68900, 82100, 79500, 94300, 71800],
  orders: [38, 46, 42, 58, 55, 72, 45],
  impressions: [184000, 224000, 208000, 246000, 238000, 282000, 214000],
  roas: [3.1, 3.2, 3.0, 3.4, 3.3, 3.5, 3.1],
  totals: { spend: 532200, orders: 356, roas: 3.2, impressions: 1596000, clicks: 25888, ctr: 1.62, cpc: 20.6 },
  productGroupBreakdown: {
    event: { spendPct: 38, spend: 202000 },
    awareness: { spendPct: 22, spend: 117000 },
    direct: { spendPct: 40, spend: 213000 }
  }
}

export const audienceData: AudienceSegment[] = [
  { id: 'aud_001', name: 'CRM顧客リスト', source: 'crm', description: '購入履歴のある既存顧客。高コンバージョン率セグメント', size: 42800, status: 'active', readyStatus: '今すぐ使用可', createdAt: '2026-01-15' },
  { id: 'aud_002', name: 'ピクセルリターゲティング', source: 'pixel', description: '過去30日間サイト訪問者（購入なし）', size: 11300, status: 'active', readyStatus: '今すぐ使用可', createdAt: '2026-03-01' },
  { id: 'aud_003', name: '楽天1PDオーディエンス', source: 'first_party', description: '楽天IDマッチング — 類似カテゴリ購買者', size: 1840000, status: 'active', readyStatus: '今すぐ使用可', createdAt: '2026-01-01' },
  { id: 'aud_004', name: 'AIルックアライク', source: 'ai_lookalike', description: 'CRMリストを元にAI生成の類似ユーザー拡張', size: 620000, status: 'ready', readyStatus: '構築完了', createdAt: '2026-06-10' },
  { id: 'aud_005', name: '行動ターゲティング', source: 'behavioral', description: '手芸・クラフト関連キーワード検索ユーザー', size: 3200000, status: 'active', readyStatus: '今すぐ使用可', createdAt: '2026-02-20' },
]

export const billingData: BillingData = {
  currentCredits: 320000,
  usedCredits: 212500,
  invoices: [
    { id: 'inv_202606', period: '2026年6月', amount: 487200, paid: false, issuedAt: '2026-07-01' },
    { id: 'inv_202605', period: '2026年5月', amount: 542300, paid: true, issuedAt: '2026-06-01' },
    { id: 'inv_202604', period: '2026年4月', amount: 498100, paid: true, issuedAt: '2026-05-01' },
    { id: 'inv_202603', period: '2026年3月', amount: 512600, paid: true, issuedAt: '2026-04-01' },
  ]
}

export const apiEndpoints: ApiEndpoint[] = [
  {
    key: 'list-campaigns',
    method: 'GET', path: '/v1/merchants/{id}/campaigns',
    description: 'Campaign API Service (CMP-Ops) が Campaign Store (Cloud Spanner) から指定マーチャントのキャンペーン一覧を返却。productGroup、statusでフィルタリング可能。AuthaaS による RBAC スコープ検証済み。',
    scope: 'campaigns:read',
    serviceOwner: 'Campaign API Service — CMP-Ops (Cloud Run/Go + Cloud Spanner)',
    params: [
      { name: 'id', in: 'path', required: true, description: 'Merchant ID (mch_XXXXXXX)' },
      { name: 'status', in: 'query', required: false, description: 'live|paused|review|ended' },
      { name: 'product_group', in: 'query', required: false, description: 'event|awareness|direct' },
    ],
    responseBody: JSON.stringify({
      campaigns: [
        { id: 'cmp_4471', name: '夏糸コレクション — RPP検索', product_group: 'direct', status: 'live', daily_budget: 18000, spend_7d: 124800, roas_7d: 3.8 }
      ],
      total: 5, page: 1
    }, null, 2)
  },
  {
    key: 'create-campaign',
    method: 'POST', path: '/v1/merchants/{id}/campaigns',
    description: 'Campaign API Service が Campaign Config Engine に product_group 設定を検証 (bid model / creative format / budget range) させた後、NG Management Service で NG チェック、Campaign Store に書き込み、Campaign Event Bus (Pub/Sub) に CampaignCreated を発行。Downstream Sync Adapter が ADIM/AOG/RUNA へ非同期連携。',
    scope: 'campaigns:write',
    serviceOwner: 'Campaign API Service → Config Engine → NG Svc → Downstream Sync Adapter — CMP-Ops',
    requestBody: JSON.stringify({
      name: '新キャンペーン名',
      product_group: 'direct',
      daily_budget: 15000,
      bid_strategy: 'target_roas',
      target_roas: 3.5,
      start_date: '2026-07-01',
      end_date: '2026-07-31',
      mode: 'auto',
      extensions: ['google_shopping']
    }, null, 2),
    responseBody: JSON.stringify({
      campaign_id: 'cmp_4480',
      status: 'review',
      review_eta_minutes: 25,
      estimated_daily_reach: 48000,
      config_engine_version: '2.4.1'
    }, null, 2)
  },
  {
    key: 'update-campaign',
    method: 'PUT', path: '/v1/merchants/{id}/campaigns/{cid}',
    description: 'Campaign API Service が予算・入札・ステータス変更を処理。予算変更は Budget Controller に通知。入札変更は Bid Management Service に委譲。全変更は Campaign Event Bus に BudgetUpdated / BidChanged として発行、Audit Log に記録。',
    scope: 'campaigns:write',
    serviceOwner: 'Campaign API Service + Budget Controller + Bid Management Service — CMP-Ops',
    requestBody: JSON.stringify({ daily_budget: 20000, target_roas: 4.0, status: 'paused' }, null, 2),
    responseBody: JSON.stringify({ campaign_id: 'cmp_4471', updated: true, applied_at: '2026-06-20T09:41:00+09:00', audit_id: 'aud_8821' }, null, 2)
  },
  {
    key: 'bulk-campaigns',
    method: 'POST', path: '/v1/merchants/{id}/campaigns/bulk',
    description: '最大200件をバッチ処理。FaaS 経由で CSV アップロード可。Campaign API Service が Config Engine でバリデーション後、Spanner にバルク書き込み。完了時に Campaign Event Bus 経由で Webhook Delivery がエージェンシーへ通知。',
    scope: 'campaigns:write',
    serviceOwner: 'Campaign API Service + FaaS + Campaign Event Bus — CMP-Ops / Foundation',
    requestBody: JSON.stringify({ operations: [{ op: 'create', data: { name: 'Batch Camp 1', product_group: 'direct', daily_budget: 5000 } }, { op: 'update', id: 'cmp_4471', data: { daily_budget: 20000 } }] }, null, 2),
    responseBody: JSON.stringify({ batch_id: 'batch_7721', accepted: 2, rejected: 0, status: 'processing', webhook_events: ['batch.completed', 'campaign.status_changed'] }, null, 2)
  },
  {
    key: 'daily-report',
    method: 'GET', path: '/v1/merchants/{id}/reports/daily',
    description: 'RAP の Report API Service が Report Data Store (BigQuery 事前集計テーブル) から日次メトリクスを返却。Report Cache (Memorystore) で ~60% のクエリを吸収。T+4h 同日データ。Batch Aggregation Pipeline が前日分を集計。',
    scope: 'reports:read',
    serviceOwner: 'Report API Service → Report Data Store (BigQuery) — RAP',
    params: [
      { name: 'from', in: 'query', required: true, description: 'YYYY-MM-DD' },
      { name: 'to', in: 'query', required: true, description: 'YYYY-MM-DD' },
      { name: 'granularity', in: 'query', required: false, description: 'day|week|month' },
    ],
    responseBody: JSON.stringify({ rows: [{ date: '2026-06-15', campaign_id: 'cmp_4471', spend: 17940, orders: 62, roas: 3.8, impressions: 245000 }], currency: 'JPY', timezone: 'Asia/Tokyo' }, null, 2)
  },
  {
    key: 'raw-report',
    method: 'GET', path: '/v1/merchants/{id}/reports/raw',
    description: 'On-Demand Report Service が Raw Event Store (BigQuery パーティション済み) を直接クエリ。全ディメンション × メトリクスのローデータ。DWH 連携は BigQuery Data Transfer API 推奨。AI Insights Engine もこの同一ストアを利用。',
    scope: 'reports:read',
    serviceOwner: 'On-Demand Report Service → Raw Event Store (BigQuery) — RAP',
    responseBody: JSON.stringify({ rows: [{ date: '2026-06-15', campaign_id: 'cmp_4471', keyword: '毛糸 夏', match_type: 'broad', device: 'mobile', spend: 4200, clicks: 128, orders: 14, revenue: 16800 }], format: 'json', next_page_token: 'eyJwYWdlIjoyfQ==' }, null, 2)
  },
  {
    key: 'list-audiences',
    method: 'GET', path: '/v1/merchants/{id}/audiences',
    description: 'RAP の Report API Service 経由でオーディエンスセグメント一覧を返却。楽天1PD (Rakuten First-Party Data)、CRM リスト、AI Lookalike (AI Insights Engine 生成) を含む。AI ルックアライクは Vertex AI (Gemini) で生成。',
    scope: 'audiences:read',
    serviceOwner: 'Report API Service + AI Insights Engine — RAP',
    responseBody: JSON.stringify({ audiences: [{ id: 'aud_001', name: 'CRM顧客リスト', size: 42800, status: 'active', source: 'crm' }], total: 5 }, null, 2)
  },
  {
    key: 'account-info',
    method: 'GET', path: '/v1/merchants/{id}/account',
    description: 'Campaign API Service が Campaign Store (Spanner) のアカウント情報と CommonDB as a Service (GSP/ShopbizKVS) のショップランクを統合して返却。クレジット残高は Billing Platform (SAP 連携) から。',
    scope: 'account:read',
    serviceOwner: 'Campaign API Service + CommonDB as a Service — CMP-Ops / Foundation',
    responseBody: JSON.stringify({ merchant_id: 'mch_8841200', name: 'Sano Yarn Goods Co.', plan: 'Growth', credits_remaining: 320000, shop_rank: 'A', ecc: 'Tanaka Keiko' }, null, 2)
  },
  {
    key: 'subscribe-events',
    method: 'POST', path: '/v1/webhooks/subscribe',
    description: 'Campaign Event Bus (Cloud Pub/Sub) から配信されるリアルタイムイベントを Webhook 登録。campaign.*, budget.*, bid_changed に対応。署名検証は AuthaaS が発行する signing_secret で実施。',
    scope: 'events:subscribe',
    serviceOwner: 'Campaign Event Bus (Cloud Pub/Sub) + AuthaaS — CMP-Ops / Foundation',
    requestBody: JSON.stringify({ url: 'https://your-server.com/hooks/rakuten', events: ['campaign.status_changed', 'budget.almost_depleted', 'bid_changed'], secret: 'auto_generated' }, null, 2),
    responseBody: JSON.stringify({ webhook_id: 'wh_5521', url: 'https://your-server.com/hooks/rakuten', signing_secret: 'whsec_xxxxxxxxxxxxxxxx', events: ['campaign.status_changed', 'budget.almost_depleted', 'bid_changed'], created_at: '2026-06-20T10:00:00+09:00' }, null, 2)
  }
]

export const webhookEvents: WebhookEvent[] = [
  { id: 'wev_001', type: 'campaign.status_changed', merchantId: 'mch_8841200', campaignId: 'cmp_4475', payload: { from: 'review', to: 'live' }, deliveredAt: '2026-06-20T09:41:22+09:00', status: 'delivered' },
  { id: 'wev_002', type: 'budget.almost_depleted', merchantId: 'mch_5509871', campaignId: 'cmp_7101', payload: { remaining_pct: 8.2, daily_budget: 8000, remaining: 656 }, deliveredAt: '2026-06-20T08:15:44+09:00', status: 'delivered' },
  { id: 'wev_003', type: 'bid_changed', merchantId: 'mch_8841200', campaignId: 'cmp_4471', payload: { source: 'agency_api', actor: 'ag_9920', from: 3.5, to: 4.0 }, deliveredAt: '2026-06-19T23:00:11+09:00', status: 'delivered' },
  { id: 'wev_004', type: 'campaign.ended', merchantId: 'mch_7723410', campaignId: 'cmp_5202', payload: { reason: 'end_date_reached' }, deliveredAt: '2026-06-15T23:59:55+09:00', status: 'delivered' },
  { id: 'wev_005', type: 'budget.updated', merchantId: 'mch_8841200', campaignId: 'cmp_4472', payload: { actor_type: 'ecc', actor_id: 'ecc_001', old_budget: 9000, new_budget: 12000 }, deliveredAt: '2026-06-18T14:22:33+09:00', status: 'failed' },
]

export const auditLog: AuditEntry[] = [
  { id: 'aud_001', timestamp: '2026-06-20 09:41', actorType: 'system', actorId: 'system', action: 'Campaign status changed', target: 'cmp_4475', detail: 'Review cleared → Live', merchantId: 'mch_8841200' },
  { id: 'aud_002', timestamp: '2026-06-20 09:30', actorType: 'agency_api', actorId: 'ag_9920', action: 'Bid updated', target: 'cmp_4471', detail: 'Target ROAS 3.5 → 4.0 via API', merchantId: 'mch_8841200' },
  { id: 'aud_003', timestamp: '2026-06-20 08:14', actorType: 'ecc', actorId: 'ecc_001', action: 'Budget updated', target: 'cmp_4472', detail: 'Daily budget ¥9,000 → ¥12,000 (ECC delegated)', merchantId: 'mch_8841200' },
  { id: 'aud_004', timestamp: '2026-06-19 16:42', actorType: 'merchant', actorId: 'mch_8841200', action: 'Campaign paused', target: 'cmp_4474', detail: 'User-initiated pause', merchantId: 'mch_8841200' },
  { id: 'aud_005', timestamp: '2026-06-19 11:05', actorType: 'merchant', actorId: 'mch_8841200', action: 'Keyword added', target: 'cmp_4471', detail: '毛糸 夏 (broad) added', merchantId: 'mch_8841200' },
  { id: 'aud_006', timestamp: '2026-06-18 14:22', actorType: 'ecc', actorId: 'ecc_001', action: 'Budget updated', target: 'cmp_4472', detail: 'Bulk operation — 8 campaigns updated', merchantId: 'mch_7723410' },
  { id: 'aud_007', timestamp: '2026-06-18 10:00', actorType: 'agency_api', actorId: 'ag_9920', action: 'Campaign created', target: 'cmp_4479', detail: 'POST /campaigns (bulk batch_7710)', merchantId: 'mch_8841200' },
  { id: 'aud_008', timestamp: '2026-06-17 09:30', actorType: 'system', actorId: 'system', action: 'Audience sync', target: 'aud_004', detail: 'AI Lookalike rebuilt — 620k users', merchantId: 'mch_8841200' },
  { id: 'aud_009', timestamp: '2026-06-16 20:15', actorType: 'merchant', actorId: 'mch_5509871', action: 'Credits added', target: 'account', detail: '¥50,000 credits via card •••4242', merchantId: 'mch_5509871' },
  { id: 'aud_010', timestamp: '2026-06-15 23:59', actorType: 'system', actorId: 'system', action: 'Campaign ended', target: 'cmp_5202', detail: 'End date reached — archived', merchantId: 'mch_7723410' },
  { id: 'aud_011', timestamp: '2026-06-14 11:30', actorType: 'ecc', actorId: 'ecc_002', action: 'Plan upsell applied', target: 'mch_6612005', detail: 'Growth → Enterprise upgrade confirmed', merchantId: 'mch_6612005' },
  { id: 'aud_012', timestamp: '2026-06-13 08:45', actorType: 'agency_api', actorId: 'ag_9920', action: 'Report exported', target: 'reports/raw', detail: 'GET /reports/raw — 30d, all campaigns', merchantId: 'mch_8841200' },
]

export const eccActions: EccAction[] = [
  { id: 'act_001', type: 'renewal', merchantId: 'mch_5509871', merchantName: '神戸スイーツ工場', title: 'クレジット残高 ¥200 — 3日以内に枯渇', aiRationale: '現在の支出速度では約3日でゼロに。継続中の夏ギフトキャンペーンが止まると直近のROAS 2.2xも消失。最低¥50,000の補充を推奨。', impact: '推定機会損失: ¥108,000/月', priority: 1 },
  { id: 'act_002', type: 'attention', merchantId: 'mch_7723410', merchantName: '林ホームキッチン', title: 'RPPキャンペーン一時停止中 — 7日間スパイク機会を損失', aiRationale: 'cmp_5202 が6月15日より停止中。同カテゴリの競合入札は-18%低下しており、今が再開に最適なタイミング。', impact: 'ROAS回復予測: 2.4x (現在1.8x)', priority: 2 },
  { id: 'act_003', type: 'roas_drop', merchantId: 'mch_3312890', merchantName: '藤原ビューティー', title: 'ROAS 1.4x — カテゴリ平均 2.8x を大幅下回る', aiRationale: '過去14日でROAS 2.6x → 1.4xに低下。原因: ネガティブキーワード不足と低品質クリエイティブ。AI推奨のキーワード整理と画像差し替えで2.0x+が見込める。', impact: '月間¥145,000の投資に対し倍率改善', priority: 3 },
  { id: 'act_004', type: 'upsell', merchantId: 'mch_8841200', merchantName: '佐野毛糸商店', title: 'BigQuery連携でROAS +0.4x の改善余地あり', aiRationale: 'ROAS 3.2xで安定推移中。BigQueryレポート連携とAIルックアライクオーディエンスを追加すれば3.6x達成の確度は70%。同カテゴリの類似プロファイルで実証済み。', impact: '追加年間収益予測: ¥2.8M', priority: 4 },
  { id: 'act_005', type: 'extension_opportunity', merchantId: 'mch_6612005', merchantName: '鶴エレクトロニクス', title: 'Meta拡張で認知拡大 — 競合3社が先行導入', aiRationale: '鶴エレクトロニクスはRPP ROAS 5.2xで圧倒的。次の成長機会はTDA-EXP (Meta)での上位ファネル認知。類似電子機器カテゴリ企業の平均CLTVは+22%向上。', impact: '新規リーチ拡大予測: +480k ユーザー', priority: 5 },
]

export const productGroupConfigs: Record<string, ProductGroupConfig> = {
  event: {
    key: 'event', version: '2.1.0',
    creative_formats: ['banner_728x90', 'banner_300x250', 'banner_160x600', 'video_15s', 'native'],
    bid_strategies: ['max_reach', 'target_cpm', 'target_cpv'],
    extensions: ['ichiba_network'],           // CPD固定枠 — 楽天一番街ネットワーク拡張のみ
    max_daily_budget: 1000000, min_daily_budget: 3000, review_sla_minutes: 60
  },
  awareness: {
    key: 'awareness', version: '3.0.2',
    creative_formats: ['display_300x250', 'video_15s', 'video_30s', 'native', 'responsive'],
    bid_strategies: ['target_cpm', 'target_cpc', 'max_conversions'],
    extensions: ['tda_exp_meta', 'tda_exp_criteo'], // TDA-EXP外部配信のみ (Meta/Criteo); TDA-KWは配信バリアントのため除外
    max_daily_budget: 500000, min_daily_budget: 1000, review_sla_minutes: 30
  },
  direct: {
    key: 'direct', version: '4.2.1',
    creative_formats: ['text_ad', 'shopping_listing', 'responsive_search', 'coupon_banner'],
    bid_strategies: ['target_roas', 'target_cpa', 'max_conversions', 'enhanced_cpc', 'fixed_cpc'],
    extensions: ['rpp_exp_google'],           // RPP-EXP外部配信のみ (Google Shopping); CA/CPAはDirect製品であり拡張ではない
    max_daily_budget: 2000000, min_daily_budget: 500, review_sla_minutes: 25
  }
}

export const ngRules: NgRule[] = [
  { id: 'ng_001', name: '保証表現禁止', pattern: '絶対|確実に|必ず', action: 'block', scope: 'all', createdAt: '2025-04-01', createdBy: 'admin' },
  { id: 'ng_002', name: '無料表現レビュー', pattern: '無料|フリー|0円', action: 'review', scope: 'direct', createdAt: '2025-06-15', createdBy: 'admin' },
  { id: 'ng_003', name: '医療効能禁止', pattern: '治る|完治|病気に効く', action: 'block', scope: 'all', createdAt: '2025-08-20', createdBy: 'admin' },
  { id: 'ng_004', name: 'スパム表現', pattern: '今すぐ|急いで|限定数.*個', action: 'review', scope: 'awareness', createdAt: '2026-01-10', createdBy: 'admin' },
  { id: 'ng_005', name: '不適切比較禁止', pattern: 'No\\.1|第1位|日本一', action: 'review', scope: 'all', createdAt: '2026-03-05', createdBy: 'admin' },
]

export const serviceStatuses: ServiceStatus[] = [
  // ── Foundation ──────────────────────────────────────────────────────────────
  { name: 'API Gateway', layer: 'foundation', technology: 'Cloud Apigee', status: 'operational', latency: 31, uptime: 99.97 },
  { name: 'Auth as a Service (AuthaaS)', layer: 'foundation', technology: 'Cloud Run (Go) + Firebase Auth', status: 'operational', latency: 22, uptime: 99.99 },
  { name: 'File as a Service (FaaS)', layer: 'foundation', technology: 'Cloud Run (Go) + Cloud Storage', status: 'operational', latency: 55, uptime: 99.96 },
  { name: 'CommonDB as a Service', layer: 'foundation', technology: 'Cloud Run (Go) + Memorystore', status: 'operational', latency: 18, uptime: 99.95 },
  { name: 'AI Ops Assistant', layer: 'foundation', technology: 'Cloud Run + Vertex AI', status: 'operational', latency: 210, uptime: 99.80 },

  // ── CMP-Ops ─────────────────────────────────────────────────────────────────
  { name: 'Campaign API Service', layer: 'cmp', technology: 'Cloud Run (Go)', status: 'operational', latency: 48, uptime: 99.98 },
  { name: 'Campaign Config Engine', layer: 'cmp', technology: 'Cloud Run (Go) + Firestore', status: 'operational', latency: 12, uptime: 100 },
  { name: 'Budget Controller', layer: 'cmp', technology: 'Cloud Run (Go)', status: 'operational', latency: 9, uptime: 100 },
  { name: 'Bid Management Service', layer: 'cmp', technology: 'Cloud Run (Go)', status: 'operational', latency: 27, uptime: 99.96 },
  { name: 'Event & Schedule Service', layer: 'cmp', technology: 'Cloud Run (Go) + Cloud Scheduler', status: 'operational', latency: 15, uptime: 99.93 },
  { name: 'NG Management Service', layer: 'cmp', technology: 'Cloud Run (Go)', status: 'operational', latency: 6, uptime: 100 },
  { name: 'Downstream Sync Adapter', layer: 'cmp', technology: 'Cloud Run (Go)', status: 'operational', latency: 74, uptime: 99.90 },
  { name: 'Campaign Event Bus', layer: 'cmp', technology: 'Cloud Pub/Sub', status: 'operational', latency: 88, uptime: 99.94 },
  { name: 'AI Campaign Assistant', layer: 'cmp', technology: 'Cloud Run + Vertex AI (Gemini)', status: 'operational', latency: 320, uptime: 99.82 },

  // ── RAP ─────────────────────────────────────────────────────────────────────
  { name: 'Report API Service', layer: 'rap', technology: 'Cloud Run (Go)', status: 'operational', latency: 142, uptime: 99.95 },
  { name: 'Internal Data Connector', layer: 'rap', technology: 'Cloud Dataflow (Stream+Batch)', status: 'operational', latency: 95, uptime: 99.88 },
  { name: 'External Data Connector', layer: 'rap', technology: 'Cloud Dataflow (Batch)', status: 'operational', latency: 180, uptime: 99.85 },
  { name: 'Conversion Event Consumer', layer: 'rap', technology: 'Cloud Dataflow (Streaming)', status: 'operational', latency: 65, uptime: 99.91 },
  { name: 'Batch Aggregation Pipeline', layer: 'rap', technology: 'Cloud Dataflow + Cloud Composer', status: 'operational', latency: 0, uptime: 99.92 },
  { name: 'Stream Processing Pipeline', layer: 'rap', technology: 'Cloud Dataflow (Streaming)', status: 'degraded', latency: 1840, uptime: 98.20, lastIncident: '2026-06-20 08:15 — BigQuery export queue backup' },
  { name: 'On-Demand Report Service', layer: 'rap', technology: 'Cloud Run (Go) + Cloud Tasks', status: 'operational', latency: 210, uptime: 99.89 },
  { name: 'AI Insights Engine', layer: 'rap', technology: 'Cloud Run + Vertex AI (Gemini)', status: 'operational', latency: 540, uptime: 99.78 },
  { name: 'Scheduled Report Manager', layer: 'rap', technology: 'Cloud Run + Cloud Scheduler', status: 'operational', latency: 45, uptime: 99.93 },
]

export const migrationPhases: MigrationPhase[] = [
  { number: 1, name: 'Foundation', description: 'AuthaaS, API Gateway (Apigee), FaaS, cloud infra provisioning', status: 'complete', progress: 100, eta: '2026年3月完了' },
  { number: 2, name: 'Campaign Core (CMP-Ops)', description: 'Campaign API, Config Engine, NG Rules Engine, PRMM-Next UI', status: 'in-progress', progress: 68, eta: '2026年7月 (現フェーズ)' },
  { number: 3, name: 'Report Platform (RAP)', description: 'BigQuery連携, Dataflow, リアルタイム集計, Dashboard', status: 'planned', progress: 8, eta: '2026年10月予定' },
  { number: 4, name: 'Full Consolidation (7→3)', description: 'レガシー7製品の完全切替・廃止。Spanner全面移行。', status: 'planned', progress: 0, eta: '2027年3月予定 (FY27)' },
]
