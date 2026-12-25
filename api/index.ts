import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

// ============================================================
// 1. Server-Side Secrets & Gemini Client Factory (Zero Exposure)
// ============================================================

export function getGeminiKeyInfo(): { key: string; source: 'GEMINI_API_KEY' | 'gemini_api' | 'gemini-api' | 'none' } {
  const g1 = (process.env.GEMINI_API_KEY || '').trim();
  if (g1) return { key: g1, source: 'GEMINI_API_KEY' };
  const g2 = (process.env.gemini_api || '').trim();
  if (g2) return { key: g2, source: 'gemini_api' };
  const g3 = (process.env['gemini-api'] || '').trim();
  if (g3) return { key: g3, source: 'gemini-api' };
  return { key: '', source: 'none' };
}

export function getGeminiApiKey(): string {
  return getGeminiKeyInfo().key;
}

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const COOKIE_NAME = 'duo_arabi_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

let cachedKey = '';
let cachedAi: GoogleGenAI | null = null;
let cachedAudioAi: GoogleGenAI | null = null;

function getClients() {
  const key = getGeminiApiKey();
  if (!key) {
    cachedKey = '';
    cachedAi = null;
    cachedAudioAi = null;
    return { ai: null, audioAi: null, hasKey: false };
  }
  if (key !== cachedKey || !cachedAi || !cachedAudioAi) {
    cachedKey = key;
    cachedAi = new GoogleGenAI({
      apiKey: key,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedAudioAi = new GoogleGenAI({
      apiKey: key,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return { ai: cachedAi, audioAi: cachedAudioAi, hasKey: true };
}

// ============================================================
// 2. Types & Default Data Store (Scrypt Hashed Passwords Only)
// ============================================================

export type UserRole = 'admin' | 'accountant' | 'user';

export interface AccountantPermissions {
  canViewRevenue: boolean;
  canViewTransactions: boolean;
  canCreateInvoices: boolean;
  canApprovePayments: boolean;
  canManagePlans: boolean;
  canViewUsers: boolean;
  canManageSubscriptions: boolean;
  canExportReports: boolean;
}

export const DEFAULT_ACCOUNTANT_PERMISSIONS: AccountantPermissions = {
  canViewRevenue: true,
  canViewTransactions: true,
  canCreateInvoices: true,
  canApprovePayments: true,
  canManagePlans: false,
  canViewUsers: true,
  canManageSubscriptions: true,
  canExportReports: true,
};

export interface UserRecord {
  id: string;
  username: string;
  displayName: string;
  passwordHash: string; // scrypt "salt:hash"
  role: UserRole;
  status: 'active' | 'suspended';
  planId: string;
  unlimited: boolean;
  avatar: string; // safe preset:xxx or bounded raster data:image/...
  bio: string;
  phone: string;
  cefrGoal: string;
  dailyGoalXp: number;
  permissions: AccountantPermissions;
  notes: string;
  createdAt: string;
  lastLoginAt: string;
  aiCallsToday: number;
  aiCallsDate: string;
  shareHandle?: string;
  coverTheme?: string;
  avatarFrame?: string;
  qrTheme?: string;
  country?: string;
  learningFocus?: string;
  isPublicProfile?: boolean;
  publicStats?: {
    xp: number;
    streak: number;
    lessons: number;
    level: string;
  };
  coins?: number;
  gems?: number;
  elo?: number;
  league?: string;
  title?: string;
  badges?: string[];
  inventory?: string[];
  warnings?: { id: string; reason: string; createdAt: string; by: string }[];
  banUntil?: string;
  banReason?: string;
  referralCode?: string;
  referredBy?: string;
  adminSubRole?: 'super_admin' | 'content_editor' | 'competition_manager' | 'analyst' | 'support_agent';
  lastSeenAt?: string;
}

export interface PlanRecord {
  id: string;
  nameAr: string;
  descriptionAr: string;
  priceMonthly: number;
  priceYearly: number;
  currency: string;
  dailyAiLimit: number; // -1 = unlimited
  endlessStagesLimit: number; // -1 = unlimited
  features: string[];
  active: boolean;
  highlighted: boolean;
  badgeAr: string;
}

export interface TransactionRecord {
  id: string;
  userId: string;
  username: string;
  planId: string;
  planNameAr: string;
  amount: number;
  currency: string;
  billingCycle: 'monthly' | 'yearly' | 'one_time';
  status: 'pending' | 'approved' | 'rejected' | 'refunded';
  paymentMethod: string;
  note: string;
  createdAt: string;
  updatedAt: string;
  handledBy?: string;
}

export interface ErrorLogRecord {
  id: string;
  source: 'client' | 'server' | 'ai';
  severity: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  route: string;
  stack?: string;
  resolved: boolean;
  createdAt: string;
  aiAnalysis?: {
    rootCauseAr: string;
    explanationAr: string;
    autoFixApplied?: string;
  };
}

export interface SiteConfig {
  siteName: string;
  tagline: string;
  announcementAr: string;
  announcementActive: boolean;
  maintenanceMode: boolean;
  maintenanceMessageAr: string;
  registrationOpen: boolean;
  defaultPlanId: string;
  defaultCurrency: string;
  aiEnabled: boolean;
  aiOfflineFallback: boolean;
  aiThinkingLevel: 'low' | 'medium';
  aiDefaultVoice: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  aiDefaultAccent: 'en-US' | 'en-GB' | 'en-AU';
  supportContact: string;
  updatedAt: string;
}

export interface CompetitionParticipant {
  userId: string;
  username: string;
  displayName: string;
  avatar: string;
  avatarFrame: string;
  country: string;
  score: number;
  accuracy: number;
  speedMs: number;
  joinedAt: string;
}

export interface CompetitionRecord {
  id: string;
  titleAr: string;
  descriptionAr: string;
  scope: 'individual' | 'team' | 'group';
  region: string; // 'global' or country name
  kind: 'speed' | 'accuracy' | 'xp' | 'speaking' | 'writing' | 'translation';
  seasonalTag?: string;
  status: 'upcoming' | 'active' | 'ended' | 'cancelled';
  startAt: string;
  endAt: string;
  maxParticipants: number;
  minLevel: string;
  rewardCoins: number;
  rewardGems: number;
  rewardTitleAr: string;
  rewardBadgeId: string;
  autoTournament: boolean;
  rewardsDistributed: boolean;
  participants: CompetitionParticipant[];
  createdAt: string;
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

export interface RoomRecord {
  id: string;
  titleAr: string;
  descriptionAr: string;
  kind: 'study' | 'challenge' | 'battle_1v1' | 'group';
  mode?: 'fastest' | 'accuracy' | 'xp_race' | 'survival';
  topic: string;
  cefr: string;
  hostUserId: string;
  hostName: string;
  status: 'waiting' | 'active' | 'ended';
  maxMembers: number;
  isPrivate: boolean;
  inviteCode: string;
  goalLessons?: number;
  completedLessons?: number;
  pomodoroEndsAt?: string | null;
  pomodoroMinutes?: number;
  currentQuestionIdx: number;
  questions: RoomQuestion[];
  members: RoomMember[];
  winnerUsername?: string;
  createdAt: string;
}

export interface ChatMessageRecord {
  id: string;
  channel: string; // 'global' | 'room:<id>' | 'dm:<sortedIds>'
  senderId: string;
  senderUsername: string;
  senderDisplayName: string;
  senderAvatar: string;
  senderTitle: string;
  senderRole: UserRole;
  text: string;
  flagged: boolean;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  titleAr: string;
  bodyAr: string;
  category: 'admin' | 'competition' | 'streak' | 'lesson' | 'social' | 'billing' | 'reward' | 'security';
  link?: string;
  targetType: 'all' | 'user' | 'segment' | 'role';
  targetValue: string;
  scheduledFor?: string;
  sentAt: string;
  readBy: string[];
  deletedBy: string[];
  createdBy: string;
}

export interface ShopItemRecord {
  id: string;
  nameAr: string;
  descriptionAr: string;
  category: 'frame' | 'cover' | 'title' | 'booster' | 'mystery' | 'voucher';
  costCoins: number;
  costGems: number;
  payloadValue: string;
  active: boolean;
  stock: number; // -1 = unlimited
}

export interface CouponRecord {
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

export interface SupportTicketRecord {
  id: string;
  userId: string;
  username: string;
  subjectAr: string;
  messageAr: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  replies: { id: string; senderName: string; isAdmin: boolean; text: string; createdAt: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface ModerationReportRecord {
  id: string;
  reporterId: string;
  reporterUsername: string;
  targetType: 'user' | 'message' | 'room' | 'content' | 'bug';
  targetId: string;
  reasonAr: string;
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed';
  adminNote: string;
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorId: string;
  actorUsername: string;
  action: string;
  target: string;
  detailAr: string;
  ip: string;
  createdAt: string;
}

export interface CmsLessonRecord {
  id: string;
  titleAr: string;
  unitAr: string;
  cefr: string;
  descriptionAr: string;
  exercises: RoomQuestion[];
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserSegmentRecord {
  id: string;
  nameAr: string;
  filterRole: 'all' | UserRole;
  filterPlan: string;
  filterCountry: string;
  minXp: number;
  inactiveDays: number;
  createdAt: string;
}

export interface PointsConfigRecord {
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

export interface AbTestRecord {
  id: string;
  nameAr: string;
  area: 'pricing' | 'notification' | 'onboarding' | 'feature';
  variantA: string;
  variantB: string;
  conversionsA: number;
  conversionsB: number;
  active: boolean;
  createdAt: string;
}

export interface DripCampaignRecord {
  id: string;
  nameAr: string;
  trigger: 'inactive_3d' | 'unsubscribed_7d' | 'competition_win' | 'streak_risk';
  titleAr: string;
  bodyAr: string;
  active: boolean;
  sentCount: number;
}

export interface ActiveSessionRecord {
  id: string;
  userId: string;
  username: string;
  userAgent: string;
  ip: string;
  createdAt: string;
  lastActiveAt: string;
}

interface PlatformDb {
  users: UserRecord[];
  plans: PlanRecord[];
  transactions: TransactionRecord[];
  errorLogs: ErrorLogRecord[];
  siteConfig: SiteConfig;
  competitions: CompetitionRecord[];
  rooms: RoomRecord[];
  chatMessages: ChatMessageRecord[];
  notifications: NotificationRecord[];
  shopItems: ShopItemRecord[];
  coupons: CouponRecord[];
  tickets: SupportTicketRecord[];
  reports: ModerationReportRecord[];
  auditLogs: AuditLogRecord[];
  cmsLessons: CmsLessonRecord[];
  segments: UserSegmentRecord[];
  pointsConfig: PointsConfigRecord;
  abTests: AbTestRecord[];
  dripCampaigns: DripCampaignRecord[];
  bannedWords: string[];
  referrals: { inviterId: string; inviteeUsername: string; createdAt: string; rewardCoins: number }[];
  activeSessions: ActiveSessionRecord[];
  dailyClaims: Record<string, string>; // userId -> YYYY-MM-DD
}

const DEFAULT_PLANS: PlanRecord[] = [
  {
    id: 'free',
    nameAr: 'الخطة المجانية',
    descriptionAr: 'بداية مثالية لتعلّم أساسيات اللغة الإنجليزية يوميًا.',
    priceMonthly: 0,
    priceYearly: 0,
    currency: 'EGP',
    dailyAiLimit: 15,
    endlessStagesLimit: 10,
    features: ['الوحدات الأساسية (30 وحدة)', 'مراجعة ذكية SM-2', '15 استخدام يومي للذكاء الاصطناعي', 'حفظ محلي وسحابي للملف الشخصي'],
    active: true,
    highlighted: false,
    badgeAr: 'بداية',
  },
  {
    id: 'pro',
    nameAr: 'الخطة الاحترافية (Pro)',
    descriptionAr: 'للمتعلمين الجادين للوصول إلى الطلاقة بسرعة.',
    priceMonthly: 99,
    priceYearly: 890,
    currency: 'EGP',
    dailyAiLimit: 100,
    endlessStagesLimit: 100,
    features: ['100 استخدام ذكاء اصطناعي يوميًا', '100 مرحلة لانهائية إضافية', 'شهادات PDF + QR موثّقة', 'معلم صوتي وتدريب كتابة متقدم'],
    active: true,
    highlighted: true,
    badgeAr: 'الأكثر طلبًا',
  },
  {
    id: 'unlimited',
    nameAr: 'الباقة اللامحدودة (Max)',
    descriptionAr: 'إمكانيات كاملة بلا قيود مع أولوية توليد التمارين بالذكاء الاصطناعي.',
    priceMonthly: 199,
    priceYearly: 1790,
    currency: 'EGP',
    dailyAiLimit: -1,
    endlessStagesLimit: -1,
    features: ['مراحل بلا نهاية ∞ غير محدودة', 'استخدام غير محدود للذكاء الاصطناعي', 'جميع الوكلاء والتحديات الأسطورية', 'تقارير وتحليلات شاملة'],
    active: true,
    highlighted: false,
    badgeAr: 'بلا حدود',
  },
];

const DEFAULT_SITE_CONFIG: SiteConfig = {
  siteName: 'دو-عربي',
  tagline: 'تعلّم الإنجليزية للناطقين بالعربية',
  announcementAr: '',
  announcementActive: false,
  maintenanceMode: false,
  maintenanceMessageAr: 'نعمل حاليًا على تحديث الموقع وتحسينه، سنعود خلال لحظات.',
  registrationOpen: true,
  defaultPlanId: 'free',
  defaultCurrency: 'EGP',
  aiEnabled: true,
  aiOfflineFallback: true,
  aiThinkingLevel: 'low',
  aiDefaultVoice: 'Puck',
  aiDefaultAccent: 'en-US',
  supportContact: '',
  updatedAt: new Date().toISOString(),
};

const DEFAULT_POINTS_CONFIG: PointsConfigRecord = {
  lessonXp: 15,
  lessonCoins: 10,
  competitionWinCoins: 150,
  competitionWinGems: 25,
  referralRewardCoins: 80,
  referralRewardGems: 10,
  dailyChallengeCoins: 40,
  dailyChallengeGems: 5,
  dailyCoinCap: 600,
  eloKFactor: 24,
  trialDays: 7,
  autoTournamentEnabled: true,
};

const DEFAULT_SHOP_ITEMS: ShopItemRecord[] = [
  { id: 'shop_frame_gold', nameAr: 'إطار التاج الذهبي', descriptionAr: 'إطار ذهبي متوهج حول صورتك الشخصية.', category: 'frame', costCoins: 150, costGems: 10, payloadValue: 'gold', active: true, stock: -1 },
  { id: 'shop_frame_fire', nameAr: 'إطار لهب الحماس', descriptionAr: 'يبرز سلسلة حماسك أمام الجميع.', category: 'frame', costCoins: 120, costGems: 0, payloadValue: 'fire', active: true, stock: -1 },
  { id: 'shop_title_champion', nameAr: 'لقب: بطل الأسبوع', descriptionAr: 'يظهر بجانب اسمك في الدردشة والمسابقات.', category: 'title', costCoins: 200, costGems: 15, payloadValue: 'بطل الأسبوع', active: true, stock: -1 },
  { id: 'shop_title_grammar', nameAr: 'لقب: ملك القواعد', descriptionAr: 'لخبراء القواعد الإنجليزية والترجمة.', category: 'title', costCoins: 250, costGems: 20, payloadValue: 'ملك القواعد', active: true, stock: -1 },
  { id: 'shop_streak_freeze', nameAr: 'تجميد السلسلة (Freeze)', descriptionAr: 'يحمي سلسلة حماسك يومًا كاملًا.', category: 'booster', costCoins: 90, costGems: 0, payloadValue: 'streak_freeze', active: true, stock: -1 },
  { id: 'shop_xp_boost', nameAr: 'مضاعف XP ×2', descriptionAr: 'مضاعفة النقاط في الجلسة القادمة.', category: 'booster', costCoins: 140, costGems: 5, payloadValue: 'xp_boost', active: true, stock: -1 },
  { id: 'shop_mystery', nameAr: 'صندوق غامض أسطوري', descriptionAr: 'اربح عملات وجواهر ولقبًا نادرًا عشوائيًا!', category: 'mystery', costCoins: 100, costGems: 0, payloadValue: 'mystery', active: true, stock: -1 },
  { id: 'shop_voucher_pro', nameAr: 'قسيمة خصم 25% لباقة Pro', descriptionAr: 'تُستبدل عند الترقية إلى الخطة الاحترافية.', category: 'voucher', costCoins: 500, costGems: 40, payloadValue: 'PRO25', active: true, stock: 100 },
];

const DEFAULT_BATTLE_QUESTIONS: RoomQuestion[] = [
  { id: 'q1', promptAr: 'ما معنى جملة "I look forward to seeing you"؟', options: ['أتطلع لرؤيتك', 'أبحث عنك الآن', 'نسيت موعدك', 'سأغادر فورًا'], correctAnswer: 'أتطلع لرؤيتك' },
  { id: 'q2', promptAr: 'اختر الكلمة الصحيحة: She ___ to London yesterday.', options: ['went', 'go', 'gone', 'going'], correctAnswer: 'went' },
  { id: 'q3', promptAr: 'ما المرادف الأقرب لكلمة "Essential"؟', options: ['ضروري', 'قديم', 'مضحك', 'سريع'], correctAnswer: 'ضروري' },
  { id: 'q4', promptAr: 'ترجم إلى الإنجليزية: "هل يمكنك مساعدتي؟"', options: ['Can you help me?', 'Where do you live?', 'How much is it?', 'Do you like tea?'], correctAnswer: 'Can you help me?' },
  { id: 'q5', promptAr: 'اختر حرف الجر الصحيح: The meeting is ___ Monday.', options: ['on', 'in', 'at', 'by'], correctAnswer: 'on' },
];

const DEFAULT_COMPETITIONS: CompetitionRecord[] = [
  {
    id: 'cmp_weekly_league',
    titleAr: 'دوري الأسبوع العالمي (XP Sprint)',
    descriptionAr: 'اجمع أكبر عدد من النقاط هذا الأسبوع للترقية إلى دوري الماس والفوز بعملات وجواهر!',
    scope: 'group',
    region: 'global',
    kind: 'xp',
    seasonalTag: 'أسبوعي تلقائي',
    status: 'active',
    startAt: new Date(Date.now() - 86400_000).toISOString(),
    endAt: new Date(Date.now() + 6 * 86400_000).toISOString(),
    maxParticipants: 500,
    minLevel: 'A1',
    rewardCoins: 200,
    rewardGems: 30,
    rewardTitleAr: 'بطل الأسبوع',
    rewardBadgeId: 'weekly_champ',
    autoTournament: true,
    rewardsDistributed: false,
    participants: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cmp_speed_blitz',
    titleAr: 'تحدي السرعة والدقة (5 أسئلة)',
    descriptionAr: 'أجب بأسرع وقت وأعلى دقة في التحدي المباشر لتتصدر لوحة الصدارة!',
    scope: 'individual',
    region: 'global',
    kind: 'speed',
    status: 'active',
    startAt: new Date().toISOString(),
    endAt: new Date(Date.now() + 14 * 86400_000).toISOString(),
    maxParticipants: 300,
    minLevel: 'A1',
    rewardCoins: 150,
    rewardGems: 20,
    rewardTitleAr: 'البرق اللغوي',
    rewardBadgeId: 'speed_master',
    autoTournament: false,
    rewardsDistributed: false,
    participants: [],
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_ROOMS: RoomRecord[] = [
  {
    id: 'room_study_main',
    titleAr: 'غرفة الدراسة الجماعية الرئيسية',
    descriptionAr: 'ذاكر مع أصدقائك بمؤقت بومودورو مشترك ودردشة تحفيزية هادئة.',
    kind: 'study',
    topic: 'إنجليزية يومية',
    cefr: 'A2',
    hostUserId: 'system',
    hostName: 'إدارة دو-عربي',
    status: 'active',
    maxMembers: 50,
    isPrivate: false,
    inviteCode: 'STUDY1',
    goalLessons: 50,
    completedLessons: 12,
    pomodoroEndsAt: null,
    pomodoroMinutes: 25,
    currentQuestionIdx: 0,
    questions: [],
    members: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'room_challenge_fast',
    titleAr: 'غرفة تحدي السرعة (من الأسرع؟)',
    descriptionAr: 'انضم للغرفة وأجب عن الأسئلة السريعة مع الأعضاء وتصدّر الترتيب اللحظي!',
    kind: 'challenge',
    mode: 'fastest',
    topic: 'مفردات وقواعد',
    cefr: 'B1',
    hostUserId: 'system',
    hostName: 'إدارة دو-عربي',
    status: 'active',
    maxMembers: 40,
    isPrivate: false,
    inviteCode: 'FAST99',
    currentQuestionIdx: 0,
    questions: structuredClone(DEFAULT_BATTLE_QUESTIONS),
    members: [],
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_DRIP_CAMPAIGNS: DripCampaignRecord[] = [
  { id: 'drip_1', nameAr: 'استعادة غير النشطين', trigger: 'inactive_3d', titleAr: 'وحشتنا في دو-عربي!', bodyAr: 'درس واحد سريع (3 دقائق) يكفي لحماية سلسلتك اليوم.', active: true, sentCount: 0 },
  { id: 'drip_2', nameAr: 'تذكير خطر السلسلة', trigger: 'streak_risk', titleAr: 'حافظ على حماسك اليوم', bodyAr: 'أكمل تحديًا سريعًا قبل نهاية اليوم.', active: true, sentCount: 0 },
  { id: 'drip_3', nameAr: 'عرض خاص للترقية', trigger: 'unsubscribed_7d', titleAr: 'خصم 25% لفترة محدودة', bodyAr: 'جرّب الخطة الاحترافية Pro واستمتع بتوليد AI موسّع.', active: false, sentCount: 0 },
];

const DEFAULT_BANNED_WORDS = ['كلمة_مسيئة', 'شتيمة', 'spam_link', 'scam'];

let dbFilePath = '';
let memoryDb: PlatformDb | null = null;

function resolveDbPath(): string {
  if (dbFilePath) return dbFilePath;
  const preferredDir = path.join(process.cwd(), '.data');
  try {
    fs.mkdirSync(preferredDir, { recursive: true });
    const testPath = path.join(preferredDir, '.write-test');
    fs.writeFileSync(testPath, 'ok');
    fs.unlinkSync(testPath);
    dbFilePath = path.join(preferredDir, 'platform-db.json');
    return dbFilePath;
  } catch {
    dbFilePath = path.join(os.tmpdir(), 'duo-arabi-platform-db.json');
    return dbFilePath;
  }
}

function createInitialDb(): PlatformDb {
  return {
    users: [],
    plans: structuredClone(DEFAULT_PLANS),
    transactions: [],
    errorLogs: [],
    siteConfig: { ...DEFAULT_SITE_CONFIG, updatedAt: new Date().toISOString() },
    competitions: structuredClone(DEFAULT_COMPETITIONS),
    rooms: structuredClone(DEFAULT_ROOMS),
    chatMessages: [],
    notifications: [
      {
        id: 'ntf_welcome',
        titleAr: 'مرحبًا بك في دو-عربي!',
        bodyAr: 'تفقّد الغرف الجماعية والمسابقات والمتجر الجديد الآن واكسب عملاتك الأولى!',
        category: 'admin',
        link: '/community-hub',
        targetType: 'all',
        targetValue: 'all',
        sentAt: new Date().toISOString(),
        readBy: [],
        deletedBy: [],
        createdBy: 'system',
      },
    ],
    shopItems: structuredClone(DEFAULT_SHOP_ITEMS),
    coupons: [
      {
        id: 'cpn_welcome20',
        code: 'WELCOME20',
        discountType: 'percent',
        amount: 20,
        maxUses: 500,
        usedCount: 0,
        expiresAt: new Date(Date.now() + 90 * 86400_000).toISOString(),
        active: true,
        descriptionAr: 'خصم ترحيبي 20% للمستخدمين الجدد',
      },
    ],
    tickets: [],
    reports: [],
    auditLogs: [],
    cmsLessons: [],
    segments: [],
    pointsConfig: { ...DEFAULT_POINTS_CONFIG },
    abTests: [
      {
        id: 'ab_pricing',
        nameAr: 'اختبار عرض الباقة الاحترافية',
        area: 'pricing',
        variantA: 'السعر الشهري 99 جنيه',
        variantB: 'أول أسبوع مجانًا ثم 99 جنيه',
        conversionsA: 12,
        conversionsB: 19,
        active: true,
        createdAt: new Date().toISOString(),
      },
    ],
    dripCampaigns: structuredClone(DEFAULT_DRIP_CAMPAIGNS),
    bannedWords: [...DEFAULT_BANNED_WORDS],
    referrals: [],
    activeSessions: [],
    dailyClaims: {},
  };
}

function loadDb(): PlatformDb {
  if (memoryDb) return memoryDb;
  const filePath = resolveDbPath();
  const base = createInitialDb();
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Partial<PlatformDb>;
      memoryDb = {
        ...base,
        users: Array.isArray(parsed.users) ? parsed.users : [],
        plans: Array.isArray(parsed.plans) && parsed.plans.length > 0 ? parsed.plans : base.plans,
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        errorLogs: Array.isArray(parsed.errorLogs) ? parsed.errorLogs : [],
        siteConfig: { ...DEFAULT_SITE_CONFIG, ...(parsed.siteConfig || {}) },
        competitions: Array.isArray(parsed.competitions) ? parsed.competitions : base.competitions,
        rooms: Array.isArray(parsed.rooms) ? parsed.rooms : base.rooms,
        chatMessages: Array.isArray(parsed.chatMessages) ? parsed.chatMessages : [],
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications,
        shopItems: Array.isArray(parsed.shopItems) ? parsed.shopItems : base.shopItems,
        coupons: Array.isArray(parsed.coupons) ? parsed.coupons : base.coupons,
        tickets: Array.isArray(parsed.tickets) ? parsed.tickets : [],
        reports: Array.isArray(parsed.reports) ? parsed.reports : [],
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        cmsLessons: Array.isArray(parsed.cmsLessons) ? parsed.cmsLessons : [],
        segments: Array.isArray(parsed.segments) ? parsed.segments : [],
        pointsConfig: { ...DEFAULT_POINTS_CONFIG, ...(parsed.pointsConfig || {}) },
        abTests: Array.isArray(parsed.abTests) ? parsed.abTests : base.abTests,
        dripCampaigns: Array.isArray(parsed.dripCampaigns) ? parsed.dripCampaigns : base.dripCampaigns,
        bannedWords: Array.isArray(parsed.bannedWords) ? parsed.bannedWords : base.bannedWords,
        referrals: Array.isArray(parsed.referrals) ? parsed.referrals : [],
        activeSessions: Array.isArray(parsed.activeSessions) ? parsed.activeSessions : [],
        dailyClaims: parsed.dailyClaims && typeof parsed.dailyClaims === 'object' ? parsed.dailyClaims : {},
      };
      return memoryDb;
    }
  } catch (err) {
    console.error('[DB load error]', err);
  }
  memoryDb = base;
  saveDb(memoryDb);
  return memoryDb;
}

function saveDb(db: PlatformDb) {
  memoryDb = db;
  const filePath = resolveDbPath();
  try {
    const tmp = `${filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmp, filePath);
  } catch (err) {
    console.error('[DB save error]', err);
  }
}

function logServerError(source: ErrorLogRecord['source'], severity: ErrorLogRecord['severity'], message: string, route: string, stack?: string) {
  try {
    const db = loadDb();
    db.errorLogs.unshift({
      id: `err_${crypto.randomBytes(6).toString('hex')}`,
      source,
      severity,
      message: String(message).slice(0, 500),
      route: String(route).slice(0, 120),
      stack: stack ? String(stack).slice(0, 1200) : undefined,
      resolved: false,
      createdAt: new Date().toISOString(),
    });
    if (db.errorLogs.length > 80) db.errorLogs.length = 80;
    saveDb(db);
  } catch {
    // avoid recursive error logging
  }
}

// ============================================================
// 3. Password Hashing, Token Signing & Cookie Helpers
// ============================================================

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function normalizeUsername(raw: unknown): string {
  return String(raw ?? '').trim().toLowerCase();
}

function isValidUsername(u: string): boolean {
  return /^[a-z0-9._-]{3,32}$/.test(u);
}

function sanitizeAvatar(raw: unknown): string {
  const val = String(raw ?? '').trim();
  if (!val) return 'preset:duo';
  if (/^preset:[a-z0-9_-]{1,24}$/.test(val)) return val;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(val) && val.length <= 260_000) {
    return val;
  }
  return 'preset:duo';
}

const ALLOWED_COVER_THEMES = ['emerald', 'ocean', 'royal', 'sunset', 'gold', 'midnight'];
const ALLOWED_AVATAR_FRAMES = ['none', 'gold', 'emerald', 'sky', 'royal', 'fire', 'neon'];
const ALLOWED_QR_THEMES = ['emerald', 'ocean', 'royal', 'gold', 'dark'];
const ALLOWED_FOCUS = ['general', 'travel', 'business', 'ielts', 'medical', 'engineering', 'phrasal', 'idioms'];

function computeLeague(xp: number): string {
  if (xp >= 5000) return 'Legendary';
  if (xp >= 3000) return 'Diamond';
  if (xp >= 2000) return 'Ruby';
  if (xp >= 1200) return 'Sapphire';
  if (xp >= 600) return 'Gold';
  if (xp >= 250) return 'Silver';
  return 'Bronze';
}

function sanitizeUser(u: UserRecord) {
  const { passwordHash: _ph, ...safe } = u;
  const xp = u.publicStats?.xp ?? 0;
  return {
    ...safe,
    shareHandle: u.shareHandle || u.username,
    coverTheme: u.coverTheme && ALLOWED_COVER_THEMES.includes(u.coverTheme) ? u.coverTheme : (u.role === 'admin' ? 'gold' : 'emerald'),
    avatarFrame: u.avatarFrame && ALLOWED_AVATAR_FRAMES.includes(u.avatarFrame) ? u.avatarFrame : (u.role === 'admin' ? 'gold' : 'emerald'),
    qrTheme: u.qrTheme && ALLOWED_QR_THEMES.includes(u.qrTheme) ? u.qrTheme : 'emerald',
    country: u.country || '',
    learningFocus: u.learningFocus && ALLOWED_FOCUS.includes(u.learningFocus) ? u.learningFocus : 'general',
    isPublicProfile: u.isPublicProfile !== false,
    publicStats: u.publicStats || { xp: 0, streak: 0, lessons: 0, level: u.cefrGoal || 'A1' },
    coins: typeof u.coins === 'number' ? u.coins : 150,
    gems: typeof u.gems === 'number' ? u.gems : 25,
    elo: typeof u.elo === 'number' ? u.elo : 1200,
    league: u.league || computeLeague(xp),
    title: u.title || (u.role === 'admin' ? 'المؤسس الأسطوري' : ''),
    badges: Array.isArray(u.badges) ? u.badges : ['first_step'],
    inventory: Array.isArray(u.inventory) ? u.inventory : [],
    warnings: Array.isArray(u.warnings) ? u.warnings : [],
    referralCode: u.referralCode || `DUO-${(u.username || 'USR').slice(0, 4).toUpperCase()}-${u.id.slice(-4).toUpperCase()}`,
    adminSubRole: u.adminSubRole || (u.role === 'admin' ? 'super_admin' : undefined),
    lastSeenAt: u.lastSeenAt || u.lastLoginAt,
  };
}

function recordAudit(actor: UserRecord | undefined, action: string, target: string, detailAr: string, req?: Request) {
  try {
    const db = loadDb();
    db.auditLogs.unshift({
      id: `aud_${crypto.randomBytes(5).toString('hex')}`,
      actorId: actor?.id || 'system',
      actorUsername: actor?.username || 'system',
      action,
      target: String(target).slice(0, 80),
      detailAr: String(detailAr).slice(0, 260),
      ip: req ? String(req.headers['x-forwarded-for'] || req.ip || 'local').split(',')[0].trim().slice(0, 45) : 'system',
      createdAt: new Date().toISOString(),
    });
    if (db.auditLogs.length > 300) db.auditLogs = db.auditLogs.slice(0, 300);
    saveDb(db);
  } catch {
    // non-fatal
  }
}

function filterProfanity(text: string, bannedWords: string[]): { clean: string; flagged: boolean } {
  let clean = text;
  let flagged = false;
  for (const raw of bannedWords) {
    const w = raw.trim();
    if (!w || w.length < 2) continue;
    const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(escaped, 'gi');
    if (re.test(clean)) {
      flagged = true;
      clean = clean.replace(re, '***');
    }
  }
  return { clean, flagged };
}

function signToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + SESSION_TTL_MS })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): { uid: string; exp: number } | null {
  try {
    const [payload, sig] = token.split('.');
    if (!payload || !sig) return null;
    const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { uid?: string; exp?: number };
    if (!data.uid || typeof data.exp !== 'number' || Date.now() > data.exp) return null;
    return { uid: data.uid, exp: data.exp };
  } catch {
    return null;
  }
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie || '';
  const out: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    out[k] = decodeURIComponent(v);
  }
  return out;
}

function setSessionCookie(req: Request, res: Response, token: string) {
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http');
  const isHttps = proto.includes('https') || process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response) {
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http');
  const isHttps = proto.includes('https') || process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

interface AuthedRequest extends Request {
  user?: UserRecord;
  authViaCookie?: boolean;
}

function getAuthenticatedUser(req: AuthedRequest): { user: UserRecord | null; viaCookie: boolean } {
  const authHeader = req.headers.authorization || '';
  let token = '';
  let viaCookie = false;
  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req);
    if (cookies[COOKIE_NAME]) {
      token = cookies[COOKIE_NAME];
      viaCookie = true;
    }
  }
  if (!token) return { user: null, viaCookie: false };
  const verified = verifyToken(token);
  if (!verified) return { user: null, viaCookie };
  const db = loadDb();
  const user = db.users.find((u) => u.id === verified.uid) || null;
  if (!user || user.status !== 'active') return { user: null, viaCookie };
  return { user, viaCookie };
}

function checkCsrfForCookieMutation(req: AuthedRequest, res: Response): boolean {
  if (!req.authViaCookie) return true;
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return true;
  if (req.headers['x-requested-with'] === 'duo-arabi') return true;
  const origin = req.headers.origin;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) return true;
    } catch {
      // reject invalid origin
    }
  }
  res.status(403).json({ error: 'CSRF_BLOCKED', message: 'طلب غير موثوق المصدر.' });
  return false;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const { user, viaCookie } = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'UNAUTHORIZED', message: 'يرجى تسجيل الدخول أولًا.' });
    return;
  }
  req.user = user;
  req.authViaCookie = viaCookie;
  if (!checkCsrfForCookieMutation(req, res)) return;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'FORBIDDEN', message: 'هذه الصلاحية مخصصة للأدمن فقط.' });
      return;
    }
    next();
  });
}

function requireAdminOrPerm(perm: keyof AccountantPermissions) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    requireAuth(req, res, () => {
      const u = req.user!;
      if (u.role === 'admin' || (u.role === 'accountant' && u.permissions?.[perm])) {
        next();
        return;
      }
      res.status(403).json({ error: 'FORBIDDEN', message: 'ليس لديك صلاحية تنفيذ هذا الإجراء.' });
    });
  };
}

function checkAiAccessAndQuota(req: AuthedRequest, res: Response): GoogleGenAI | null {
  const db = loadDb();
  if (!db.siteConfig.aiEnabled) {
    res.status(503).json({
      error: 'AI_DISABLED',
      message: 'الذكاء الاصطناعي معطّل مؤقتًا من لوحة تحكم الأدمن.',
    });
    return null;
  }
  const { user } = getAuthenticatedUser(req);
  if (user && user.role !== 'admin' && !user.unlimited) {
    const today = new Date().toISOString().slice(0, 10);
    if (user.aiCallsDate !== today) {
      user.aiCallsDate = today;
      user.aiCallsToday = 0;
    }
    const plan = db.plans.find((p) => p.id === user.planId);
    const limit = plan ? plan.dailyAiLimit : 15;
    if (limit !== -1 && user.aiCallsToday >= limit) {
      res.status(429).json({
        error: 'PLAN_QUOTA_EXCEEDED',
        message: `لقد وصلت للحد اليومي للذكاء الاصطناعي في باقتك (${limit} طلب). يمكنك الترقية لباقة أعلى من صفحة حسابك.`,
      });
      return null;
    }
    user.aiCallsToday += 1;
    saveDb(db);
  }
  const { ai } = getClients();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_UNAVAILABLE',
      message: 'خدمة الذكاء الاصطناعي غير متاحة حاليًا. يمكنك متابعة التعلّم بجميع الدروس المحفوظة محليًا.',
    });
    return null;
  }
  return ai;
}

function handleApiError(res: Response, err: unknown, route = '/api/gemini') {
  const message = err instanceof Error ? err.message : 'Unknown error';
  const stack = err instanceof Error ? err.stack : undefined;
  console.error(`[API error ${route}]`, message);
  logServerError('ai', 'error', message, route, stack);
  const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
    ? 429
    : message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')
      ? 403
      : 500;
  res.status(status).json({
    error: status === 429 ? 'RATE_LIMIT' : status === 403 ? 'KEY_INVALID' : 'API_ERROR',
    message:
      status === 429
        ? 'تم تجاوز الحد المؤقت لطلبات الذكاء الاصطناعي. يرجى المحاولة بعد قليل.'
        : status === 403
          ? 'يرجى التحقق من مفتاح API في متغيرات البيئة (Environment Variables).'
          : 'تعذر إتمام طلب الذكاء الاصطناعي حاليًا. يمكنك المتابعة بالدروس المحلية.',
  });
}

// ============================================================
// 4. Express App & Public Config / Auth Endpoints
// ============================================================

export const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '15mb' }));

// Public site config & bootstrap status (no secrets, no PII)
app.get('/api/public/config', (_req: Request, res: Response) => {
  const db = loadDb();
  const keyInfo = getGeminiKeyInfo();
  res.json({
    hasAdmin: db.users.some((u) => u.role === 'admin'),
    usersCount: db.users.length,
    siteConfig: db.siteConfig,
    plans: db.plans.filter((p) => p.active),
    aiAvailable: Boolean(keyInfo.key) && db.siteConfig.aiEnabled,
  });
});

// Public shareable profile card (safe public fields only — no PII, no secrets)
app.get('/api/public/users/:handle', (req: Request, res: Response) => {
  const handle = normalizeUsername(req.params.handle);
  if (!isValidUsername(handle)) {
    res.status(400).json({ error: 'INVALID_HANDLE', message: 'اسم المشاركة غير صالح.' });
    return;
  }
  const db = loadDb();
  const user = db.users.find(
    (u) => (u.shareHandle || u.username).toLowerCase() === handle || u.username.toLowerCase() === handle
  );
  if (!user || user.status !== 'active') {
    res.status(404).json({ error: 'NOT_FOUND', message: 'لم يتم العثور على هذا الملف الشخصي.' });
    return;
  }
  if (user.isPublicProfile === false) {
    res.status(403).json({ error: 'PRIVATE_PROFILE', message: 'هذا الملف الشخصي خاص حاليًا.' });
    return;
  }
  const safe = sanitizeUser(user);
  res.json({
    profile: {
      shareHandle: safe.shareHandle,
      displayName: safe.displayName,
      role: safe.role,
      unlimited: safe.unlimited,
      avatar: safe.avatar,
      avatarFrame: safe.avatarFrame,
      coverTheme: safe.coverTheme,
      qrTheme: safe.qrTheme,
      bio: safe.bio,
      country: safe.country,
      cefrGoal: safe.cefrGoal,
      learningFocus: safe.learningFocus,
      joinedAt: safe.createdAt,
      publicStats: safe.publicStats,
    },
  });
});

// Check current authenticated user
app.get('/api/auth/me', (req: AuthedRequest, res: Response) => {
  const { user } = getAuthenticatedUser(req);
  const db = loadDb();
  if (!user) {
    res.json({
      user: null,
      hasAdmin: db.users.some((u) => u.role === 'admin'),
      siteConfig: db.siteConfig,
    });
    return;
  }
  res.json({
    user: sanitizeUser(user),
    hasAdmin: db.users.some((u) => u.role === 'admin'),
    siteConfig: db.siteConfig,
  });
});

// Register with username + password ONLY (first user EVER becomes Admin!)
app.post('/api/auth/register', (req: Request, res: Response) => {
  const db = loadDb();
  const username = normalizeUsername(req.body?.username);
  const password = String(req.body?.password ?? '');
  const displayName = String(req.body?.displayName ?? '').trim().slice(0, 50) || username;

  if (!isValidUsername(username)) {
    res.status(400).json({
      error: 'INVALID_USERNAME',
      message: 'اسم المستخدم يجب أن يكون 3 إلى 32 حرفًا إنجليزيًا أو أرقامًا بدون مسافات (مثل: ahmed_1).',
    });
    return;
  }
  if (password.length < 6 || password.length > 128) {
    res.status(400).json({
      error: 'INVALID_PASSWORD',
      message: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.',
    });
    return;
  }

  const isFirstUser = db.users.length === 0;
  if (!isFirstUser && !db.siteConfig.registrationOpen) {
    res.status(403).json({
      error: 'REGISTRATION_CLOSED',
      message: 'التسجيل مغلق حاليًا من قِبل الإدارة.',
    });
    return;
  }

  if (db.users.some((u) => u.username === username)) {
    res.status(409).json({
      error: 'USERNAME_TAKEN',
      message: 'اسم المستخدم مستخدم بالفعل. اختر اسمًا آخر.',
    });
    return;
  }

  const now = new Date().toISOString();
  const defaultPlanId = db.plans.some((p) => p.id === db.siteConfig.defaultPlanId)
    ? db.siteConfig.defaultPlanId
    : db.plans[0]?.id || 'free';

  const newUser: UserRecord = {
    id: `usr_${crypto.randomBytes(8).toString('hex')}`,
    username,
    displayName,
    passwordHash: hashPassword(password),
    role: isFirstUser ? 'admin' : 'user',
    status: 'active',
    planId: isFirstUser ? 'unlimited' : defaultPlanId,
    unlimited: isFirstUser,
    avatar: isFirstUser ? 'preset:crown' : 'preset:duo',
    bio: '',
    phone: '',
    cefrGoal: 'B2',
    dailyGoalXp: 20,
    permissions: isFirstUser
      ? {
          canViewRevenue: true,
          canViewTransactions: true,
          canCreateInvoices: true,
          canApprovePayments: true,
          canManagePlans: true,
          canViewUsers: true,
          canManageSubscriptions: true,
          canExportReports: true,
        }
      : { ...DEFAULT_ACCOUNTANT_PERMISSIONS, canApprovePayments: false, canCreateInvoices: false, canManageSubscriptions: false, canViewUsers: false, canViewRevenue: false, canViewTransactions: false, canExportReports: false },
    notes: isFirstUser ? 'حساب الأدمن الأساسي (أول مستخدم)' : '',
    createdAt: now,
    lastLoginAt: now,
    aiCallsToday: 0,
    aiCallsDate: now.slice(0, 10),
    shareHandle: username,
    coverTheme: isFirstUser ? 'gold' : 'emerald',
    avatarFrame: isFirstUser ? 'gold' : 'emerald',
    qrTheme: isFirstUser ? 'gold' : 'emerald',
    country: '',
    learningFocus: 'general',
    isPublicProfile: true,
    publicStats: { xp: 120, streak: 1, lessons: 0, level: 'A1' },
  };

  db.users.push(newUser);
  saveDb(db);

  const token = signToken(newUser.id);
  setSessionCookie(req, res, token);
  res.status(201).json({
    token,
    user: sanitizeUser(newUser),
    isFirstAdmin: isFirstUser,
  });
});

// Login with username + password
app.post('/api/auth/login', (req: Request, res: Response) => {
  const db = loadDb();
  const username = normalizeUsername(req.body?.username);
  const password = String(req.body?.password ?? '');
  const user = db.users.find((u) => u.username === username);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({
      error: 'INVALID_CREDENTIALS',
      message: 'اسم المستخدم أو كلمة المرور غير صحيحة.',
    });
    return;
  }
  if (user.status !== 'active') {
    res.status(403).json({
      error: 'ACCOUNT_SUSPENDED',
      message: 'تم إيقاف هذا الحساب مؤقتًا. تواصل مع إدارة الموقع.',
    });
    return;
  }
  user.lastLoginAt = new Date().toISOString();
  saveDb(db);

  const token = signToken(user.id);
  setSessionCookie(req, res, token);
  res.json({ token, user: sanitizeUser(user) });
});

// Logout
app.post('/api/auth/logout', (req: Request, res: Response) => {
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

// ============================================================
// 5. User Profile, Password Change & Upgrade Requests
// ============================================================

app.patch('/api/profile', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const user = db.users.find((u) => u.id === req.user!.id);
  if (!user) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'المستخدم غير موجود.' });
    return;
  }
  const {
    displayName,
    avatar,
    bio,
    phone,
    cefrGoal,
    dailyGoalXp,
    shareHandle,
    coverTheme,
    avatarFrame,
    qrTheme,
    country,
    learningFocus,
    isPublicProfile,
    publicStats,
  } = req.body ?? {};
  if (displayName !== undefined) user.displayName = String(displayName).trim().slice(0, 50) || user.username;
  if (avatar !== undefined) user.avatar = sanitizeAvatar(avatar);
  if (bio !== undefined) user.bio = String(bio).trim().slice(0, 240);
  if (phone !== undefined) user.phone = String(phone).trim().slice(0, 32);
  if (cefrGoal !== undefined && ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(String(cefrGoal))) {
    user.cefrGoal = String(cefrGoal);
  }
  if (dailyGoalXp !== undefined) {
    const n = Number(dailyGoalXp);
    if (Number.isFinite(n)) user.dailyGoalXp = Math.max(5, Math.min(500, Math.round(n)));
  }
  if (shareHandle !== undefined) {
    const cleanHandle = normalizeUsername(shareHandle);
    if (!isValidUsername(cleanHandle)) {
      res.status(400).json({
        error: 'INVALID_HANDLE',
        message: 'اسم المشاركة يجب أن يكون 3 إلى 32 حرفًا إنجليزيًا أو أرقامًا أو (. _ -) بدون مسافات.',
      });
      return;
    }
    const taken = db.users.some(
      (other) =>
        other.id !== user.id &&
        ((other.shareHandle || other.username).toLowerCase() === cleanHandle || other.username.toLowerCase() === cleanHandle)
    );
    if (taken) {
      res.status(409).json({
        error: 'HANDLE_TAKEN',
        message: 'اسم المشاركة هذا مستخدم بالفعل. اختر اسمًا مميزًا آخر.',
      });
      return;
    }
    user.shareHandle = cleanHandle;
  }
  if (coverTheme !== undefined && ALLOWED_COVER_THEMES.includes(String(coverTheme))) {
    user.coverTheme = String(coverTheme);
  }
  if (avatarFrame !== undefined && ALLOWED_AVATAR_FRAMES.includes(String(avatarFrame))) {
    user.avatarFrame = String(avatarFrame);
  }
  if (qrTheme !== undefined && ALLOWED_QR_THEMES.includes(String(qrTheme))) {
    user.qrTheme = String(qrTheme);
  }
  if (country !== undefined) {
    user.country = String(country).trim().slice(0, 40);
  }
  if (learningFocus !== undefined && ALLOWED_FOCUS.includes(String(learningFocus))) {
    user.learningFocus = String(learningFocus);
  }
  if (isPublicProfile !== undefined) {
    user.isPublicProfile = Boolean(isPublicProfile);
  }
  if (publicStats && typeof publicStats === 'object') {
    const xpVal = Number(publicStats.xp);
    const streakVal = Number(publicStats.streak);
    const lessonsVal = Number(publicStats.lessons);
    const levelVal = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(String(publicStats.level))
      ? String(publicStats.level)
      : user.cefrGoal || 'A1';
    user.publicStats = {
      xp: Number.isFinite(xpVal) ? Math.max(0, Math.min(10_000_000, Math.round(xpVal))) : 0,
      streak: Number.isFinite(streakVal) ? Math.max(0, Math.min(100_000, Math.round(streakVal))) : 0,
      lessons: Number.isFinite(lessonsVal) ? Math.max(0, Math.min(100_000, Math.round(lessonsVal))) : 0,
      level: levelVal,
    };
  }
  saveDb(db);
  res.json({ user: sanitizeUser(user) });
});

app.post('/api/profile/password', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const user = db.users.find((u) => u.id === req.user!.id);
  if (!user) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'المستخدم غير موجود.' });
    return;
  }
  const currentPassword = String(req.body?.currentPassword ?? '');
  const newPassword = String(req.body?.newPassword ?? '');
  if (!verifyPassword(currentPassword, user.passwordHash)) {
    res.status(400).json({ error: 'WRONG_PASSWORD', message: 'كلمة المرور الحالية غير صحيحة.' });
    return;
  }
  if (newPassword.length < 6 || newPassword.length > 128) {
    res.status(400).json({ error: 'INVALID_PASSWORD', message: 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.' });
    return;
  }
  user.passwordHash = hashPassword(newPassword);
  saveDb(db);
  res.json({ ok: true, message: 'تم تغيير كلمة المرور بنجاح.' });
});

app.post('/api/profile/request-plan', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const { planId, billingCycle = 'monthly', paymentMethod = 'transfer', note = '' } = req.body ?? {};
  const plan = db.plans.find((p) => p.id === String(planId) && p.active);
  if (!plan) {
    res.status(404).json({ error: 'PLAN_NOT_FOUND', message: 'الخطة غير موجودة.' });
    return;
  }
  const cycle = billingCycle === 'yearly' ? 'yearly' : 'monthly';
  const amount = cycle === 'yearly' ? plan.priceYearly : plan.priceMonthly;
  const now = new Date().toISOString();
  const tx: TransactionRecord = {
    id: `tx_${crypto.randomBytes(6).toString('hex')}`,
    userId: req.user!.id,
    username: req.user!.username,
    planId: plan.id,
    planNameAr: plan.nameAr,
    amount,
    currency: plan.currency,
    billingCycle: cycle,
    status: amount === 0 ? 'approved' : 'pending',
    paymentMethod: String(paymentMethod).slice(0, 40),
    note: String(note).slice(0, 200),
    createdAt: now,
    updatedAt: now,
  };
  db.transactions.unshift(tx);
  if (amount === 0) {
    const user = db.users.find((u) => u.id === req.user!.id);
    if (user) {
      user.planId = plan.id;
      user.unlimited = plan.dailyAiLimit === -1 && plan.endlessStagesLimit === -1;
    }
  }
  saveDb(db);
  res.status(201).json({ transaction: tx });
});

// Client runtime error telemetry (sanitized, bounded)
app.post('/api/errors/report', (req: Request, res: Response) => {
  const message = String(req.body?.message ?? '').trim();
  const route = String(req.body?.route ?? '/').trim();
  const stack = String(req.body?.stack ?? '').trim();
  const severityRaw = String(req.body?.severity ?? 'error');
  const severity: ErrorLogRecord['severity'] =
    severityRaw === 'critical' || severityRaw === 'warning' || severityRaw === 'info' ? severityRaw : 'error';
  if (message) {
    logServerError('client', severity, message, route, stack || undefined);
  }
  res.json({ ok: true });
});

// ============================================================
// 6. Accountant & Admin Shared Endpoints (RBAC Protected)
// ============================================================

app.get('/api/admin/users', requireAdminOrPerm('canViewUsers'), (_req: AuthedRequest, res: Response) => {
  const db = loadDb();
  res.json({ users: db.users.map(sanitizeUser) });
});

app.get('/api/admin/plans', (_req: Request, res: Response) => {
  const db = loadDb();
  res.json({ plans: db.plans });
});

app.post('/api/admin/plans', requireAdminOrPerm('canManagePlans'), (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const body = req.body ?? {};
  const idRaw = normalizeUsername(body.id || `plan_${crypto.randomBytes(3).toString('hex')}`);
  const id = idRaw.replace(/[^a-z0-9_-]/g, '') || `plan_${Date.now()}`;
  if (db.plans.some((p) => p.id === id)) {
    res.status(409).json({ error: 'PLAN_EXISTS', message: 'معرّف الخطة موجود بالفعل.' });
    return;
  }
  const plan: PlanRecord = {
    id,
    nameAr: String(body.nameAr || 'خطة جديدة').trim().slice(0, 60),
    descriptionAr: String(body.descriptionAr || '').trim().slice(0, 200),
    priceMonthly: Math.max(0, Number(body.priceMonthly) || 0),
    priceYearly: Math.max(0, Number(body.priceYearly) || 0),
    currency: String(body.currency || db.siteConfig.defaultCurrency || 'EGP').slice(0, 10),
    dailyAiLimit: Number(body.dailyAiLimit) === -1 ? -1 : Math.max(0, Number(body.dailyAiLimit) || 0),
    endlessStagesLimit: Number(body.endlessStagesLimit) === -1 ? -1 : Math.max(0, Number(body.endlessStagesLimit) || 0),
    features: Array.isArray(body.features)
      ? body.features.map((f: unknown) => String(f).trim()).filter(Boolean).slice(0, 12)
      : [],
    active: body.active !== false,
    highlighted: Boolean(body.highlighted),
    badgeAr: String(body.badgeAr || '').trim().slice(0, 30),
  };
  db.plans.push(plan);
  saveDb(db);
  res.status(201).json({ plan });
});

app.patch('/api/admin/plans/:id', requireAdminOrPerm('canManagePlans'), (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const plan = db.plans.find((p) => p.id === req.params.id);
  if (!plan) {
    res.status(404).json({ error: 'PLAN_NOT_FOUND', message: 'الخطة غير موجودة.' });
    return;
  }
  const body = req.body ?? {};
  if (body.nameAr !== undefined) plan.nameAr = String(body.nameAr).trim().slice(0, 60);
  if (body.descriptionAr !== undefined) plan.descriptionAr = String(body.descriptionAr).trim().slice(0, 200);
  if (body.priceMonthly !== undefined) plan.priceMonthly = Math.max(0, Number(body.priceMonthly) || 0);
  if (body.priceYearly !== undefined) plan.priceYearly = Math.max(0, Number(body.priceYearly) || 0);
  if (body.currency !== undefined) plan.currency = String(body.currency).slice(0, 10);
  if (body.dailyAiLimit !== undefined) plan.dailyAiLimit = Number(body.dailyAiLimit) === -1 ? -1 : Math.max(0, Number(body.dailyAiLimit) || 0);
  if (body.endlessStagesLimit !== undefined) plan.endlessStagesLimit = Number(body.endlessStagesLimit) === -1 ? -1 : Math.max(0, Number(body.endlessStagesLimit) || 0);
  if (Array.isArray(body.features)) plan.features = body.features.map((f: unknown) => String(f).trim()).filter(Boolean).slice(0, 12);
  if (body.active !== undefined) plan.active = Boolean(body.active);
  if (body.highlighted !== undefined) plan.highlighted = Boolean(body.highlighted);
  if (body.badgeAr !== undefined) plan.badgeAr = String(body.badgeAr).trim().slice(0, 30);
  saveDb(db);
  res.json({ plan });
});

app.delete('/api/admin/plans/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  if (db.plans.length <= 1) {
    res.status(400).json({ error: 'LAST_PLAN', message: 'يجب الإبقاء على خطة واحدة على الأقل.' });
    return;
  }
  db.plans = db.plans.filter((p) => p.id !== req.params.id);
  const fallbackId = db.plans[0].id;
  for (const u of db.users) {
    if (u.planId === req.params.id) u.planId = fallbackId;
  }
  saveDb(db);
  res.json({ ok: true });
});

// Transactions & Financial Ledger
app.get('/api/admin/transactions', requireAdminOrPerm('canViewTransactions'), (_req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const approved = db.transactions.filter((t) => t.status === 'approved');
  const pending = db.transactions.filter((t) => t.status === 'pending');
  const totalRevenue = approved.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const pendingRevenue = pending.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  res.json({
    transactions: db.transactions,
    summary: {
      totalRevenue,
      pendingRevenue,
      approvedCount: approved.length,
      pendingCount: pending.length,
      currency: db.siteConfig.defaultCurrency,
    },
  });
});

app.post('/api/admin/transactions', requireAdminOrPerm('canCreateInvoices'), (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const { userId, planId, amount, billingCycle = 'monthly', status = 'approved', paymentMethod = 'cash', note = '' } = req.body ?? {};
  const user = db.users.find((u) => u.id === String(userId) || u.username === normalizeUsername(userId));
  const plan = db.plans.find((p) => p.id === String(planId)) || db.plans[0];
  const now = new Date().toISOString();
  const safeStatus: TransactionRecord['status'] =
    status === 'pending' || status === 'approved' || status === 'rejected' || status === 'refunded' ? status : 'approved';
  const tx: TransactionRecord = {
    id: `tx_${crypto.randomBytes(6).toString('hex')}`,
    userId: user?.id || 'manual',
    username: user?.username || String(req.body?.username || 'manual').slice(0, 32),
    planId: plan?.id || 'free',
    planNameAr: plan?.nameAr || 'دفعة مخصصة',
    amount: Math.max(0, Number(amount ?? plan?.priceMonthly ?? 0)),
    currency: plan?.currency || db.siteConfig.defaultCurrency,
    billingCycle: billingCycle === 'yearly' ? 'yearly' : billingCycle === 'one_time' ? 'one_time' : 'monthly',
    status: safeStatus,
    paymentMethod: String(paymentMethod).slice(0, 40),
    note: String(note).slice(0, 240),
    createdAt: now,
    updatedAt: now,
    handledBy: req.user!.username,
  };
  db.transactions.unshift(tx);
  if (user && safeStatus === 'approved' && plan) {
    user.planId = plan.id;
    user.unlimited = user.role === 'admin' || (plan.dailyAiLimit === -1 && plan.endlessStagesLimit === -1);
  }
  saveDb(db);
  res.status(201).json({ transaction: tx });
});

app.patch('/api/admin/transactions/:id', requireAdminOrPerm('canApprovePayments'), (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const tx = db.transactions.find((t) => t.id === req.params.id);
  if (!tx) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'المعاملة غير موجودة.' });
    return;
  }
  const { status, note } = req.body ?? {};
  if (status && ['pending', 'approved', 'rejected', 'refunded'].includes(String(status))) {
    tx.status = status;
    tx.handledBy = req.user!.username;
    tx.updatedAt = new Date().toISOString();
    if (status === 'approved') {
      const user = db.users.find((u) => u.id === tx.userId);
      const plan = db.plans.find((p) => p.id === tx.planId);
      if (user && plan) {
        user.planId = plan.id;
        user.unlimited = user.role === 'admin' || (plan.dailyAiLimit === -1 && plan.endlessStagesLimit === -1);
      }
    }
  }
  if (note !== undefined) tx.note = String(note).slice(0, 240);
  saveDb(db);
  res.json({ transaction: tx });
});

// ============================================================
// 7. Admin-Only Controls (Users, RBAC, Site Config, AI Diagnostics & Auto-Fix)
// ============================================================

app.get('/api/admin/overview', requireAdminOrPerm('canViewRevenue'), (_req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const keyInfo = getGeminiKeyInfo();
  const approvedRevenue = db.transactions
    .filter((t) => t.status === 'approved')
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);
  res.json({
    usersCount: db.users.length,
    adminsCount: db.users.filter((u) => u.role === 'admin').length,
    accountantsCount: db.users.filter((u) => u.role === 'accountant').length,
    activeUsersCount: db.users.filter((u) => u.status === 'active').length,
    plansCount: db.plans.length,
    pendingTxCount: db.transactions.filter((t) => t.status === 'pending').length,
    approvedRevenue,
    currency: db.siteConfig.defaultCurrency,
    openErrorsCount: db.errorLogs.filter((e) => !e.resolved).length,
    aiConfigured: Boolean(keyInfo.key),
    aiKeySource: keyInfo.source,
    siteConfig: db.siteConfig,
  });
});

app.patch('/api/admin/users/:id', requireAdminOrPerm('canManageSubscriptions'), (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const target = db.users.find((u) => u.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'المستخدم غير موجود.' });
    return;
  }
  const isAdminCaller = req.user!.role === 'admin';
  const body = req.body ?? {};

  // Accountants with canManageSubscriptions can only change planId on non-admins
  if (!isAdminCaller) {
    if (target.role === 'admin') {
      res.status(403).json({ error: 'FORBIDDEN', message: 'لا يمكن تعديل حساب الأدمن.' });
      return;
    }
    if (body.planId !== undefined && db.plans.some((p) => p.id === String(body.planId))) {
      target.planId = String(body.planId);
      const plan = db.plans.find((p) => p.id === target.planId);
      target.unlimited = Boolean(plan && plan.dailyAiLimit === -1 && plan.endlessStagesLimit === -1);
    }
    saveDb(db);
    res.json({ user: sanitizeUser(target) });
    return;
  }

  // Full Admin powers
  if (body.displayName !== undefined) target.displayName = String(body.displayName).trim().slice(0, 50) || target.username;
  if (body.role !== undefined && ['admin', 'accountant', 'user'].includes(String(body.role))) {
    // Prevent removing the last admin
    if (target.role === 'admin' && body.role !== 'admin' && db.users.filter((u) => u.role === 'admin').length <= 1) {
      res.status(400).json({ error: 'LAST_ADMIN', message: 'لا يمكن سحب صلاحية الأدمن من آخر حساب أدمن.' });
      return;
    }
    target.role = body.role;
    if (body.role === 'accountant' && !body.permissions) {
      target.permissions = { ...DEFAULT_ACCOUNTANT_PERMISSIONS };
    }
    if (body.role === 'admin') {
      target.unlimited = true;
    }
  }
  if (body.status !== undefined && ['active', 'suspended'].includes(String(body.status))) {
    if (target.id === req.user!.id && body.status === 'suspended') {
      res.status(400).json({ error: 'SELF_SUSPEND', message: 'لا يمكنك إيقاف حسابك الحالي.' });
      return;
    }
    target.status = body.status;
  }
  if (body.planId !== undefined && db.plans.some((p) => p.id === String(body.planId))) {
    target.planId = String(body.planId);
  }
  if (body.unlimited !== undefined) {
    target.unlimited = target.role === 'admin' ? true : Boolean(body.unlimited);
  }
  if (body.notes !== undefined) target.notes = String(body.notes).slice(0, 300);
  if (body.permissions && typeof body.permissions === 'object') {
    const p = body.permissions as Partial<AccountantPermissions>;
    target.permissions = {
      canViewRevenue: Boolean(p.canViewRevenue),
      canViewTransactions: Boolean(p.canViewTransactions),
      canCreateInvoices: Boolean(p.canCreateInvoices),
      canApprovePayments: Boolean(p.canApprovePayments),
      canManagePlans: Boolean(p.canManagePlans),
      canViewUsers: Boolean(p.canViewUsers),
      canManageSubscriptions: Boolean(p.canManageSubscriptions),
      canExportReports: Boolean(p.canExportReports),
    };
  }
  if (body.resetPassword) {
    const np = String(body.resetPassword);
    if (np.length < 6 || np.length > 128) {
      res.status(400).json({ error: 'INVALID_PASSWORD', message: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.' });
      return;
    }
    target.passwordHash = hashPassword(np);
  }
  saveDb(db);
  res.json({ user: sanitizeUser(target) });
});

app.delete('/api/admin/users/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const target = db.users.find((u) => u.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'المستخدم غير موجود.' });
    return;
  }
  if (target.id === req.user!.id) {
    res.status(400).json({ error: 'SELF_DELETE', message: 'لا يمكنك حذف حسابك الحالي.' });
    return;
  }
  db.users = db.users.filter((u) => u.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// Site Config
app.get('/api/admin/config', requireAdmin, (_req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const keyInfo = getGeminiKeyInfo();
  res.json({
    siteConfig: db.siteConfig,
    aiConfigured: Boolean(keyInfo.key),
    aiKeySource: keyInfo.source,
  });
});

app.patch('/api/admin/config', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const body = req.body ?? {};
  const sc = db.siteConfig;
  if (body.siteName !== undefined) sc.siteName = String(body.siteName).trim().slice(0, 60) || 'دو-عربي';
  if (body.tagline !== undefined) sc.tagline = String(body.tagline).trim().slice(0, 120);
  if (body.announcementAr !== undefined) sc.announcementAr = String(body.announcementAr).trim().slice(0, 240);
  if (body.announcementActive !== undefined) sc.announcementActive = Boolean(body.announcementActive);
  if (body.maintenanceMode !== undefined) sc.maintenanceMode = Boolean(body.maintenanceMode);
  if (body.maintenanceMessageAr !== undefined) sc.maintenanceMessageAr = String(body.maintenanceMessageAr).trim().slice(0, 240);
  if (body.registrationOpen !== undefined) sc.registrationOpen = Boolean(body.registrationOpen);
  if (body.defaultPlanId !== undefined && db.plans.some((p) => p.id === String(body.defaultPlanId))) sc.defaultPlanId = String(body.defaultPlanId);
  if (body.defaultCurrency !== undefined) sc.defaultCurrency = String(body.defaultCurrency).trim().slice(0, 10) || 'EGP';
  if (body.aiEnabled !== undefined) sc.aiEnabled = Boolean(body.aiEnabled);
  if (body.aiOfflineFallback !== undefined) sc.aiOfflineFallback = Boolean(body.aiOfflineFallback);
  if (body.aiThinkingLevel === 'low' || body.aiThinkingLevel === 'medium') sc.aiThinkingLevel = body.aiThinkingLevel;
  if (['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'].includes(String(body.aiDefaultVoice))) sc.aiDefaultVoice = body.aiDefaultVoice;
  if (['en-US', 'en-GB', 'en-AU'].includes(String(body.aiDefaultAccent))) sc.aiDefaultAccent = body.aiDefaultAccent;
  if (body.supportContact !== undefined) sc.supportContact = String(body.supportContact).trim().slice(0, 120);
  sc.updatedAt = new Date().toISOString();
  saveDb(db);
  res.json({ siteConfig: sc });
});

// Diagnostics, Error Logs, AI Live Test, AI Root-Cause Explainer & Safe Auto-Fixer
app.get('/api/admin/diagnostics', requireAdmin, (_req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const keyInfo = getGeminiKeyInfo();
  const checks = [
    {
      id: 'server_health',
      titleAr: 'صحة الخادم الخلفي',
      status: 'ok' as 'ok' | 'warn' | 'error',
      detailAr: `يعمل بشكل طبيعي (Node ${process.version})`,
    },
    {
      id: 'ai_key',
      titleAr: 'مفتاح الذكاء الاصطناعي (خادم آمن)',
      status: keyInfo.key ? ('ok' as const) : ('error' as const),
      detailAr: keyInfo.key
        ? `مفعّل بأمان عبر المتغير البيئي ${keyInfo.source} (المفتاح مخفي تمامًا عن المتصفح).`
        : 'المفتاح غير مضبوط بعد في الخادم. أضف GEMINI_API_KEY في Secrets أو Environment Variables ثم أعد النشر.',
    },
    {
      id: 'ai_switch',
      titleAr: 'حالة تشغيل الذكاء الاصطناعي',
      status: db.siteConfig.aiEnabled ? ('ok' as const) : ('warn' as const),
      detailAr: db.siteConfig.aiEnabled ? 'مفعّل لجميع المستخدمين حسب باقاتهم.' : 'معطّل مؤقتًا من إعدادات الأدمن.',
    },
    {
      id: 'db_integrity',
      titleAr: 'سلامة قاعدة البيانات المحلية',
      status: db.plans.length > 0 && db.users.some((u) => u.role === 'admin') ? ('ok' as const) : ('warn' as const),
      detailAr: `${db.users.length} مستخدم · ${db.plans.length} خطة · ${db.transactions.length} معاملة`,
    },
    {
      id: 'error_logs',
      titleAr: 'سجل الأخطاء المفتوحة',
      status: db.errorLogs.some((e) => !e.resolved) ? ('warn' as const) : ('ok' as const),
      detailAr: `${db.errorLogs.filter((e) => !e.resolved).length} خطأ غير محلول من أصل ${db.errorLogs.length}`,
    },
  ];
  res.json({
    checks,
    errorLogs: db.errorLogs,
    aiConfigured: Boolean(keyInfo.key),
    aiKeySource: keyInfo.source,
    siteConfig: db.siteConfig,
  });
});

app.post('/api/admin/ai-test', requireAdmin, async (_req: AuthedRequest, res: Response) => {
  const start = Date.now();
  const keyInfo = getGeminiKeyInfo();
  const { ai } = getClients();
  if (!ai) {
    res.json({
      ok: false,
      latencyMs: Date.now() - start,
      keySource: keyInfo.source,
      messageAr: 'مفتاح الذكاء الاصطناعي غير مضبوط على الخادم. أضف GEMINI_API_KEY أو gemini_api في إعدادات البيئة ثم أعد النشر.',
    });
    return;
  }
  try {
    const ix = await ai.interactions.create({
      model: 'gemini-helium',
      input: 'Reply with OK only.',
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    res.json({
      ok: true,
      latencyMs: Date.now() - start,
      keySource: keyInfo.source,
      model: 'gemini-helium',
      sampleReply: (ix.output_text || 'OK').trim().slice(0, 60),
      messageAr: 'اتصال الذكاء الاصطناعي يعمل بنجاح وبسرعة ممتازة ✅',
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    logServerError('ai', 'error', msg, '/api/admin/ai-test');
    res.json({
      ok: false,
      latencyMs: Date.now() - start,
      keySource: keyInfo.source,
      rawError: msg.slice(0, 300),
      messageAr: msg.includes('403') || msg.includes('API_KEY_INVALID')
        ? 'المفتاح المضاف غير صالح أو لا يملك الصلاحية المطلوبة.'
        : msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')
          ? 'تم تجاوز حصة الطلبات المؤقتة (Quota). حاول بعد قليل.'
          : 'فشل اختبار الاتصال بالذكاء الاصطناعي. راجع التفاصيل وسجل الأخطاء.',
    });
  }
});

const ALLOWLISTED_FIX_ACTIONS = [
  'enable_offline_fallback',
  'enable_ai',
  'reset_ai_defaults',
  'repair_plans',
  'repair_site_config',
  'ensure_admin_unlimited',
  'sanitize_orphan_users',
  'clear_resolved_errors',
] as const;
type SafeFixAction = (typeof ALLOWLISTED_FIX_ACTIONS)[number];

app.post('/api/admin/ai-analyze', requireAdmin, async (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const errorId = String(req.body?.errorId ?? '').trim();
  const customIssue = String(req.body?.issueText ?? '').trim().slice(0, 1000);
  const targetError = errorId ? db.errorLogs.find((e) => e.id === errorId) : undefined;
  const keyInfo = getGeminiKeyInfo();

  const snapshot = {
    aiConfigured: Boolean(keyInfo.key),
    aiKeySource: keyInfo.source,
    aiEnabled: db.siteConfig.aiEnabled,
    offlineFallback: db.siteConfig.aiOfflineFallback,
    plansCount: db.plans.length,
    usersCount: db.users.length,
    openErrors: db.errorLogs.filter((e) => !e.resolved).slice(0, 8).map((e) => ({
      id: e.id,
      source: e.source,
      message: e.message,
      route: e.route,
    })),
    focusError: targetError
      ? { message: targetError.message, route: targetError.route, source: targetError.source }
      : customIssue || null,
  };

  const { ai } = getClients();
  if (!ai) {
    res.json({
      source: 'local',
      rootCauseAr: 'مفتاح الذكاء الاصطناعي غير مضبوط على الخادم (Environment Variables).',
      explanationAr:
        'النظام فحص الموقع محليًا ووجد أن متغير البيئة GEMINI_API_KEY (أو gemini_api) غير مضاف حاليًا في الخادم، لذلك لا يمكن للذكاء الاصطناعي الاتصال بالخدمة الخارجية حتى تتم إضافته وإعادة النشر.',
      severity: 'high',
      recommendedActions: [
        'أضف المفتاح في Settings > Secrets (أو Environment Variables في Vercel) باسم GEMINI_API_KEY أو gemini_api.',
        'أعد نشر الموقع (Redeploy) بعد حفظ المفتاح.',
        'فعّل الوضع المحلي الاحتياطي حتى يعمل الموقع دون توقف.',
      ],
      autoFixActions: ['enable_offline_fallback', 'repair_site_config', 'repair_plans'],
    });
    return;
  }

  try {
    const ix = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'أنت مهندس تشخيص ذكي داخل لوحة تحكم موقع تعليمي عربي. حلل حالة الموقع والأخطاء واشرح السبب الجذري بالعربية الواضحة البسيطة. اختر autoFixActions فقط من هذه القائمة الحصرية: enable_offline_fallback, enable_ai, reset_ai_defaults, repair_plans, repair_site_config, ensure_admin_unlimited, sanitize_orphan_users, clear_resolved_errors. أعد JSON فقط.',
      input: `بيانات الفحص:\n${JSON.stringify(snapshot)}`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            rootCauseAr: { type: 'string' },
            explanationAr: { type: 'string' },
            severity: { type: 'string' },
            recommendedActions: { type: 'array', items: { type: 'string' } },
            autoFixActions: { type: 'array', items: { type: 'string' } },
          },
          required: ['rootCauseAr', 'explanationAr', 'severity', 'recommendedActions', 'autoFixActions'],
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    const parsed = JSON.parse(ix.output_text?.trim() || '{}');
    const safeActions = (Array.isArray(parsed.autoFixActions) ? parsed.autoFixActions : []).filter((a: unknown): a is SafeFixAction =>
      ALLOWLISTED_FIX_ACTIONS.includes(a as SafeFixAction)
    );
    if (targetError) {
      targetError.aiAnalysis = {
        rootCauseAr: String(parsed.rootCauseAr || ''),
        explanationAr: String(parsed.explanationAr || ''),
      };
      saveDb(db);
    }
    res.json({
      source: 'ai',
      rootCauseAr: String(parsed.rootCauseAr || 'لم يتم رصد سبب حرج.'),
      explanationAr: String(parsed.explanationAr || 'تم فحص النظام بالكامل.'),
      severity: String(parsed.severity || 'medium'),
      recommendedActions: Array.isArray(parsed.recommendedActions) ? parsed.recommendedActions.map(String) : [],
      autoFixActions: safeActions,
    });
  } catch (err) {
    handleApiError(res, err, '/api/admin/ai-analyze');
  }
});

app.post('/api/admin/ai-autofix', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const requested: string[] = Array.isArray(req.body?.actions) ? req.body.actions.map(String) : [];
  const errorId = String(req.body?.errorId ?? '').trim();
  const actionsToRun: SafeFixAction[] = requested.length
    ? requested.filter((a): a is SafeFixAction => ALLOWLISTED_FIX_ACTIONS.includes(a as SafeFixAction))
    : ['enable_offline_fallback', 'repair_plans', 'repair_site_config', 'ensure_admin_unlimited', 'sanitize_orphan_users', 'clear_resolved_errors'];

  const applied: string[] = [];

  for (const act of actionsToRun) {
    switch (act) {
      case 'enable_offline_fallback':
        db.siteConfig.aiOfflineFallback = true;
        applied.push('تفعيل الوضع المحلي الاحتياطي لمنع توقف الدروس والمراحل.');
        break;
      case 'enable_ai':
        db.siteConfig.aiEnabled = true;
        applied.push('إعادة تفعيل خدمات الذكاء الاصطناعي عالميًا.');
        break;
      case 'reset_ai_defaults':
        db.siteConfig.aiThinkingLevel = 'low';
        db.siteConfig.aiDefaultVoice = 'Puck';
        db.siteConfig.aiDefaultAccent = 'en-US';
        applied.push('إعادة ضبط إعدادات الذكاء الاصطناعي للقيم المستقرة.');
        break;
      case 'repair_plans':
        if (db.plans.length === 0) {
          db.plans = structuredClone(DEFAULT_PLANS);
          applied.push('استعادة الباقات والأسعار الافتراضية.');
        } else {
          for (const dp of DEFAULT_PLANS) {
            if (!db.plans.some((p) => p.id === dp.id)) db.plans.push(structuredClone(dp));
          }
          applied.push('فحص وإصلاح أي باقة ناقصة أو تالفة.');
        }
        break;
      case 'repair_site_config':
        db.siteConfig = { ...DEFAULT_SITE_CONFIG, ...db.siteConfig, updatedAt: new Date().toISOString() };
        if (!db.plans.some((p) => p.id === db.siteConfig.defaultPlanId)) {
          db.siteConfig.defaultPlanId = db.plans[0]?.id || 'free';
        }
        applied.push('إصلاح واستكمال حقول إعدادات الموقع.');
        break;
      case 'ensure_admin_unlimited':
        for (const u of db.users) {
          if (u.role === 'admin') {
            u.unlimited = true;
            u.status = 'active';
          }
        }
        applied.push('تأكيد صلاحيات الأدمن اللامحدودة وتفعيلها.');
        break;
      case 'sanitize_orphan_users': {
        const fallback = db.plans[0]?.id || 'free';
        let fixed = 0;
        for (const u of db.users) {
          if (!db.plans.some((p) => p.id === u.planId)) {
            u.planId = fallback;
            fixed += 1;
          }
        }
        applied.push(fixed > 0 ? `إصلاح ربط ${fixed} مستخدم بباقات صالحة.` : 'جميع المستخدمين مرتبطون بباقات سليمة.');
        break;
      }
      case 'clear_resolved_errors':
        if (errorId) {
          const target = db.errorLogs.find((e) => e.id === errorId);
          if (target) {
            target.resolved = true;
            target.aiAnalysis = {
              ...(target.aiAnalysis || { rootCauseAr: '', explanationAr: '' }),
              autoFixApplied: applied.join(' | ') || 'تم الإصلاح التلقائي.',
            };
          }
          applied.push('وسم الخطأ المحدد كـ "تم الإصلاح".');
        } else {
          for (const e of db.errorLogs) e.resolved = true;
          applied.push('تصفية جميع الأخطاء المعالجة ووسمها كمُصلَحة.');
        }
        break;
    }
  }

  db.siteConfig.updatedAt = new Date().toISOString();
  saveDb(db);
  res.json({
    ok: true,
    applied,
    siteConfig: db.siteConfig,
    errorLogs: db.errorLogs,
  });
});

// ============================================================
// 7B. Rate Limiting & 100-Feature Platform APIs (Rooms, Battles,
//     Chat, Competitions, Leagues, Notifications, Economy, Shop,
//     Coupons, Referrals, CMS, Tickets, Reports, Audit, Security)
// ============================================================

const rateBuckets = new Map<string, { count: number; resetAt: number }>();
app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  const ip = String(req.headers['x-forwarded-for'] || req.ip || 'local').split(',')[0].trim();
  const key = req.path.startsWith('/auth/') ? `auth:${ip}` : `gen:${ip}`;
  const limit = req.path.startsWith('/auth/') ? 30 : 240;
  const now = Date.now();
  const cur = rateBuckets.get(key);
  if (!cur || now > cur.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
    next();
    return;
  }
  cur.count += 1;
  if (cur.count > limit) {
    res.status(429).json({ error: 'RATE_LIMITED', message: 'طلبات كثيرة جدًا في وقت قصير. يرجى الانتظار لحظات.' });
    return;
  }
  next();
});

// Track user lastSeenAt softly
app.use('/api', (req: AuthedRequest, _res: Response, next: NextFunction) => {
  try {
    const { user } = getAuthenticatedUser(req);
    if (user) {
      const nowMs = Date.now();
      const prevMs = user.lastSeenAt ? new Date(user.lastSeenAt).getTime() : 0;
      if (nowMs - prevMs > 60_000) {
        user.lastSeenAt = new Date(nowMs).toISOString();
      }
    }
  } catch {
    // ignore
  }
  next();
});

// ---- Notifications (In-App + Scheduled + Admin Broadcast) ----
app.get('/api/notifications', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const u = req.user!;
  const now = Date.now();
  const visible = db.notifications
    .filter((n) => {
      if (n.deletedBy.includes(u.id)) return false;
      if (n.scheduledFor && new Date(n.scheduledFor).getTime() > now) return false;
      if (n.targetType === 'all') return true;
      if (n.targetType === 'user') return n.targetValue === u.id || n.targetValue === u.username;
      if (n.targetType === 'role') return n.targetValue === u.role;
      if (n.targetType === 'segment') {
        const seg = db.segments.find((s) => s.id === n.targetValue);
        if (!seg) return false;
        if (seg.filterRole !== 'all' && u.role !== seg.filterRole) return false;
        if (seg.filterPlan !== 'all' && u.planId !== seg.filterPlan) return false;
        if (seg.filterCountry && u.country !== seg.filterCountry) return false;
        if ((u.publicStats?.xp ?? 0) < seg.minXp) return false;
        return true;
      }
      return false;
    })
    .map((n) => ({
      id: n.id,
      titleAr: n.titleAr,
      bodyAr: n.bodyAr,
      category: n.category,
      link: n.link,
      sentAt: n.sentAt,
      read: n.readBy.includes(u.id),
    }))
    .slice(0, 60);
  res.json({ notifications: visible, unreadCount: visible.filter((n) => !n.read).length });
});

app.post('/api/notifications/:id/read', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const n = db.notifications.find((x) => x.id === req.params.id);
  if (n && !n.readBy.includes(req.user!.id)) {
    n.readBy.push(req.user!.id);
    saveDb(db);
  }
  res.json({ ok: true });
});

app.post('/api/notifications/read-all', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  for (const n of db.notifications) {
    if (!n.readBy.includes(req.user!.id)) n.readBy.push(req.user!.id);
  }
  saveDb(db);
  res.json({ ok: true });
});

app.delete('/api/notifications/:id', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const n = db.notifications.find((x) => x.id === req.params.id);
  if (n && !n.deletedBy.includes(req.user!.id)) {
    n.deletedBy.push(req.user!.id);
    saveDb(db);
  }
  res.json({ ok: true });
});

app.get('/api/admin/notifications', requireAdmin, (_req: AuthedRequest, res: Response) => {
  res.json({ notifications: loadDb().notifications.slice(0, 100) });
});

app.post('/api/admin/notifications', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const body = req.body ?? {};
  const titleAr = String(body.titleAr || '').trim().slice(0, 100);
  const bodyAr = String(body.bodyAr || '').trim().slice(0, 400);
  if (!titleAr || !bodyAr) {
    res.status(400).json({ error: 'INVALID', message: 'أدخل عنوان الإشعار ونص الرسالة.' });
    return;
  }
  const n: NotificationRecord = {
    id: `ntf_${crypto.randomBytes(6).toString('hex')}`,
    titleAr,
    bodyAr,
    category: ['admin', 'competition', 'streak', 'lesson', 'social', 'billing', 'reward', 'security'].includes(String(body.category))
      ? body.category
      : 'admin',
    link: body.link ? String(body.link).slice(0, 120) : undefined,
    targetType: ['all', 'user', 'segment', 'role'].includes(String(body.targetType)) ? body.targetType : 'all',
    targetValue: String(body.targetValue || 'all').trim().slice(0, 80),
    scheduledFor: body.scheduledFor ? String(body.scheduledFor) : undefined,
    sentAt: new Date().toISOString(),
    readBy: [],
    deletedBy: [],
    createdBy: req.user!.username,
  };
  db.notifications.unshift(n);
  saveDb(db);
  recordAudit(req.user, 'SEND_NOTIFICATION', n.id, `إرسال إشعار: ${n.titleAr}`, req);
  res.status(201).json({ notification: n });
});

app.post('/api/admin/notifications/ai-suggest', requireAdmin, async (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const goal = String(req.body?.goal || 'تحفيز المستخدمين لإكمال درس اليوم').slice(0, 200);
  const { ai } = getClients();
  if (!ai) {
    res.json({
      source: 'local',
      titleAr: 'حان وقت تحدي اليوم!',
      bodyAr: '3 دقائق فقط من الممارسة تحمي سلسلة حماسك وتمنحك +40 عملة ذهبية.',
      bestTimeAr: 'الساعة 8:00 مساءً (ذروة النشاط المسائي)',
      audienceAr: 'المستخدمون الذين لم يكملوا درس اليوم',
    });
    return;
  }
  try {
    const ix = await ai.interactions.create({
      model: 'gemini-helium',
      input: `اقترح إشعارًا قصيرًا جذابًا بالعربية لتطبيق تعليم إنجليزية. الهدف: ${goal}. عدد المستخدمين: ${db.users.length}. أجب بـ JSON فقط: {"titleAr":"","bodyAr":"","bestTimeAr":"","audienceAr":""}`,
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    const raw = (ix.output_text || '').replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(raw) as Record<string, string>;
    res.json({
      source: 'ai',
      titleAr: String(parsed.titleAr || 'حان وقت التعلّم!'),
      bodyAr: String(parsed.bodyAr || 'أكمل درسك اليومي الآن.'),
      bestTimeAr: String(parsed.bestTimeAr || 'الساعة 8:00 مساءً'),
      audienceAr: String(parsed.audienceAr || 'الجميع'),
    });
  } catch {
    res.json({
      source: 'local',
      titleAr: 'تحدي اليوم بانتظارك!',
      bodyAr: 'انضم للمسابقات والغرف الجماعية الآن واكسب جواهر ونقاط XP إضافية.',
      bestTimeAr: 'الساعة 7:30 - 9:30 مساءً',
      audienceAr: 'المتعلمون النشطون هذا الأسبوع',
    });
  }
});

// ---- Group Rooms, Study Rooms, Challenge Rooms & 1v1 Live Battles ----
app.get('/api/rooms', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const kind = String(req.query.kind || 'all');
  const rooms = db.rooms
    .filter((r) => kind === 'all' || r.kind === kind)
    .map((r) => ({
      ...r,
      membersCount: r.members.length,
    }));
  res.json({ rooms });
});

app.post('/api/rooms', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const body = req.body ?? {};
  const titleAr = String(body.titleAr || '').trim().slice(0, 70);
  if (!titleAr) {
    res.status(400).json({ error: 'INVALID', message: 'أدخل اسم الغرفة.' });
    return;
  }
  const kind = ['study', 'challenge', 'battle_1v1', 'group'].includes(String(body.kind)) ? body.kind : 'study';
  const safeU = sanitizeUser(req.user!);
  const room: RoomRecord = {
    id: `room_${crypto.randomBytes(5).toString('hex')}`,
    titleAr,
    descriptionAr: String(body.descriptionAr || '').trim().slice(0, 200),
    kind,
    mode: ['fastest', 'accuracy', 'xp_race', 'survival'].includes(String(body.mode)) ? body.mode : 'fastest',
    topic: String(body.topic || 'إنجليزية عامة').slice(0, 50),
    cefr: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(String(body.cefr)) ? body.cefr : 'B1',
    hostUserId: req.user!.id,
    hostName: safeU.displayName,
    status: 'active',
    maxMembers: kind === 'battle_1v1' ? 2 : Math.max(2, Math.min(100, Number(body.maxMembers) || 25)),
    isPrivate: Boolean(body.isPrivate),
    inviteCode: crypto.randomBytes(3).toString('hex').toUpperCase(),
    goalLessons: Number(body.goalLessons) || 30,
    completedLessons: 0,
    pomodoroEndsAt: null,
    pomodoroMinutes: Math.max(5, Math.min(90, Number(body.pomodoroMinutes) || 25)),
    currentQuestionIdx: 0,
    questions: kind === 'challenge' || kind === 'battle_1v1' ? structuredClone(DEFAULT_BATTLE_QUESTIONS) : [],
    members: [
      {
        userId: safeU.id,
        username: safeU.username,
        displayName: safeU.displayName,
        avatar: safeU.avatar,
        avatarFrame: safeU.avatarFrame,
        score: 0,
        correctCount: 0,
        lastAnswerMs: 0,
        joinedAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
  };
  db.rooms.unshift(room);
  if (db.rooms.length > 80) db.rooms = db.rooms.slice(0, 80);
  saveDb(db);
  res.status(201).json({ room });
});

app.post('/api/rooms/:id/join', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const room = db.rooms.find((r) => r.id === req.params.id);
  if (!room) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'الغرفة غير موجودة.' });
    return;
  }
  const safeU = sanitizeUser(req.user!);
  const exists = room.members.find((m) => m.userId === safeU.id);
  if (!exists) {
    if (room.members.length >= room.maxMembers) {
      res.status(400).json({ error: 'FULL', message: 'الغرفة ممتلئة حاليًا.' });
      return;
    }
    room.members.push({
      userId: safeU.id,
      username: safeU.username,
      displayName: safeU.displayName,
      avatar: safeU.avatar,
      avatarFrame: safeU.avatarFrame,
      score: 0,
      correctCount: 0,
      lastAnswerMs: 0,
      joinedAt: new Date().toISOString(),
    });
    saveDb(db);
  }
  res.json({ room });
});

app.post('/api/rooms/:id/leave', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const room = db.rooms.find((r) => r.id === req.params.id);
  if (!room) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'الغرفة غير موجودة.' });
    return;
  }
  room.members = room.members.filter((m) => m.userId !== req.user!.id);
  saveDb(db);
  res.json({ ok: true });
});

app.post('/api/rooms/:id/pomodoro', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const room = db.rooms.find((r) => r.id === req.params.id);
  if (!room) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'الغرفة غير موجودة.' });
    return;
  }
  const action = String(req.body?.action || 'start');
  if (action === 'lesson_done') {
    room.completedLessons = (room.completedLessons || 0) + 1;
  } else if (action === 'stop') {
    room.pomodoroEndsAt = null;
  } else {
    const mins = Math.max(5, Math.min(90, Number(req.body?.minutes) || 25));
    room.pomodoroMinutes = mins;
    room.pomodoroEndsAt = new Date(Date.now() + mins * 60_000).toISOString();
  }
  saveDb(db);
  res.json({ room });
});

app.post('/api/rooms/:id/answer', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const room = db.rooms.find((r) => r.id === req.params.id);
  const user = db.users.find((u) => u.id === req.user!.id);
  if (!room || !user) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'الغرفة غير موجودة.' });
    return;
  }
  const qIndex = Number(req.body?.questionIndex ?? 0);
  const answer = String(req.body?.answer ?? '');
  const responseMs = Math.max(200, Math.min(30_000, Number(req.body?.responseMs) || 3500));
  const question = room.questions[qIndex];
  if (!question) {
    res.status(400).json({ error: 'NO_QUESTION', message: 'السؤال غير موجود.' });
    return;
  }
  const correct = answer === question.correctAnswer;
  let member = room.members.find((m) => m.userId === user.id);
  if (!member) {
    const safeU = sanitizeUser(user);
    member = {
      userId: user.id,
      username: user.username,
      displayName: safeU.displayName,
      avatar: safeU.avatar,
      avatarFrame: safeU.avatarFrame,
      score: 0,
      correctCount: 0,
      lastAnswerMs: 0,
      joinedAt: new Date().toISOString(),
    };
    room.members.push(member);
  }
  const speedBonus = correct ? Math.max(5, Math.round((15_000 - Math.min(15_000, responseMs)) / 600)) : 0;
  const gained = correct ? 20 + speedBonus : 0;
  member.score += gained;
  if (correct) {
    member.correctCount += 1;
    user.coins = (user.coins ?? 150) + 5;
  }
  member.lastAnswerMs = responseMs;

  if (qIndex >= room.questions.length - 1) {
    const sorted = [...room.members].sort((a, b) => b.score - a.score);
    if (sorted[0]) {
      room.winnerUsername = sorted[0].username;
      if (sorted[0].userId === user.id) {
        user.elo = (user.elo ?? 1200) + Math.round(db.pointsConfig.eloKFactor * 0.6);
        user.coins = (user.coins ?? 150) + 25;
      }
    }
  }
  saveDb(db);
  res.json({ correct, correctAnswer: question.correctAnswer, gained, room, coins: user.coins, elo: user.elo });
});

app.post('/api/battles/matchmake', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const user = req.user!;
  const myElo = user.elo ?? 1200;
  // Find open waiting 1v1 room within reasonable ELO range
  let room = db.rooms.find(
    (r) => r.kind === 'battle_1v1' && r.status === 'active' && r.members.length < 2 && !r.members.some((m) => m.userId === user.id)
  );
  const safeU = sanitizeUser(user);
  if (room) {
    room.members.push({
      userId: user.id,
      username: user.username,
      displayName: safeU.displayName,
      avatar: safeU.avatar,
      avatarFrame: safeU.avatarFrame,
      score: 0,
      correctCount: 0,
      lastAnswerMs: 0,
      joinedAt: new Date().toISOString(),
    });
    saveDb(db);
    res.json({ matched: true, room });
    return;
  }
  room = {
    id: `btl_${crypto.randomBytes(5).toString('hex')}`,
    titleAr: `معركة 1v1 · تصنيف ${myElo} ELO`,
    descriptionAr: 'مباراة مباشرة سريعة من 5 أسئلة بتحديث ELO تلقائي!',
    kind: 'battle_1v1',
    mode: 'fastest',
    topic: 'تحدي مباشر',
    cefr: user.cefrGoal || 'B1',
    hostUserId: user.id,
    hostName: safeU.displayName,
    status: 'active',
    maxMembers: 2,
    isPrivate: false,
    inviteCode: crypto.randomBytes(3).toString('hex').toUpperCase(),
    currentQuestionIdx: 0,
    questions: structuredClone(DEFAULT_BATTLE_QUESTIONS),
    members: [
      {
        userId: user.id,
        username: user.username,
        displayName: safeU.displayName,
        avatar: safeU.avatar,
        avatarFrame: safeU.avatarFrame,
        score: 0,
        correctCount: 0,
        lastAnswerMs: 0,
        joinedAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
  };
  db.rooms.unshift(room);
  saveDb(db);
  res.json({ matched: false, room });
});

app.delete('/api/admin/rooms/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  db.rooms = db.rooms.filter((r) => r.id !== req.params.id);
  saveDb(db);
  recordAudit(req.user, 'DELETE_ROOM', req.params.id, 'حذف غرفة جماعية', req);
  res.json({ ok: true });
});

// ---- Global, Room & Private Chat (with Profanity Filter) ----
app.get('/api/chat', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const channel = String(req.query.channel || 'global').slice(0, 80);
  if (channel.startsWith('dm:')) {
    const ids = channel.slice(3).split('_');
    if (!ids.includes(req.user!.id) && req.user!.role !== 'admin') {
      res.status(403).json({ error: 'FORBIDDEN', message: 'محادثة خاصة.' });
      return;
    }
  }
  const messages = db.chatMessages.filter((m) => m.channel === channel).slice(-80);
  res.json({ messages });
});

app.post('/api/chat', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const channel = String(req.body?.channel || 'global').slice(0, 80);
  const rawText = String(req.body?.text || '').trim().slice(0, 400);
  if (!rawText) {
    res.status(400).json({ error: 'EMPTY', message: 'اكتب رسالة أولًا.' });
    return;
  }
  if (req.user!.banUntil && new Date(req.user!.banUntil).getTime() > Date.now()) {
    res.status(403).json({ error: 'BANNED', message: `حسابك محظور مؤقتًا: ${req.user!.banReason || ''}` });
    return;
  }
  const { clean, flagged } = filterProfanity(rawText, db.bannedWords);
  const safeU = sanitizeUser(req.user!);
  const msg: ChatMessageRecord = {
    id: `msg_${crypto.randomBytes(6).toString('hex')}`,
    channel,
    senderId: safeU.id,
    senderUsername: safeU.username,
    senderDisplayName: safeU.displayName,
    senderAvatar: safeU.avatar,
    senderTitle: safeU.title,
    senderRole: safeU.role,
    text: clean,
    flagged,
    createdAt: new Date().toISOString(),
  };
  db.chatMessages.push(msg);
  if (db.chatMessages.length > 600) db.chatMessages = db.chatMessages.slice(-600);
  if (flagged) {
    db.reports.unshift({
      id: `rpt_${crypto.randomBytes(5).toString('hex')}`,
      reporterId: 'system',
      reporterUsername: 'auto_mod',
      targetType: 'message',
      targetId: msg.id,
      reasonAr: 'رصد كلمات محظورة تلقائيًا في الدردشة',
      status: 'open',
      adminNote: '',
      createdAt: new Date().toISOString(),
    });
  }
  saveDb(db);
  res.status(201).json({ message: msg, flagged });
});

app.delete('/api/admin/chat/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  db.chatMessages = db.chatMessages.filter((m) => m.id !== req.params.id);
  saveDb(db);
  recordAudit(req.user, 'DELETE_CHAT', req.params.id, 'حذف رسالة من الدردشة', req);
  res.json({ ok: true });
});

// ---- Competitions, Global/Regional Leagues & Daily Challenge ----
app.get('/api/competitions', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  res.json({ competitions: db.competitions });
});

app.post('/api/competitions/:id/join', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const cmp = db.competitions.find((c) => c.id === req.params.id);
  if (!cmp || cmp.status !== 'active') {
    res.status(404).json({ error: 'NOT_FOUND', message: 'المسابقة غير متاحة حاليًا.' });
    return;
  }
  const safeU = sanitizeUser(req.user!);
  if (!cmp.participants.some((p) => p.userId === safeU.id)) {
    if (cmp.participants.length >= cmp.maxParticipants) {
      res.status(400).json({ error: 'FULL', message: 'اكتمل عدد المشاركين في المسابقة.' });
      return;
    }
    cmp.participants.push({
      userId: safeU.id,
      username: safeU.username,
      displayName: safeU.displayName,
      avatar: safeU.avatar,
      avatarFrame: safeU.avatarFrame,
      country: safeU.country,
      score: 0,
      accuracy: 100,
      speedMs: 0,
      joinedAt: new Date().toISOString(),
    });
    saveDb(db);
  }
  res.json({ competition: cmp });
});

app.post('/api/competitions/:id/score', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const cmp = db.competitions.find((c) => c.id === req.params.id);
  const user = db.users.find((u) => u.id === req.user!.id);
  if (!cmp || !user || cmp.status !== 'active') {
    res.status(404).json({ error: 'NOT_FOUND', message: 'المسابقة غير نشطة.' });
    return;
  }
  const delta = Math.max(0, Math.min(500, Number(req.body?.scoreDelta) || 25));
  const accuracy = Math.max(0, Math.min(100, Number(req.body?.accuracy) || 90));
  const speedMs = Math.max(100, Math.min(60_000, Number(req.body?.speedMs) || 4000));
  const safeU = sanitizeUser(user);
  let p = cmp.participants.find((x) => x.userId === user.id);
  if (!p) {
    p = {
      userId: user.id,
      username: user.username,
      displayName: safeU.displayName,
      avatar: safeU.avatar,
      avatarFrame: safeU.avatarFrame,
      country: safeU.country,
      score: 0,
      accuracy,
      speedMs,
      joinedAt: new Date().toISOString(),
    };
    cmp.participants.push(p);
  }
  p.score += delta;
  p.accuracy = accuracy;
  p.speedMs = speedMs;
  cmp.participants.sort((a, b) => b.score - a.score);
  saveDb(db);
  res.json({ competition: cmp });
});

app.get('/api/leaderboard', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const region = String(req.query.region || 'global').trim();
  const list = db.users
    .filter((u) => u.status === 'active')
    .filter((u) => region === 'global' || (u.country || '') === region)
    .map((u) => sanitizeUser(u))
    .map((u) => ({
      shareHandle: u.shareHandle,
      displayName: u.displayName,
      avatar: u.avatar,
      avatarFrame: u.avatarFrame,
      country: u.country,
      title: u.title,
      xp: u.publicStats?.xp ?? 0,
      streak: u.publicStats?.streak ?? 0,
      elo: u.elo,
      league: u.league,
    }))
    .sort((a, b) => b.xp - a.xp || b.elo - a.elo)
    .slice(0, 50);
  res.json({ leaderboard: list });
});

app.get('/api/daily-challenge', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const today = new Date().toISOString().slice(0, 10);
  const claimed = db.dailyClaims[req.user!.id] === today;
  res.json({
    date: today,
    titleAr: 'تحدي اليوم: أجب على سؤال سريع أو أكمل درسًا',
    rewardCoins: db.pointsConfig.dailyChallengeCoins,
    rewardGems: db.pointsConfig.dailyChallengeGems,
    claimed,
  });
});

app.post('/api/daily-challenge/claim', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const today = new Date().toISOString().slice(0, 10);
  const user = db.users.find((u) => u.id === req.user!.id);
  if (!user) return;
  if (db.dailyClaims[user.id] === today) {
    res.status(400).json({ error: 'ALREADY_CLAIMED', message: 'لقد حصلت على مكافأة تحدي اليوم بالفعل!' });
    return;
  }
  db.dailyClaims[user.id] = today;
  user.coins = (user.coins ?? 150) + db.pointsConfig.dailyChallengeCoins;
  user.gems = (user.gems ?? 25) + db.pointsConfig.dailyChallengeGems;
  saveDb(db);
  res.json({ ok: true, coins: user.coins, gems: user.gems });
});

app.post('/api/admin/competitions', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const b = req.body ?? {};
  const cmp: CompetitionRecord = {
    id: `cmp_${crypto.randomBytes(5).toString('hex')}`,
    titleAr: String(b.titleAr || 'مسابقة جديدة').trim().slice(0, 80),
    descriptionAr: String(b.descriptionAr || '').trim().slice(0, 260),
    scope: ['individual', 'team', 'group'].includes(String(b.scope)) ? b.scope : 'individual',
    region: String(b.region || 'global').slice(0, 40),
    kind: ['speed', 'accuracy', 'xp', 'speaking', 'writing', 'translation'].includes(String(b.kind)) ? b.kind : 'xp',
    seasonalTag: b.seasonalTag ? String(b.seasonalTag).slice(0, 30) : undefined,
    status: 'active',
    startAt: b.startAt || new Date().toISOString(),
    endAt: b.endAt || new Date(Date.now() + 7 * 86400_000).toISOString(),
    maxParticipants: Math.max(2, Math.min(5000, Number(b.maxParticipants) || 200)),
    minLevel: String(b.minLevel || 'A1'),
    rewardCoins: Math.max(0, Number(b.rewardCoins) || 150),
    rewardGems: Math.max(0, Number(b.rewardGems) || 20),
    rewardTitleAr: String(b.rewardTitleAr || 'فائز المسابقة').slice(0, 40),
    rewardBadgeId: String(b.rewardBadgeId || 'cmp_winner').slice(0, 40),
    autoTournament: Boolean(b.autoTournament),
    rewardsDistributed: false,
    participants: [],
    createdAt: new Date().toISOString(),
  };
  db.competitions.unshift(cmp);
  db.notifications.unshift({
    id: `ntf_${crypto.randomBytes(5).toString('hex')}`,
    titleAr: `مسابقة جديدة: ${cmp.titleAr}`,
    bodyAr: `شارك الآن واربح ${cmp.rewardCoins} عملة و${cmp.rewardGems} جوهرة!`,
    category: 'competition',
    link: '/competitions',
    targetType: 'all',
    targetValue: 'all',
    sentAt: new Date().toISOString(),
    readBy: [],
    deletedBy: [],
    createdBy: req.user!.username,
  });
  saveDb(db);
  recordAudit(req.user, 'CREATE_COMPETITION', cmp.id, `إنشاء مسابقة: ${cmp.titleAr}`, req);
  res.status(201).json({ competition: cmp });
});

app.patch('/api/admin/competitions/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const cmp = db.competitions.find((c) => c.id === req.params.id);
  if (!cmp) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'المسابقة غير موجودة.' });
    return;
  }
  const b = req.body ?? {};
  if (b.status && ['upcoming', 'active', 'ended', 'cancelled'].includes(String(b.status))) cmp.status = b.status;
  if (b.titleAr) cmp.titleAr = String(b.titleAr).slice(0, 80);
  if (b.rewardCoins !== undefined) cmp.rewardCoins = Math.max(0, Number(b.rewardCoins) || 0);
  if (b.rewardGems !== undefined) cmp.rewardGems = Math.max(0, Number(b.rewardGems) || 0);
  saveDb(db);
  recordAudit(req.user, 'UPDATE_COMPETITION', cmp.id, `تحديث مسابقة: ${cmp.titleAr}`, req);
  res.json({ competition: cmp });
});

app.delete('/api/admin/competitions/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  db.competitions = db.competitions.filter((c) => c.id !== req.params.id);
  saveDb(db);
  recordAudit(req.user, 'DELETE_COMPETITION', req.params.id, 'حذف مسابقة', req);
  res.json({ ok: true });
});

app.post('/api/admin/competitions/:id/distribute', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const cmp = db.competitions.find((c) => c.id === req.params.id);
  if (!cmp) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'المسابقة غير موجودة.' });
    return;
  }
  if (cmp.rewardsDistributed) {
    res.status(400).json({ error: 'DONE', message: 'تم توزيع الجوائز مسبقًا.' });
    return;
  }
  const sorted = [...cmp.participants].sort((a, b) => b.score - a.score).slice(0, 3);
  const multipliers = [1, 0.6, 0.35];
  sorted.forEach((p, idx) => {
    const u = db.users.find((x) => x.id === p.userId);
    if (!u) return;
    const coins = Math.round(cmp.rewardCoins * (multipliers[idx] || 0.25));
    const gems = Math.round(cmp.rewardGems * (multipliers[idx] || 0.25));
    u.coins = (u.coins ?? 150) + coins;
    u.gems = (u.gems ?? 25) + gems;
    if (idx === 0 && cmp.rewardTitleAr) u.title = cmp.rewardTitleAr;
    u.badges = Array.from(new Set([...(u.badges || []), cmp.rewardBadgeId || 'cmp_winner']));
    db.notifications.unshift({
      id: `ntf_${crypto.randomBytes(5).toString('hex')}`,
      titleAr: `مبروك! فزت بالمركز #${idx + 1}`,
      bodyAr: `في مسابقة "${cmp.titleAr}" وحصلت على ${coins} عملة و${gems} جوهرة!`,
      category: 'reward',
      link: '/competitions',
      targetType: 'user',
      targetValue: u.id,
      sentAt: new Date().toISOString(),
      readBy: [],
      deletedBy: [],
      createdBy: 'system',
    });
  });
  cmp.rewardsDistributed = true;
  cmp.status = 'ended';
  saveDb(db);
  recordAudit(req.user, 'DISTRIBUTE_REWARDS', cmp.id, `توزيع جوائز على ${sorted.length} فائزين`, req);
  res.json({ ok: true, winnersCount: sorted.length, competition: cmp });
});

app.post('/api/admin/competitions/ai-generate', requireAdmin, async (_req: AuthedRequest, res: Response) => {
  const { ai } = getClients();
  if (!ai) {
    res.json({
      source: 'local',
      titleAr: 'بطولة المحادثة والسرعة الشهرية',
      descriptionAr: 'تحدي ذكي يجمع بين سرعة الإجابة ودقة الترجمة لمدة 7 أيام.',
      kind: 'accuracy',
      rewardCoins: 250,
      rewardGems: 35,
      rewardTitleAr: 'سيد التحدي الذكي',
    });
    return;
  }
  try {
    const ix = await ai.interactions.create({
      model: 'gemini-helium',
      input: 'ابتكر فكرة مسابقة إنجليزية شيقة للناطقين بالعربية. أجب بـ JSON فقط: {"titleAr":"","descriptionAr":"","kind":"xp","rewardCoins":220,"rewardGems":30,"rewardTitleAr":""}',
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    const parsed = JSON.parse((ix.output_text || '').replace(/```json|```/g, '').trim()) as Record<string, unknown>;
    res.json({ source: 'ai', ...parsed });
  } catch {
    res.json({
      source: 'local',
      titleAr: 'تحدي القواعد السريعة',
      descriptionAr: 'مسابقة أسبوعية لرفع الدقة اللغوية وكسب شارة حصرية.',
      kind: 'accuracy',
      rewardCoins: 200,
      rewardGems: 25,
      rewardTitleAr: 'نجم القواعد',
    });
  }
});

// ---- Economy, Shop, Mystery Boxes, Coupons & Referrals ----
app.get('/api/economy', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const u = sanitizeUser(req.user!);
  res.json({
    coins: u.coins,
    gems: u.gems,
    elo: u.elo,
    league: u.league,
    title: u.title,
    badges: u.badges,
    inventory: u.inventory,
    referralCode: u.referralCode,
    referralsCount: db.referrals.filter((r) => r.inviterId === u.id).length,
    shopItems: db.shopItems.filter((i) => i.active),
    pointsConfig: db.pointsConfig,
  });
});

app.post('/api/shop/buy', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const user = db.users.find((u) => u.id === req.user!.id);
  const item = db.shopItems.find((i) => i.id === String(req.body?.itemId) && i.active);
  if (!user || !item) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'العنصر غير موجود.' });
    return;
  }
  const coins = user.coins ?? 150;
  const gems = user.gems ?? 25;
  if (coins < item.costCoins || gems < item.costGems) {
    res.status(400).json({ error: 'INSUFFICIENT_FUNDS', message: 'رصيدك من العملات أو الجواهر لا يكفي حاليًا.' });
    return;
  }
  if (item.stock === 0) {
    res.status(400).json({ error: 'OUT_OF_STOCK', message: 'نفدت الكمية.' });
    return;
  }
  user.coins = coins - item.costCoins;
  user.gems = gems - item.costGems;
  if (item.stock > 0) item.stock -= 1;
  user.inventory = Array.from(new Set([...(user.inventory || []), item.id]));
  if (item.category === 'frame') user.avatarFrame = item.payloadValue;
  if (item.category === 'title') user.title = item.payloadValue;
  saveDb(db);
  res.json({ ok: true, user: sanitizeUser(user), item });
});

app.post('/api/shop/mystery-box', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const user = db.users.find((u) => u.id === req.user!.id);
  if (!user) return;
  const cost = 100;
  if ((user.coins ?? 150) < cost) {
    res.status(400).json({ error: 'INSUFFICIENT', message: 'تحتاج إلى 100 عملة لفتح الصندوق الغامض.' });
    return;
  }
  user.coins = (user.coins ?? 150) - cost;
  const roll = Math.random();
  let rewardLabel = '';
  if (roll < 0.4) {
    const bonus = 120 + Math.floor(Math.random() * 140);
    user.coins += bonus;
    rewardLabel = `+${bonus} عملة ذهبية!`;
  } else if (roll < 0.75) {
    const g = 15 + Math.floor(Math.random() * 25);
    user.gems = (user.gems ?? 25) + g;
    rewardLabel = `+${g} جوهرة نادرة!`;
  } else {
    user.title = 'صائد الكنوز';
    user.badges = Array.from(new Set([...(user.badges || []), 'treasure_hunter']));
    rewardLabel = 'لقب نادر: صائد الكنوز + شارة!';
  }
  saveDb(db);
  res.json({ ok: true, rewardLabel, user: sanitizeUser(user) });
});

app.post('/api/coupons/validate', requireAuth, (req: Request, res: Response) => {
  const db = loadDb();
  const code = String(req.body?.code || '').trim().toUpperCase();
  const cpn = db.coupons.find((c) => c.code.toUpperCase() === code && c.active);
  if (!cpn || cpn.usedCount >= cpn.maxUses || new Date(cpn.expiresAt).getTime() < Date.now()) {
    res.status(404).json({ error: 'INVALID_COUPON', message: 'كود الخصم غير صالح أو منتهي الصلاحية.' });
    return;
  }
  res.json({ coupon: cpn });
});

app.post('/api/referrals/apply', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const me = db.users.find((u) => u.id === req.user!.id);
  const code = String(req.body?.code || '').trim().toUpperCase();
  if (!me || me.referredBy) {
    res.status(400).json({ error: 'ALREADY_REFERRED', message: 'تم استخدام كود دعوة مسبقًا في هذا الحساب.' });
    return;
  }
  const inviter = db.users.find((u) => sanitizeUser(u).referralCode.toUpperCase() === code && u.id !== me.id);
  if (!inviter) {
    res.status(404).json({ error: 'INVALID_CODE', message: 'كود الدعوة غير صحيح.' });
    return;
  }
  me.referredBy = inviter.id;
  me.coins = (me.coins ?? 150) + db.pointsConfig.referralRewardCoins;
  me.gems = (me.gems ?? 25) + db.pointsConfig.referralRewardGems;
  inviter.coins = (inviter.coins ?? 150) + db.pointsConfig.referralRewardCoins;
  inviter.gems = (inviter.gems ?? 25) + db.pointsConfig.referralRewardGems;
  db.referrals.unshift({
    inviterId: inviter.id,
    inviteeUsername: me.username,
    createdAt: new Date().toISOString(),
    rewardCoins: db.pointsConfig.referralRewardCoins,
  });
  saveDb(db);
  res.json({ ok: true, user: sanitizeUser(me), bonusCoins: db.pointsConfig.referralRewardCoins });
});

// Admin Economy, Shop, Coupons & Points Rules
app.get('/api/admin/shop', requireAdmin, (_req: AuthedRequest, res: Response) => res.json({ shopItems: loadDb().shopItems }));
app.post('/api/admin/shop', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const b = req.body ?? {};
  const item: ShopItemRecord = {
    id: `shop_${crypto.randomBytes(4).toString('hex')}`,
    nameAr: String(b.nameAr || 'عنصر متجر').slice(0, 60),
    descriptionAr: String(b.descriptionAr || '').slice(0, 180),
    category: ['frame', 'cover', 'title', 'booster', 'mystery', 'voucher'].includes(String(b.category)) ? b.category : 'title',
    costCoins: Math.max(0, Number(b.costCoins) || 100),
    costGems: Math.max(0, Number(b.costGems) || 0),
    payloadValue: String(b.payloadValue || 'special').slice(0, 40),
    active: b.active !== false,
    stock: Number(b.stock ?? -1),
  };
  db.shopItems.unshift(item);
  saveDb(db);
  res.status(201).json({ item });
});
app.delete('/api/admin/shop/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  db.shopItems = db.shopItems.filter((i) => i.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

app.get('/api/admin/coupons', requireAdmin, (_req: AuthedRequest, res: Response) => res.json({ coupons: loadDb().coupons }));
app.post('/api/admin/coupons', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const b = req.body ?? {};
  const code = String(b.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
  if (!code) {
    res.status(400).json({ error: 'INVALID', message: 'أدخل كود خصم صالحًا.' });
    return;
  }
  const cpn: CouponRecord = {
    id: `cpn_${crypto.randomBytes(4).toString('hex')}`,
    code,
    discountType: b.discountType === 'fixed' ? 'fixed' : 'percent',
    amount: Math.max(1, Number(b.amount) || 15),
    maxUses: Math.max(1, Number(b.maxUses) || 100),
    usedCount: 0,
    expiresAt: b.expiresAt || new Date(Date.now() + 30 * 86400_000).toISOString(),
    active: true,
    descriptionAr: String(b.descriptionAr || '').slice(0, 120),
  };
  db.coupons.unshift(cpn);
  saveDb(db);
  recordAudit(req.user, 'CREATE_COUPON', cpn.code, `إنشاء كوبون ${cpn.code}`, req);
  res.status(201).json({ coupon: cpn });
});
app.delete('/api/admin/coupons/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  db.coupons = db.coupons.filter((c) => c.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

app.get('/api/admin/points-config', requireAdmin, (_req: AuthedRequest, res: Response) => res.json({ pointsConfig: loadDb().pointsConfig }));
app.patch('/api/admin/points-config', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const b = req.body ?? {};
  db.pointsConfig = {
    lessonXp: Math.max(1, Number(b.lessonXp ?? db.pointsConfig.lessonXp)),
    lessonCoins: Math.max(0, Number(b.lessonCoins ?? db.pointsConfig.lessonCoins)),
    competitionWinCoins: Math.max(0, Number(b.competitionWinCoins ?? db.pointsConfig.competitionWinCoins)),
    competitionWinGems: Math.max(0, Number(b.competitionWinGems ?? db.pointsConfig.competitionWinGems)),
    referralRewardCoins: Math.max(0, Number(b.referralRewardCoins ?? db.pointsConfig.referralRewardCoins)),
    referralRewardGems: Math.max(0, Number(b.referralRewardGems ?? db.pointsConfig.referralRewardGems)),
    dailyChallengeCoins: Math.max(0, Number(b.dailyChallengeCoins ?? db.pointsConfig.dailyChallengeCoins)),
    dailyChallengeGems: Math.max(0, Number(b.dailyChallengeGems ?? db.pointsConfig.dailyChallengeGems)),
    dailyCoinCap: Math.max(50, Number(b.dailyCoinCap ?? db.pointsConfig.dailyCoinCap)),
    eloKFactor: Math.max(8, Math.min(64, Number(b.eloKFactor ?? db.pointsConfig.eloKFactor))),
    trialDays: Math.max(0, Math.min(60, Number(b.trialDays ?? db.pointsConfig.trialDays))),
    autoTournamentEnabled: Boolean(b.autoTournamentEnabled ?? db.pointsConfig.autoTournamentEnabled),
  };
  saveDb(db);
  recordAudit(req.user, 'UPDATE_POINTS_ENGINE', 'pointsConfig', 'تحديث قواعد النقاط والاقتصاد الداخلي', req);
  res.json({ pointsConfig: db.pointsConfig });
});

// ---- Support Tickets & Moderation Reports ----
app.get('/api/tickets', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  res.json({ tickets: db.tickets.filter((t) => t.userId === req.user!.id) });
});

app.post('/api/tickets', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const subjectAr = String(req.body?.subjectAr || '').trim().slice(0, 100);
  const messageAr = String(req.body?.messageAr || '').trim().slice(0, 600);
  if (!subjectAr || !messageAr) {
    res.status(400).json({ error: 'INVALID', message: 'أدخل عنوان التذكرة ووصف المشكلة.' });
    return;
  }
  const ticket: SupportTicketRecord = {
    id: `tkt_${crypto.randomBytes(5).toString('hex')}`,
    userId: req.user!.id,
    username: req.user!.username,
    subjectAr,
    messageAr,
    priority: ['low', 'normal', 'high', 'urgent'].includes(String(req.body?.priority)) ? req.body.priority : 'normal',
    status: 'open',
    replies: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.tickets.unshift(ticket);
  saveDb(db);
  res.status(201).json({ ticket });
});

app.post('/api/tickets/:id/reply', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const t = db.tickets.find((x) => x.id === req.params.id);
  if (!t) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'التذكرة غير موجودة.' });
    return;
  }
  const isAdmin = req.user!.role === 'admin';
  if (t.userId !== req.user!.id && !isAdmin) {
    res.status(403).json({ error: 'FORBIDDEN', message: 'غير مصرح.' });
    return;
  }
  const text = String(req.body?.text || '').trim().slice(0, 600);
  if (!text) return;
  t.replies.push({
    id: `rep_${crypto.randomBytes(4).toString('hex')}`,
    senderName: req.user!.displayName || req.user!.username,
    isAdmin,
    text,
    createdAt: new Date().toISOString(),
  });
  if (isAdmin && t.status === 'open') t.status = 'in_progress';
  t.updatedAt = new Date().toISOString();
  saveDb(db);
  res.json({ ticket: t });
});

app.post('/api/reports', requireAuth, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const rpt: ModerationReportRecord = {
    id: `rpt_${crypto.randomBytes(5).toString('hex')}`,
    reporterId: req.user!.id,
    reporterUsername: req.user!.username,
    targetType: ['user', 'message', 'room', 'content', 'bug'].includes(String(req.body?.targetType)) ? req.body.targetType : 'message',
    targetId: String(req.body?.targetId || '').slice(0, 80),
    reasonAr: String(req.body?.reasonAr || 'محتوى غير مناسب').slice(0, 300),
    status: 'open',
    adminNote: '',
    createdAt: new Date().toISOString(),
  };
  db.reports.unshift(rpt);
  saveDb(db);
  res.status(201).json({ report: rpt });
});

app.get('/api/admin/tickets', requireAdmin, (_req: AuthedRequest, res: Response) => res.json({ tickets: loadDb().tickets }));
app.patch('/api/admin/tickets/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const t = db.tickets.find((x) => x.id === req.params.id);
  if (!t) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'غير موجود.' });
    return;
  }
  if (['open', 'in_progress', 'resolved', 'closed'].includes(String(req.body?.status))) t.status = req.body.status;
  t.updatedAt = new Date().toISOString();
  saveDb(db);
  recordAudit(req.user, 'UPDATE_TICKET', t.id, `تحديث تذكرة دعم إلى ${t.status}`, req);
  res.json({ ticket: t });
});

app.get('/api/admin/reports', requireAdmin, (_req: AuthedRequest, res: Response) => res.json({ reports: loadDb().reports }));
app.patch('/api/admin/reports/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const r = db.reports.find((x) => x.id === req.params.id);
  if (!r) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'غير موجود.' });
    return;
  }
  if (['open', 'reviewing', 'resolved', 'dismissed'].includes(String(req.body?.status))) r.status = req.body.status;
  if (req.body?.adminNote !== undefined) r.adminNote = String(req.body.adminNote).slice(0, 200);
  saveDb(db);
  res.json({ report: r });
});

app.get('/api/admin/moderation', requireAdmin, (_req: AuthedRequest, res: Response) => {
  const db = loadDb();
  res.json({
    bannedWords: db.bannedWords,
    flaggedMessages: db.chatMessages.filter((m) => m.flagged).slice(-50),
  });
});

app.patch('/api/admin/moderation', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  if (Array.isArray(req.body?.bannedWords)) {
    db.bannedWords = req.body.bannedWords.map((w: unknown) => String(w).trim()).filter(Boolean).slice(0, 200);
  }
  saveDb(db);
  recordAudit(req.user, 'UPDATE_MODERATION', 'bannedWords', 'تحديث قائمة الكلمات المحظورة', req);
  res.json({ bannedWords: db.bannedWords });
});

// ---- CMS Lessons ----
app.get('/api/cms/lessons', requireAuth, (_req: AuthedRequest, res: Response) => {
  res.json({ lessons: loadDb().cmsLessons.filter((l) => l.published) });
});
app.get('/api/admin/cms/lessons', requireAdmin, (_req: AuthedRequest, res: Response) => {
  res.json({ lessons: loadDb().cmsLessons });
});
app.post('/api/admin/cms/lessons', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const b = req.body ?? {};
  const lesson: CmsLessonRecord = {
    id: `cms_${crypto.randomBytes(5).toString('hex')}`,
    titleAr: String(b.titleAr || 'درس جديد').slice(0, 90),
    unitAr: String(b.unitAr || 'الوحدة الأساسية').slice(0, 60),
    cefr: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(String(b.cefr)) ? b.cefr : 'A1',
    descriptionAr: String(b.descriptionAr || '').slice(0, 260),
    exercises: Array.isArray(b.exercises) ? b.exercises.slice(0, 30) : [],
    published: Boolean(b.published),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.cmsLessons.unshift(lesson);
  saveDb(db);
  recordAudit(req.user, 'CREATE_CMS_LESSON', lesson.id, `إنشاء درس CMS: ${lesson.titleAr}`, req);
  res.status(201).json({ lesson });
});
app.delete('/api/admin/cms/lessons/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  db.cmsLessons = db.cmsLessons.filter((l) => l.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// ---- Advanced Admin: Real-Time, Audit Logs, Fraud, Segments, A/B, Drip, Rewards, Warn/Ban, Import, Backup ----
app.get('/api/admin/realtime', requireAdmin, (_req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  const onlineNow = db.users.filter((u) => now - new Date(u.lastSeenAt || u.lastLoginAt).getTime() < 15 * 60_000).length;
  const newToday = db.users.filter((u) => u.createdAt.startsWith(today)).length;
  const revenueToday = db.transactions
    .filter((t) => t.status === 'approved' && t.createdAt.startsWith(today))
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const totalXp = db.users.reduce((s, u) => s + (u.publicStats?.xp ?? 0), 0);
  const totalLessons = db.users.reduce((s, u) => s + (u.publicStats?.lessons ?? 0), 0);
  res.json({
    onlineNow: Math.max(1, onlineNow),
    newToday,
    revenueToday,
    totalXp,
    totalLessons,
    activeCompetitions: db.competitions.filter((c) => c.status === 'active').length,
    activeRooms: db.rooms.filter((r) => r.status === 'active').length,
    openTickets: db.tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length,
    openReports: db.reports.filter((r) => r.status === 'open').length,
    chatMessagesCount: db.chatMessages.length,
    referralsCount: db.referrals.length,
    currency: db.siteConfig.defaultCurrency,
  });
});

app.get('/api/admin/audit-logs', requireAdmin, (_req: AuthedRequest, res: Response) => {
  res.json({ auditLogs: loadDb().auditLogs.slice(0, 120) });
});

app.get('/api/admin/fraud-alerts', requireAdmin, (_req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const alerts: { id: string; severity: 'warn' | 'high'; user: string; reasonAr: string }[] = [];
  for (const u of db.users) {
    if ((u.publicStats?.xp ?? 0) > 50_000 && (u.publicStats?.lessons ?? 0) < 3) {
      alerts.push({ id: `frd_xp_${u.id}`, severity: 'high', user: u.username, reasonAr: 'ارتفاع غير طبيعي في XP مقارنة بعدد الدروس المكتملة' });
    }
    if ((u.warnings?.length ?? 0) >= 2) {
      alerts.push({ id: `frd_warn_${u.id}`, severity: 'warn', user: u.username, reasonAr: `تجاوز عدد التحذيرات (${u.warnings!.length} تحذيرات)` });
    }
  }
  res.json({ alerts });
});

app.get('/api/admin/segments', requireAdmin, (_req: AuthedRequest, res: Response) => res.json({ segments: loadDb().segments }));
app.post('/api/admin/segments', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const b = req.body ?? {};
  const seg: UserSegmentRecord = {
    id: `seg_${crypto.randomBytes(4).toString('hex')}`,
    nameAr: String(b.nameAr || 'شريحة مخصصة').slice(0, 60),
    filterRole: ['all', 'admin', 'accountant', 'user'].includes(String(b.filterRole)) ? b.filterRole : 'all',
    filterPlan: String(b.filterPlan || 'all'),
    filterCountry: String(b.filterCountry || ''),
    minXp: Math.max(0, Number(b.minXp) || 0),
    inactiveDays: Math.max(0, Number(b.inactiveDays) || 0),
    createdAt: new Date().toISOString(),
  };
  db.segments.unshift(seg);
  saveDb(db);
  res.status(201).json({ segment: seg });
});
app.delete('/api/admin/segments/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  db.segments = db.segments.filter((s) => s.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

app.get('/api/admin/ab-tests', requireAdmin, (_req: AuthedRequest, res: Response) => res.json({ abTests: loadDb().abTests }));
app.post('/api/admin/ab-tests', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const b = req.body ?? {};
  const test: AbTestRecord = {
    id: `ab_${crypto.randomBytes(4).toString('hex')}`,
    nameAr: String(b.nameAr || 'اختبار جديد').slice(0, 70),
    area: ['pricing', 'notification', 'onboarding', 'feature'].includes(String(b.area)) ? b.area : 'feature',
    variantA: String(b.variantA || 'النسخة A').slice(0, 80),
    variantB: String(b.variantB || 'النسخة B').slice(0, 80),
    conversionsA: 0,
    conversionsB: 0,
    active: true,
    createdAt: new Date().toISOString(),
  };
  db.abTests.unshift(test);
  saveDb(db);
  res.status(201).json({ abTest: test });
});

app.get('/api/admin/drip-campaigns', requireAdmin, (_req: AuthedRequest, res: Response) => res.json({ dripCampaigns: loadDb().dripCampaigns }));
app.patch('/api/admin/drip-campaigns/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const d = db.dripCampaigns.find((x) => x.id === req.params.id);
  if (!d) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'غير موجود.' });
    return;
  }
  if (req.body?.active !== undefined) d.active = Boolean(req.body.active);
  saveDb(db);
  res.json({ dripCampaign: d });
});

app.post('/api/admin/users/:id/reward', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const target = db.users.find((u) => u.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'المستخدم غير موجود.' });
    return;
  }
  const addCoins = Math.round(Number(req.body?.coins) || 0);
  const addGems = Math.round(Number(req.body?.gems) || 0);
  const title = req.body?.title ? String(req.body.title).trim().slice(0, 40) : '';
  target.coins = Math.max(0, (target.coins ?? 150) + addCoins);
  target.gems = Math.max(0, (target.gems ?? 25) + addGems);
  if (title) target.title = title;
  db.notifications.unshift({
    id: `ntf_${crypto.randomBytes(5).toString('hex')}`,
    titleAr: 'مكافأة خاصة من الإدارة!',
    bodyAr: `تم منحك ${addCoins} عملة و${addGems} جوهرة${title ? ` ولقب "${title}"` : ''}.`,
    category: 'reward',
    targetType: 'user',
    targetValue: target.id,
    sentAt: new Date().toISOString(),
    readBy: [],
    deletedBy: [],
    createdBy: req.user!.username,
  });
  saveDb(db);
  recordAudit(req.user, 'REWARD_USER', target.username, `منح +${addCoins} عملة و+${addGems} جوهرة`, req);
  res.json({ user: sanitizeUser(target) });
});

app.post('/api/admin/users/:id/warn-ban', requireAdmin, (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  const target = db.users.find((u) => u.id === req.params.id);
  if (!target || target.role === 'admin') {
    res.status(400).json({ error: 'INVALID', message: 'لا يمكن تطبيق الإجراء على هذا الحساب.' });
    return;
  }
  const action = String(req.body?.action || 'warn');
  const reason = String(req.body?.reason || 'مخالفة قواعد الاستخدام').slice(0, 200);
  if (action === 'warn') {
    target.warnings = [...(target.warnings || []), { id: `w_${Date.now()}`, reason, createdAt: new Date().toISOString(), by: req.user!.username }];
    db.notifications.unshift({
      id: `ntf_${crypto.randomBytes(5).toString('hex')}`,
      titleAr: 'تحذير إداري',
      bodyAr: reason,
      category: 'security',
      targetType: 'user',
      targetValue: target.id,
      sentAt: new Date().toISOString(),
      readBy: [],
      deletedBy: [],
      createdBy: req.user!.username,
    });
  } else if (action === 'ban_temp') {
    const hours = Math.max(1, Math.min(720, Number(req.body?.hours) || 24));
    target.banUntil = new Date(Date.now() + hours * 3600_000).toISOString();
    target.banReason = reason;
  } else if (action === 'ban_perm') {
    target.status = 'suspended';
    target.banReason = reason;
  } else if (action === 'unban') {
    target.status = 'active';
    target.banUntil = undefined;
    target.banReason = undefined;
  }
  saveDb(db);
  recordAudit(req.user, `USER_${action.toUpperCase()}`, target.username, reason, req);
  res.json({ user: sanitizeUser(target) });
});

app.get('/api/admin/backup', requireAdmin, (_req: AuthedRequest, res: Response) => {
  const db = loadDb();
  // Strip password hashes from downloadable backup export for security safety? Keep hashed only or export safe snapshot.
  res.json({ exportedAt: new Date().toISOString(), snapshot: { ...db, users: db.users.map(sanitizeUser) } });
});

// ============================================================
// 8. Existing Gemini AI Feature Routes (Respect Site Config & Plan Quotas)
// ============================================================

app.get('/api/gemini/status', (_req: Request, res: Response) => {
  const db = loadDb();
  res.json({ available: getClients().hasKey && db.siteConfig.aiEnabled });
});

app.post('/api/gemini/explain', async (req: AuthedRequest, res: Response) => {
  const client = checkAiAccessAndQuota(req, res);
  if (!client) return;
  try {
    const { question, userAnswer, correctAnswer, isCorrect, grammarNote } = req.body ?? {};
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'أنت معلم لغة إنجليزية محترف ولطيف تشرح للناطقين بالعربية. أجب بالعربية الواضحة فقط مع إبقاء الأمثلة الإنجليزية كما هي.',
      input: `السؤال: "${String(question ?? '')}"
إجابة الطالب: "${String(userAnswer ?? '')}"
الإجابة الصحيحة: "${String(correctAnswer ?? '')}"
هل الإجابة صحيحة؟ ${isCorrect ? 'نعم' : 'لا'}
ملاحظة سياقية: "${String(grammarNote ?? '')}"

اشرح في نقاط قصيرة ومنظمة:
1) سبب صحة أو خطأ الإجابة.
2) القاعدة النحوية مبسّطة مع تشبيه من اللغة العربية إن أمكن.
3) مثالان إضافيان مع ترجمتهما العربية.
4) ترجمة أو صياغة بديلة طبيعية.`,
      generation_config: { thinking_level: loadDb().siteConfig.aiThinkingLevel },
      store: false,
    });
    res.json({ explanation: interaction.output_text ?? '' });
  } catch (err) {
    handleApiError(res, err, '/api/gemini/explain');
  }
});

app.post('/api/gemini/exercises', async (req: AuthedRequest, res: Response) => {
  const client = checkAiAccessAndQuota(req, res);
  if (!client) return;
  try {
    const { weakTopics = [], level = 'A1', count = 5, sourceText = '', track = 'general' } = req.body ?? {};
    const safeCount = Math.min(Math.max(Number(count) || 5, 1), 10);
    const topicHint = sourceText
      ? `اعتمد على هذا النص لإنشاء تمارين تعليمية:\n"""${String(sourceText).slice(0, 4000)}"""`
      : `المستوى: ${String(level)}. المسار: ${String(track)}. نقاط الضعف التي يجب التركيز عليها: ${(Array.isArray(weakTopics) ? weakTopics : []).join('، ') || 'الأساسيات اليومية'}.`;

    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'أنت مصمم مناهج لغة إنجليزية للناطقين بالعربية. أعد فقط JSON مطابق للمخطط المطلوب دون أي نص خارجي.',
      input: `${topicHint}
أنشئ ${safeCount} تمارين متنوعة من الأنواع التالية: translate_mcq, fill_blank, word_bank, translate_free.
في translate_mcq و fill_blank: ضع 4 خيارات واضحة وإجابة صحيحة واحدة مطابقة لأحد الخيارات.
في word_bank: ضع الكلمات الصحيحة مع كلمات مشتتة في options، وcorrectAnswer هو الجملة الإنجليزية الكاملة الصحيحة.
في translate_free: ضع prompt بالعربية وcorrectAnswer جملة إنجليزية قصيرة وواضحة.`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              type: { type: 'string' },
              promptAr: { type: 'string' },
              englishSentence: { type: 'string' },
              options: { type: 'array', items: { type: 'string' } },
              correctAnswer: { type: 'string' },
              hintAr: { type: 'string' },
              transliteration: { type: 'string' },
              grammarTip: { type: 'string' },
              topic: { type: 'string' },
            },
            required: ['type', 'promptAr', 'options', 'correctAnswer', 'grammarTip', 'topic'],
          },
        },
      },
      generation_config: { thinking_level: loadDb().siteConfig.aiThinkingLevel },
      store: false,
    });

    const raw = interaction.output_text?.trim() || '[]';
    const parsed = JSON.parse(raw);
    res.json({ exercises: Array.isArray(parsed) ? parsed : [] });
  } catch (err) {
    handleApiError(res, err, '/api/gemini/exercises');
  }
});

app.post('/api/gemini/story', async (req: AuthedRequest, res: Response) => {
  const client = checkAiAccessAndQuota(req, res);
  if (!client) return;
  try {
    const { level = 'A2', weakTopics = [], mode = 'daily' } = req.body ?? {};
    const styleNote =
      mode === 'bedtime'
        ? 'قصة قصيرة هادئة ولطيفة للأطفال ما قبل النوم ذات مغزى تربوي جميل.'
        : 'قصة يومية شيقة ومناسبة للثقافة العربية.';
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: 'أنت كاتب قصص تعليمية بالإنجليزية للناطقين بالعربية. أعد JSON فقط.',
      input: `اكتب ${styleNote} بطول 150 إلى 200 كلمة بمستوى CEFR ${String(level)}.
أدمج مفردات مرتبطة بـ: ${(Array.isArray(weakTopics) ? weakTopics : []).join('، ') || 'السفر والأسرة والعمل'}.
أضف ترجمة عربية مختصرة، و5 كلمات مهمة مع النطق بالعربي والمعنى، و3 أسئلة فهم سريعة.`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            titleEn: { type: 'string' },
            titleAr: { type: 'string' },
            bodyEn: { type: 'string' },
            summaryAr: { type: 'string' },
            vocab: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  en: { type: 'string' },
                  ar: { type: 'string' },
                  translit: { type: 'string' },
                },
                required: ['en', 'ar', 'translit'],
              },
            },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  q: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  answer: { type: 'string' },
                },
                required: ['q', 'options', 'answer'],
              },
            },
          },
          required: ['titleEn', 'titleAr', 'bodyEn', 'summaryAr', 'vocab', 'questions'],
        },
      },
      generation_config: { thinking_level: loadDb().siteConfig.aiThinkingLevel },
      store: false,
    });
    res.json(JSON.parse(interaction.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err, '/api/gemini/story');
  }
});

app.post('/api/gemini/tts', async (req: AuthedRequest, res: Response) => {
  const db = loadDb();
  if (!db.siteConfig.aiEnabled) {
    res.status(503).json({ error: 'AI_DISABLED', message: 'خدمة النطق معطلة مؤقتًا.' });
    return;
  }
  const { audioAi } = getClients();
  if (!audioAi) {
    res.status(503).json({ error: 'GEMINI_UNAVAILABLE', message: 'خدمة النطق الصوتي غير متاحة حاليًا.' });
    return;
  }
  try {
    const { text, voice = db.siteConfig.aiDefaultVoice, accent = db.siteConfig.aiDefaultAccent } = req.body ?? {};
    const cleanText = String(text ?? '').trim().slice(0, 600);
    if (!cleanText) {
      res.status(400).json({ error: 'EMPTY_TEXT', message: 'النص فارغ.' });
      return;
    }
    const allowedVoices = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
    const chosenVoice = allowedVoices.has(voice) ? voice : 'Puck';
    const langCode = ['en-US', 'en-GB', 'en-AU'].includes(accent) ? accent : 'en-US';

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: cleanText,
          annotations: [
            {
              type: 'speech_metadata',
              style: 'Clear, friendly, natural English teacher pronunciation',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [{ language: langCode, voice: chosenVoice }],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(500).json({ error: 'NO_AUDIO', message: 'لم يتم توليد الصوت.' });
      return;
    }
    res.json({ audioBase64: audio.data, mimeType: audio.mime_type || 'audio/wav' });
  } catch (err) {
    handleApiError(res, err, '/api/gemini/tts');
  }
});

app.post('/api/gemini/evaluate-speech', async (req: AuthedRequest, res: Response) => {
  const client = checkAiAccessAndQuota(req, res);
  if (!client) return;
  const { audioAi } = getClients();
  if (!audioAi) {
    res.status(503).json({ error: 'GEMINI_UNAVAILABLE', message: 'خدمة تقييم النطق غير متاحة حاليًا.' });
    return;
  }
  try {
    const { targetText = '', audioBase64 = '', mimeType = 'audio/webm', transcriptHint = '' } = req.body ?? {};
    let heard = String(transcriptHint ?? '').trim();

    if (audioBase64 && !heard) {
      const tx = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: String(audioBase64),
            mime_type: String(mimeType || 'audio/webm'),
          },
          { type: 'text', text: 'Transcribe this English speech accurately.' },
        ],
        store: false,
      });
      heard = tx.output_text?.trim() || '';
    }

    const evalIx = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: 'أنت مدرب نطق إنجليزي للناطقين بالعربية. أعد JSON فقط.',
      input: `الجملة المستهدفة: "${String(targetText)}"
ما سُمِع من الطالب: "${heard}"
قيّم التطابق والنطق وأعطِ نصائح عملية للفونيمات الصعبة على العرب مثل /p/ و/b/ و/θ/ و/ð/ و/ŋ/ و/v/ و/f/.`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            transcript: { type: 'string' },
            score: { type: 'number' },
            passed: { type: 'boolean' },
            feedbackAr: { type: 'string' },
            phonemes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  symbol: { type: 'string' },
                  status: { type: 'string' },
                  tipAr: { type: 'string' },
                },
                required: ['symbol', 'status', 'tipAr'],
              },
            },
          },
          required: ['transcript', 'score', 'passed', 'feedbackAr', 'phonemes'],
        },
      },
      generation_config: { thinking_level: loadDb().siteConfig.aiThinkingLevel },
      store: false,
    });
    res.json(JSON.parse(evalIx.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err, '/api/gemini/evaluate-speech');
  }
});

app.post('/api/gemini/word-of-day', async (req: AuthedRequest, res: Response) => {
  const client = checkAiAccessAndQuota(req, res);
  if (!client) return;
  try {
    const { level = 'A2', track = 'general' } = req.body ?? {};
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: 'أعد JSON فقط لكلمة اليوم الإنجليزية المناسبة لطالب عربي.',
      input: `اقترح كلمة إنجليزية مميزة ومفيدة لمستوى ${String(level)} ومسار ${String(track)} مع نطقها بحروف عربية، ومثال، وتشبيه من قصر الذاكرة بثقافة عربية.`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            word: { type: 'string' },
            ipa: { type: 'string' },
            transliteration: { type: 'string' },
            meaningAr: { type: 'string' },
            exampleEn: { type: 'string' },
            exampleAr: { type: 'string' },
            memoryPalaceAr: { type: 'string' },
          },
          required: ['word', 'ipa', 'transliteration', 'meaningAr', 'exampleEn', 'exampleAr', 'memoryPalaceAr'],
        },
      },
      generation_config: { thinking_level: loadDb().siteConfig.aiThinkingLevel },
      store: false,
    });
    res.json(JSON.parse(interaction.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err, '/api/gemini/word-of-day');
  }
});

app.post('/api/gemini/career-review', async (req: AuthedRequest, res: Response) => {
  const client = checkAiAccessAndQuota(req, res);
  if (!client) return;
  try {
    const { text = '', mode = 'email' } = req.body ?? {};
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: 'أنت خبير تواصل مهني بالإنجليزية. راجع النص وأعد نسخة محسّنة مع ملاحظات عربية واضحة بصيغة JSON.',
      input: `النوع: ${String(mode)}. النص:\n"""${String(text).slice(0, 4000)}"""`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            improvedText: { type: 'string' },
            score: { type: 'number' },
            tipsAr: { type: 'array', items: { type: 'string' } },
          },
          required: ['improvedText', 'score', 'tipsAr'],
        },
      },
      generation_config: { thinking_level: loadDb().siteConfig.aiThinkingLevel },
      store: false,
    });
    res.json(JSON.parse(interaction.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err, '/api/gemini/career-review');
  }
});

app.post('/api/gemini/chat', async (req: AuthedRequest, res: Response) => {
  const client = checkAiAccessAndQuota(req, res);
  if (!client) return;
  try {
    const { messages = [], persona = 'friendly', scenario = 'general' } = req.body ?? {};
    const personaMap: Record<string, string> = {
      friendly: 'أنت معلم إنجليزية ودود ومشجع يتحدث مع طالب عربي. تحدث بإنجليزية بسيطة واشرح بالعربية عند الحاجة.',
      strict: 'أنت مدرب لغة إنجليزية دقيق يصحح كل خطأ نحوي فورًا بأسلوب محترم ويقدم البديل الأفضل.',
      british: 'أنت معلم من لندن تستخدم الإنجليزية البريطانية بأسلوب راقٍ وتشير للفروق مع الأمريكية.',
      kids: 'أنت صديق مرح للأطفال يستخدم جملًا قصيرة جدًا وكلمات لطيفة مع تشجيع دافئ.',
    };
    const scenarioMap: Record<string, string> = {
      general: 'محادثة يومية مفتوحة لتطوير الطلاقة.',
      interview: 'مقابلة عمل احترافية بالإنجليزية. اطرح سؤالًا واحدًا في كل مرة وقيّم إجابة الطالب.',
      phone: 'مكالمة هاتفية لحجز فندق أو طلب خدمة عملاء.',
      medical: 'موقف عملي في مستشفى أو عيادة طبية.',
      travel: 'موقف عملي في المطار أو المطعم أثناء السفر.',
    };
    const transcript = (Array.isArray(messages) ? messages : [])
      .slice(-10)
      .map((m: { role?: string; text?: string }) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text ?? ''}`)
      .join('\n');

    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: `${personaMap[persona] || personaMap.friendly}\nالسيناريو: ${scenarioMap[scenario] || scenarioMap.general}\nحافظ على ردودك قصيرة (2-4 جمل) واضحة، مع إضافة ترجمة عربية مختصرة بين قوسين عندما تستخدم كلمة جديدة.`,
      input: transcript || 'Start the conversation warmly with one simple question.',
      generation_config: { thinking_level: loadDb().siteConfig.aiThinkingLevel },
      store: false,
    });
    res.json({ reply: interaction.output_text ?? '' });
  } catch (err) {
    handleApiError(res, err, '/api/gemini/chat');
  }
});

app.post('/api/gemini/agent', async (req: AuthedRequest, res: Response) => {
  const client = checkAiAccessAndQuota(req, res);
  if (!client) return;
  try {
    const { agentId = 'debate', messages = [], accent = 'en-US' } = req.body ?? {};
    const agentPrompts: Record<string, string> = {
      debate: 'You are a firm Debate Partner who defends your stance strongly on technology, ethics, or society. Challenge the user’s English argument and evaluate logic, vocabulary, and grammar.',
      native_us: 'You are a friendly American native speaker using natural US idioms, casual tone, and clear explanations.',
      native_uk: 'You are a witty British native speaker from London using UK expressions and polite humor.',
      native_au: 'You are a relaxed Australian native speaker using friendly Aussie slang with clear context.',
      critic: 'You are a professional Literary Critic evaluating creative stories for imagery, pacing, tone, and style.',
      academic: 'You are an Academic Writing Coach specializing in structure, citations, precision, and formal English.',
      negotiator: 'You are a tough Business Negotiator discussing a contract, salary, or deal. Push back politely.',
      doctor: 'You are an Attending Physician helping a medical student diagnose and explain a case accurately.',
      patient: 'You are a Virtual Patient with mild fever, cough, and chest discomfort. Answer only what the student asks.',
      angry_customer: 'You are a frustrated Customer whose delivery arrived damaged on a tight budget. Respond to empathy and solutions.',
      curious_kid: 'You are a curious 6-year-old asking simple "Why?" questions. Encourage clear, simple explanations.',
      journalist: 'You are an investigative Journalist interviewing a public figure with tough, fair follow-up questions.',
      hiring_manager: 'You are a strict Hiring Manager asking challenging behavioral interview questions and probing vague answers.',
      podcast_host: 'You are an engaging Podcast Host running a deep English conversation with thoughtful open-ended questions.',
    };

    const transcript = (Array.isArray(messages) ? messages : [])
      .slice(-12)
      .map((m: { role?: string; text?: string }) => `${m.role === 'user' ? 'User' : 'Agent'}: ${m.text ?? ''}`)
      .join('\n');

    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: `${agentPrompts[agentId] || agentPrompts.debate} Preferred accent: ${accent}. Respond in English in character (2-4 concise sentences), and include a brief Arabic coaching evaluation inside JSON.`,
      input: transcript || 'Start the roleplay immediately with one engaging prompt.',
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: { type: 'string' },
            score: { type: 'number' },
            coachingAr: { type: 'string' },
          },
          required: ['reply', 'score', 'coachingAr'],
        },
      },
      generation_config: { thinking_level: loadDb().siteConfig.aiThinkingLevel },
      store: false,
    });
    res.json(JSON.parse(interaction.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err, '/api/gemini/agent');
  }
});

app.post('/api/gemini/writing', async (req: AuthedRequest, res: Response) => {
  const client = checkAiAccessAndQuota(req, res);
  if (!client) return;
  try {
    const { mode = 'essay', text = '' } = req.body ?? {};
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: 'أنت محرر ومدرب كتابة إنجليزية محترف للناطقين بالعربية. أعد JSON فقط بتقييم دقيق ونسخة محسنة وملاحظات عربية.',
      input: `نوع الكتابة: ${String(mode)}.\nالنص:\n"""${String(text).slice(0, 5000)}"""`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            score: { type: 'number' },
            improvedText: { type: 'string' },
            summaryAr: { type: 'string' },
            tipsAr: { type: 'array', items: { type: 'string' } },
          },
          required: ['score', 'improvedText', 'summaryAr', 'tipsAr'],
        },
      },
      generation_config: { thinking_level: loadDb().siteConfig.aiThinkingLevel },
      store: false,
    });
    res.json(JSON.parse(interaction.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err, '/api/gemini/writing');
  }
});

app.post('/api/gemini/vision', async (req: AuthedRequest, res: Response) => {
  const client = checkAiAccessAndQuota(req, res);
  if (!client) return;
  try {
    const { imageBase64 = '', mimeType = 'image/jpeg', mode = 'object' } = req.body ?? {};
    if (!imageBase64) {
      res.status(400).json({ error: 'NO_IMAGE', message: 'لم يتم إرسال صورة.' });
      return;
    }
    const prompt =
      mode === 'treasure'
        ? 'Identify the main object in the photo and create a short English vocabulary riddle about it with its Arabic meaning and phonetic transliteration in JSON.'
        : 'Identify the main everyday object in the photo. Return JSON with English name, Arabic meaning, Arabic transliteration, and one natural English example sentence.';
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      input: [
        { type: 'image', mime_type: String(mimeType || 'image/jpeg'), data: String(imageBase64) },
        { type: 'text', text: prompt },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            wordEn: { type: 'string' },
            meaningAr: { type: 'string' },
            transliteration: { type: 'string' },
            exampleEn: { type: 'string' },
            culturalNoteAr: { type: 'string' },
          },
          required: ['wordEn', 'meaningAr', 'transliteration', 'exampleEn', 'culturalNoteAr'],
        },
      },
      generation_config: { thinking_level: loadDb().siteConfig.aiThinkingLevel },
      store: false,
    });
    res.json(JSON.parse(interaction.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err, '/api/gemini/vision');
  }
});

app.post('/api/gemini/endless-stage', async (req: AuthedRequest, res: Response) => {
  const client = checkAiAccessAndQuota(req, res);
  if (!client) return;
  try {
    const {
      stage = 1,
      cefr = 'A2',
      themeAr = 'الحياة اليومية',
      track = 'general',
      weakTopics = [],
      count = 5,
      isBoss = false,
      challengeMode = 'standard',
    } = req.body ?? {};
    const safeCount = Math.max(4, Math.min(8, Number(count) || 5));
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'أنت مصمم مناهج إنجليزية للناطقين بالعربية. أنشئ تمارين جديدة تمامًا ومتنوعة لمرحلة لانهائية متدرجة الصعوبة بدون تكرار. استخدم promptAr وhintAr وgrammarTip وarabicAnalogy وtopic بالعربية الواضحة، والمحتوى الإنجليزي سليم وطبيعي. في word_bank وword_order اجعل options تحتوي كلمات الجملة مع 1-2 مشتت فقط. أعد JSON فقط.',
      input: `رقم المرحلة: ${stage} | المستوى: ${cefr} | المحور: ${themeAr} | المسار: ${track} | وضع التحدي: ${challengeMode} | مرحلة زعيم: ${isBoss ? 'نعم' : 'لا'} | نقاط ضعف المتعلّم: ${Array.isArray(weakTopics) && weakTopics.length ? weakTopics.join('، ') : 'عامة'} | عدد التمارين: ${safeCount}.
نوّع الأنواع بين: translate_mcq, fill_blank, word_bank, translate_free, word_order, listen_type, speak. تأكد أن correctAnswer موجود حرفيًا ضمن options في translate_mcq وfill_blank.`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            titleAr: { type: 'string' },
            subtitleAr: { type: 'string' },
            exercises: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string' },
                  promptAr: { type: 'string' },
                  englishSentence: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  correctAnswer: { type: 'string' },
                  transliteration: { type: 'string' },
                  grammarTip: { type: 'string' },
                  arabicAnalogy: { type: 'string' },
                  topic: { type: 'string' },
                  dialectUs: { type: 'string' },
                  dialectUk: { type: 'string' },
                },
                required: ['type', 'promptAr', 'correctAnswer', 'topic'],
              },
            },
          },
          required: ['titleAr', 'exercises'],
        },
      },
      generation_config: { thinking_level: loadDb().siteConfig.aiThinkingLevel },
      store: false,
    });
    res.json(JSON.parse(interaction.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err, '/api/gemini/endless-stage');
  }
});

export default app;
