import { getAuthToken } from '@/src/lib/api/platform';

async function hubReq<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'duo-arabi',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getAuthToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(url, { ...options, headers, credentials: 'include' });
  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: 'استجابة غير متوقعة.' };
  }
  if (!res.ok) {
    throw new Error(String(data.message || data.error || `خطأ (${res.status})`));
  }
  return data as T;
}

export interface InAppNotification {
  id: string;
  titleAr: string;
  bodyAr: string;
  category: string;
  link?: string;
  sentAt: string;
  read: boolean;
}

export interface RoomQuestion {
  id: string;
  promptAr: string;
  options: string[];
  correctAnswer: string;
}

export interface RoomMember {
  userId: string;
  username: string;
  displayName: string;
  avatar: string;
  avatarFrame: string;
  score: number;
  correctCount: number;
  lastAnswerMs: number;
  joinedAt: string;
}

export interface RoomItem {
  id: string;
  titleAr: string;
  descriptionAr: string;
  kind: 'study' | 'challenge' | 'battle_1v1' | 'group';
  mode?: 'fastest' | 'accuracy' | 'xp_race' | 'survival';
  topic: string;
  cefr: string;
  hostUserId: string;
  hostName: string;
  status: string;
  maxMembers: number;
  isPrivate: boolean;
  inviteCode: string;
  goalLessons?: number;
  completedLessons?: number;
  pomodoroEndsAt?: string | null;
  pomodoroMinutes?: number;
  questions: RoomQuestion[];
  members: RoomMember[];
  membersCount?: number;
  winnerUsername?: string;
  createdAt: string;
}

export interface ChatMsg {
  id: string;
  channel: string;
  senderId: string;
  senderUsername: string;
  senderDisplayName: string;
  senderAvatar: string;
  senderTitle: string;
  senderRole: string;
  text: string;
  flagged: boolean;
  createdAt: string;
}

export interface CompetitionItem {
  id: string;
  titleAr: string;
  descriptionAr: string;
  scope: 'individual' | 'team' | 'group';
  region: string;
  kind: 'speed' | 'accuracy' | 'xp' | 'speaking' | 'writing' | 'translation';
  seasonalTag?: string;
  status: 'upcoming' | 'active' | 'ended' | 'cancelled';
  startAt: string;
  endAt: string;
  maxParticipants: number;
  rewardCoins: number;
  rewardGems: number;
  rewardTitleAr: string;
  rewardsDistributed: boolean;
  participants: {
    userId: string;
    username: string;
    displayName: string;
    avatar: string;
    avatarFrame: string;
    country: string;
    score: number;
    accuracy: number;
  }[];
}

export interface LeaderboardRow {
  shareHandle: string;
  displayName: string;
  avatar: string;
  avatarFrame: string;
  country: string;
  title: string;
  xp: number;
  streak: number;
  elo: number;
  league: string;
}

export interface ShopItem {
  id: string;
  nameAr: string;
  descriptionAr: string;
  category: 'frame' | 'cover' | 'title' | 'booster' | 'mystery' | 'voucher';
  costCoins: number;
  costGems: number;
  payloadValue: string;
  active: boolean;
  stock: number;
}

export interface CouponItem {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  amount: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
  descriptionAr: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  username: string;
  subjectAr: string;
  messageAr: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  replies: { id: string; senderName: string; isAdmin: boolean; text: string; createdAt: string }[];
  createdAt: string;
}

export interface ModerationReport {
  id: string;
  reporterUsername: string;
  targetType: string;
  targetId: string;
  reasonAr: string;
  status: string;
  adminNote: string;
  createdAt: string;
}

export interface AuditLogItem {
  id: string;
  actorUsername: string;
  action: string;
  target: string;
  detailAr: string;
  ip: string;
  createdAt: string;
}

export interface CmsLesson {
  id: string;
  titleAr: string;
  unitAr: string;
  cefr: string;
  descriptionAr: string;
  published: boolean;
  createdAt: string;
}

export interface PointsConfig {
  lessonXp: number;
  lessonCoins: number;
  competitionWinCoins: number;
  competitionWinGems: number;
  referralRewardCoins: number;
  referralRewardGems: number;
  dailyChallengeCoins: number;
  dailyChallengeGems: number;
  dailyCoinCap: number;
  eloKFactor: number;
  trialDays: number;
  autoTournamentEnabled: boolean;
}

export interface RealtimeStats {
  onlineNow: number;
  newToday: number;
  revenueToday: number;
  totalXp: number;
  totalLessons: number;
  activeCompetitions: number;
  activeRooms: number;
  openTickets: number;
  openReports: number;
  chatMessagesCount: number;
  referralsCount: number;
  currency: string;
}

export const hubApi = {
  // Notifications
  getNotifications: () => hubReq<{ notifications: InAppNotification[]; unreadCount: number }>('/api/notifications'),
  markRead: (id: string) => hubReq<{ ok: boolean }>(`/api/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' }),
  markAllRead: () => hubReq<{ ok: boolean }>('/api/notifications/read-all', { method: 'POST' }),
  deleteNotification: (id: string) => hubReq<{ ok: boolean }>(`/api/notifications/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Rooms, Study Rooms, Challenge Rooms & 1v1 Battles
  getRooms: (kind = 'all') => hubReq<{ rooms: RoomItem[] }>(`/api/rooms?kind=${encodeURIComponent(kind)}`),
  createRoom: (payload: Partial<RoomItem>) => hubReq<{ room: RoomItem }>('/api/rooms', { method: 'POST', body: JSON.stringify(payload) }),
  joinRoom: (id: string) => hubReq<{ room: RoomItem }>(`/api/rooms/${encodeURIComponent(id)}/join`, { method: 'POST' }),
  leaveRoom: (id: string) => hubReq<{ ok: boolean }>(`/api/rooms/${encodeURIComponent(id)}/leave`, { method: 'POST' }),
  pomodoroAction: (id: string, payload: { action: 'start' | 'stop' | 'lesson_done'; minutes?: number }) =>
    hubReq<{ room: RoomItem }>(`/api/rooms/${encodeURIComponent(id)}/pomodoro`, { method: 'POST', body: JSON.stringify(payload) }),
  answerRoomQuestion: (id: string, payload: { questionIndex: number; answer: string; responseMs: number }) =>
    hubReq<{ correct: boolean; correctAnswer: string; gained: number; room: RoomItem; coins?: number; elo?: number }>(
      `/api/rooms/${encodeURIComponent(id)}/answer`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),
  matchmakeBattle: () => hubReq<{ matched: boolean; room: RoomItem }>('/api/battles/matchmake', { method: 'POST' }),

  // Chat
  getChat: (channel = 'global') => hubReq<{ messages: ChatMsg[] }>(`/api/chat?channel=${encodeURIComponent(channel)}`),
  sendChat: (channel: string, text: string) =>
    hubReq<{ message: ChatMsg; flagged: boolean }>('/api/chat', { method: 'POST', body: JSON.stringify({ channel, text }) }),

  // Competitions & Leagues
  getCompetitions: () => hubReq<{ competitions: CompetitionItem[] }>('/api/competitions'),
  joinCompetition: (id: string) => hubReq<{ competition: CompetitionItem }>(`/api/competitions/${encodeURIComponent(id)}/join`, { method: 'POST' }),
  submitCompetitionScore: (id: string, payload: { scoreDelta: number; accuracy: number; speedMs: number }) =>
    hubReq<{ competition: CompetitionItem }>(`/api/competitions/${encodeURIComponent(id)}/score`, { method: 'POST', body: JSON.stringify(payload) }),
  getLeaderboard: (region = 'global') => hubReq<{ leaderboard: LeaderboardRow[] }>(`/api/leaderboard?region=${encodeURIComponent(region)}`),
  getDailyChallenge: () => hubReq<{ date: string; titleAr: string; rewardCoins: number; rewardGems: number; claimed: boolean }>('/api/daily-challenge'),
  claimDailyChallenge: () => hubReq<{ ok: boolean; coins: number; gems: number }>('/api/daily-challenge/claim', { method: 'POST' }),

  // Economy, Shop, Coupons & Referrals
  getEconomy: () =>
    hubReq<{
      coins: number;
      gems: number;
      elo: number;
      league: string;
      title: string;
      badges: string[];
      inventory: string[];
      referralCode: string;
      referralsCount: number;
      shopItems: ShopItem[];
      pointsConfig: PointsConfig;
    }>('/api/economy'),
  buyShopItem: (itemId: string) => hubReq<{ ok: boolean; item: ShopItem }>('/api/shop/buy', { method: 'POST', body: JSON.stringify({ itemId }) }),
  openMysteryBox: () => hubReq<{ ok: boolean; rewardLabel: string }>('/api/shop/mystery-box', { method: 'POST' }),
  validateCoupon: (code: string) => hubReq<{ coupon: CouponItem }>('/api/coupons/validate', { method: 'POST', body: JSON.stringify({ code }) }),
  applyReferral: (code: string) => hubReq<{ ok: boolean; bonusCoins: number }>('/api/referrals/apply', { method: 'POST', body: JSON.stringify({ code }) }),

  // Tickets & Reports
  getMyTickets: () => hubReq<{ tickets: SupportTicket[] }>('/api/tickets'),
  createTicket: (payload: { subjectAr: string; messageAr: string; priority: string }) =>
    hubReq<{ ticket: SupportTicket }>('/api/tickets', { method: 'POST', body: JSON.stringify(payload) }),
  replyTicket: (id: string, text: string) =>
    hubReq<{ ticket: SupportTicket }>(`/api/tickets/${encodeURIComponent(id)}/reply`, { method: 'POST', body: JSON.stringify({ text }) }),
  sendReport: (payload: { targetType: string; targetId: string; reasonAr: string }) =>
    hubReq<{ ok: boolean }>('/api/reports', { method: 'POST', body: JSON.stringify(payload) }),

  // Admin Extended APIs
  getRealtime: () => hubReq<RealtimeStats>('/api/admin/realtime'),
  getAuditLogs: () => hubReq<{ auditLogs: AuditLogItem[] }>('/api/admin/audit-logs'),
  getFraudAlerts: () => hubReq<{ alerts: { id: string; severity: string; user: string; reasonAr: string }[] }>('/api/admin/fraud-alerts'),
  sendAdminNotification: (payload: Record<string, unknown>) =>
    hubReq<{ notification: InAppNotification }>('/api/admin/notifications', { method: 'POST', body: JSON.stringify(payload) }),
  aiSuggestNotification: (goal: string) =>
    hubReq<{ source: string; titleAr: string; bodyAr: string; bestTimeAr: string; audienceAr: string }>(
      '/api/admin/notifications/ai-suggest',
      { method: 'POST', body: JSON.stringify({ goal }) }
    ),
  createCompetition: (payload: Record<string, unknown>) =>
    hubReq<{ competition: CompetitionItem }>('/api/admin/competitions', { method: 'POST', body: JSON.stringify(payload) }),
  deleteCompetition: (id: string) => hubReq<{ ok: boolean }>(`/api/admin/competitions/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  distributeCompetitionRewards: (id: string) =>
    hubReq<{ ok: boolean; winnersCount: number }>(`/api/admin/competitions/${encodeURIComponent(id)}/distribute`, { method: 'POST' }),
  aiGenerateCompetition: () =>
    hubReq<Record<string, unknown>>('/api/admin/competitions/ai-generate', { method: 'POST' }),
  deleteRoom: (id: string) => hubReq<{ ok: boolean }>(`/api/admin/rooms/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  deleteChatMessage: (id: string) => hubReq<{ ok: boolean }>(`/api/admin/chat/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getPointsConfig: () => hubReq<{ pointsConfig: PointsConfig }>('/api/admin/points-config'),
  updatePointsConfig: (payload: Partial<PointsConfig>) =>
    hubReq<{ pointsConfig: PointsConfig }>('/api/admin/points-config', { method: 'PATCH', body: JSON.stringify(payload) }),
  getAdminShop: () => hubReq<{ shopItems: ShopItem[] }>('/api/admin/shop'),
  createShopItem: (payload: Partial<ShopItem>) =>
    hubReq<{ item: ShopItem }>('/api/admin/shop', { method: 'POST', body: JSON.stringify(payload) }),
  deleteShopItem: (id: string) => hubReq<{ ok: boolean }>(`/api/admin/shop/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getAdminCoupons: () => hubReq<{ coupons: CouponItem[] }>('/api/admin/coupons'),
  createCoupon: (payload: Partial<CouponItem>) =>
    hubReq<{ coupon: CouponItem }>('/api/admin/coupons', { method: 'POST', body: JSON.stringify(payload) }),
  deleteCoupon: (id: string) => hubReq<{ ok: boolean }>(`/api/admin/coupons/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getAdminTickets: () => hubReq<{ tickets: SupportTicket[] }>('/api/admin/tickets'),
  updateTicketStatus: (id: string, status: string) =>
    hubReq<{ ticket: SupportTicket }>(`/api/admin/tickets/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  getAdminReports: () => hubReq<{ reports: ModerationReport[] }>('/api/admin/reports'),
  updateReport: (id: string, payload: { status: string; adminNote?: string }) =>
    hubReq<{ report: ModerationReport }>(`/api/admin/reports/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getModeration: () => hubReq<{ bannedWords: string[]; flaggedMessages: ChatMsg[] }>('/api/admin/moderation'),
  updateModeration: (bannedWords: string[]) =>
    hubReq<{ bannedWords: string[] }>('/api/admin/moderation', { method: 'PATCH', body: JSON.stringify({ bannedWords }) }),
  getCmsLessons: () => hubReq<{ lessons: CmsLesson[] }>('/api/admin/cms/lessons'),
  createCmsLesson: (payload: Partial<CmsLesson>) =>
    hubReq<{ lesson: CmsLesson }>('/api/admin/cms/lessons', { method: 'POST', body: JSON.stringify(payload) }),
  deleteCmsLesson: (id: string) => hubReq<{ ok: boolean }>(`/api/admin/cms/lessons/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getSegments: () => hubReq<{ segments: { id: string; nameAr: string; filterRole: string; filterPlan: string; filterCountry: string; minXp: number }[] }>('/api/admin/segments'),
  createSegment: (payload: Record<string, unknown>) =>
    hubReq<{ segment: { id: string } }>('/api/admin/segments', { method: 'POST', body: JSON.stringify(payload) }),
  deleteSegment: (id: string) => hubReq<{ ok: boolean }>(`/api/admin/segments/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getAbTests: () => hubReq<{ abTests: { id: string; nameAr: string; area: string; variantA: string; variantB: string; conversionsA: number; conversionsB: number; active: boolean }[] }>('/api/admin/ab-tests'),
  getDripCampaigns: () => hubReq<{ dripCampaigns: { id: string; nameAr: string; trigger: string; titleAr: string; bodyAr: string; active: boolean; sentCount: number }[] }>('/api/admin/drip-campaigns'),
  toggleDripCampaign: (id: string, active: boolean) =>
    hubReq<{ ok: boolean }>(`/api/admin/drip-campaigns/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ active }) }),
  rewardUser: (id: string, payload: { coins: number; gems: number; title?: string }) =>
    hubReq<{ ok: boolean }>(`/api/admin/users/${encodeURIComponent(id)}/reward`, { method: 'POST', body: JSON.stringify(payload) }),
  warnOrBanUser: (id: string, payload: { action: 'warn' | 'ban_temp' | 'ban_perm' | 'unban'; reason: string; hours?: number }) =>
    hubReq<{ ok: boolean }>(`/api/admin/users/${encodeURIComponent(id)}/warn-ban`, { method: 'POST', body: JSON.stringify(payload) }),
  exportFullBackup: () => hubReq<{ exportedAt: string; snapshot: unknown }>('/api/admin/backup'),
};
