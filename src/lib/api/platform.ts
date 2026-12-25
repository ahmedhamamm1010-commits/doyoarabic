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

export interface PlatformUser {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  status: 'active' | 'suspended';
  planId: string;
  unlimited: boolean;
  avatar: string;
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
  shareHandle: string;
  coverTheme: string;
  avatarFrame: string;
  qrTheme: string;
  country: string;
  learningFocus: string;
  isPublicProfile: boolean;
  publicStats: {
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
  referralCode?: string;
  warnings?: number;
  banUntil?: string | null;
  banReason?: string;
  adminSubRole?: string;
  lastSeenAt?: string;
}

export interface PublicProfile {
  shareHandle: string;
  displayName: string;
  role: UserRole;
  unlimited: boolean;
  avatar: string;
  avatarFrame: string;
  coverTheme: string;
  qrTheme: string;
  bio: string;
  country: string;
  cefrGoal: string;
  learningFocus: string;
  joinedAt: string;
  publicStats: {
    xp: number;
    streak: number;
    lessons: number;
    level: string;
  };
}

export interface PlanRecord {
  id: string;
  nameAr: string;
  descriptionAr: string;
  priceMonthly: number;
  priceYearly: number;
  currency: string;
  dailyAiLimit: number;
  endlessStagesLimit: number;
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

export interface DiagnosticCheck {
  id: string;
  titleAr: string;
  status: 'ok' | 'warn' | 'error';
  detailAr: string;
}

export interface AiAnalysisResult {
  source: 'ai' | 'local';
  rootCauseAr: string;
  explanationAr: string;
  severity: string;
  recommendedActions: string[];
  autoFixActions: string[];
}

export interface AdminOverview {
  usersCount: number;
  adminsCount: number;
  accountantsCount: number;
  activeUsersCount: number;
  plansCount: number;
  pendingTxCount: number;
  approvedRevenue: number;
  currency: string;
  openErrorsCount: number;
  aiConfigured: boolean;
  aiKeySource: string;
  siteConfig: SiteConfig;
}

export const PERMISSION_LABELS: { key: keyof AccountantPermissions; labelAr: string }[] = [
  { key: 'canViewRevenue', labelAr: 'عرض الإيرادات والإحصاءات المالية' },
  { key: 'canViewTransactions', labelAr: 'عرض سجل المعاملات والفواتير' },
  { key: 'canCreateInvoices', labelAr: 'إصدار فواتير ودفعات جديدة' },
  { key: 'canApprovePayments', labelAr: 'قبول / رفض / استرداد المدفوعات' },
  { key: 'canViewUsers', labelAr: 'عرض قائمة المستخدمين' },
  { key: 'canManageSubscriptions', labelAr: 'تعديل باقات واشتراكات المستخدمين' },
  { key: 'canManagePlans', labelAr: 'تعديل الخطط والأسعار' },
  { key: 'canExportReports', labelAr: 'تصدير التقارير المالية (CSV)' },
];

// Token stays strictly in JS memory (never localStorage/sessionStorage)
let inMemoryToken = '';

export function setAuthToken(token: string) {
  inMemoryToken = token || '';
}

export function getAuthToken(): string {
  return inMemoryToken;
}

async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'duo-arabi',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (inMemoryToken) {
    headers['Authorization'] = `Bearer ${inMemoryToken}`;
  }
  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });
  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: 'استجابة غير متوقعة من الخادم.' };
  }
  if (!res.ok) {
    throw new Error(String(data.message || data.error || `خطأ في الطلب (${res.status})`));
  }
  return data as T;
}

export const platformApi = {
  getPublicConfig: () =>
    apiRequest<{
      hasAdmin: boolean;
      usersCount: number;
      siteConfig: SiteConfig;
      plans: PlanRecord[];
      aiAvailable: boolean;
    }>('/api/public/config'),

  me: () =>
    apiRequest<{
      user: PlatformUser | null;
      hasAdmin: boolean;
      siteConfig: SiteConfig;
    }>('/api/auth/me'),

  register: (payload: { username: string; password: string; displayName?: string }) =>
    apiRequest<{ token: string; user: PlatformUser; isFirstAdmin: boolean }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { username: string; password: string }) =>
    apiRequest<{ token: string; user: PlatformUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () => apiRequest<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  getPublicProfile: (handle: string) =>
    apiRequest<{ profile: PublicProfile }>(`/api/public/users/${encodeURIComponent(handle)}`),

  updateProfile: (payload: {
    displayName?: string;
    avatar?: string;
    bio?: string;
    phone?: string;
    cefrGoal?: string;
    dailyGoalXp?: number;
    shareHandle?: string;
    coverTheme?: string;
    avatarFrame?: string;
    qrTheme?: string;
    country?: string;
    learningFocus?: string;
    isPublicProfile?: boolean;
    publicStats?: { xp: number; streak: number; lessons: number; level: string };
  }) => apiRequest<{ user: PlatformUser }>('/api/profile', { method: 'PATCH', body: JSON.stringify(payload) }),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    apiRequest<{ ok: boolean; message: string }>('/api/profile/password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  requestPlan: (payload: { planId: string; billingCycle: 'monthly' | 'yearly'; paymentMethod?: string; note?: string }) =>
    apiRequest<{ transaction: TransactionRecord }>('/api/profile/request-plan', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  reportError: (payload: { message: string; route?: string; stack?: string; severity?: string }) =>
    apiRequest<{ ok: boolean }>('/api/errors/report', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).catch(() => ({ ok: false })),

  // Admin & Accountant
  getOverview: () => apiRequest<AdminOverview>('/api/admin/overview'),
  getUsers: () => apiRequest<{ users: PlatformUser[] }>('/api/admin/users'),
  updateUser: (id: string, payload: Record<string, unknown>) =>
    apiRequest<{ user: PlatformUser }>(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteUser: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getPlans: () => apiRequest<{ plans: PlanRecord[] }>('/api/admin/plans'),
  createPlan: (payload: Partial<PlanRecord>) =>
    apiRequest<{ plan: PlanRecord }>('/api/admin/plans', { method: 'POST', body: JSON.stringify(payload) }),
  updatePlan: (id: string, payload: Partial<PlanRecord>) =>
    apiRequest<{ plan: PlanRecord }>(`/api/admin/plans/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deletePlan: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/plans/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getTransactions: () =>
    apiRequest<{
      transactions: TransactionRecord[];
      summary: { totalRevenue: number; pendingRevenue: number; approvedCount: number; pendingCount: number; currency: string };
    }>('/api/admin/transactions'),
  createTransaction: (payload: Record<string, unknown>) =>
    apiRequest<{ transaction: TransactionRecord }>('/api/admin/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateTransaction: (id: string, payload: { status?: string; note?: string }) =>
    apiRequest<{ transaction: TransactionRecord }>(`/api/admin/transactions/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getAdminConfig: () =>
    apiRequest<{ siteConfig: SiteConfig; aiConfigured: boolean; aiKeySource: string }>('/api/admin/config'),
  updateAdminConfig: (payload: Partial<SiteConfig>) =>
    apiRequest<{ siteConfig: SiteConfig }>('/api/admin/config', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getDiagnostics: () =>
    apiRequest<{
      checks: DiagnosticCheck[];
      errorLogs: ErrorLogRecord[];
      aiConfigured: boolean;
      aiKeySource: string;
      siteConfig: SiteConfig;
    }>('/api/admin/diagnostics'),
  testAi: () =>
    apiRequest<{ ok: boolean; latencyMs: number; keySource: string; model?: string; sampleReply?: string; rawError?: string; messageAr: string }>(
      '/api/admin/ai-test',
      { method: 'POST' }
    ),
  analyzeWithAi: (payload: { errorId?: string; issueText?: string }) =>
    apiRequest<AiAnalysisResult>('/api/admin/ai-analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  runAutoFix: (payload: { actions?: string[]; errorId?: string }) =>
    apiRequest<{ ok: boolean; applied: string[]; siteConfig: SiteConfig; errorLogs: ErrorLogRecord[] }>(
      '/api/admin/ai-autofix',
      { method: 'POST', body: JSON.stringify(payload) }
    ),
};
