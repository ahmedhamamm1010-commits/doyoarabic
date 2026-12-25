import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Users,
  CreditCard,
  Receipt,
  Settings2,
  Bot,
  Activity,
  Sparkles,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  Plus,
  Trash2,
  Search,
  Download,
  RefreshCw,
  KeyRound,
  Save,
  Infinity as InfinityIcon,
  LayoutGrid,
} from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card } from '@/src/components/ui/Card';
import { Modal } from '@/src/components/ui/Overlay';
import { UserAvatar } from '@/src/components/ui/UserAvatar';
import { AdminSuitePanel } from '@/src/components/admin/AdminSuitePanel';
import {
  platformApi,
  PERMISSION_LABELS,
  type AdminOverview,
  type PlatformUser,
  type PlanRecord,
  type TransactionRecord,
  type SiteConfig,
  type DiagnosticCheck,
  type ErrorLogRecord,
  type AiAnalysisResult,
  type AccountantPermissions,
} from '@/src/lib/api/platform';
import { useAuthStore } from '@/src/stores/authStore';

type AdminTab = 'overview' | 'users' | 'plans' | 'billing' | 'site' | 'ai' | 'suite';

const ROLE_LABELS: Record<string, string> = {
  admin: 'أدمن',
  accountant: 'محاسب',
  user: 'مستخدم',
};

export const AdminScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const { user: currentUser, setSiteConfig: syncSiteConfig, setPlans: syncPlans } = useAuthStore();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [plans, setPlans] = useState<PlanRecord[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [txSummary, setTxSummary] = useState({ totalRevenue: 0, pendingRevenue: 0, approvedCount: 0, pendingCount: 0, currency: 'EGP' });
  const [siteConfig, setSiteConfig] = useState<SiteConfig | null>(null);
  const [checks, setChecks] = useState<DiagnosticCheck[]>([]);
  const [errorLogs, setErrorLogs] = useState<ErrorLogRecord[]>([]);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [aiKeySource, setAiKeySource] = useState('none');

  // Filters & Modals
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'accountant' | 'user'>('all');
  const [editingUser, setEditingUser] = useState<PlatformUser | null>(null);
  const [resetPassValue, setResetPassValue] = useState('');
  const [editingPlan, setEditingPlan] = useState<Partial<PlanRecord> | null>(null);
  const [isNewPlan, setIsNewPlan] = useState(false);
  const [planFeaturesText, setPlanFeaturesText] = useState('');
  const [newTxOpen, setNewTxOpen] = useState(false);
  const [newTxForm, setNewTxForm] = useState({
    username: '',
    planId: 'pro',
    amount: 99,
    billingCycle: 'monthly',
    status: 'approved',
    paymentMethod: 'cash',
    note: '',
  });

  // AI Diagnostics State
  const [testingAi, setTestingAi] = useState(false);
  const [aiTestResult, setAiTestResult] = useState<{ ok: boolean; latencyMs: number; messageAr: string; sampleReply?: string; rawError?: string } | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AiAnalysisResult | null>(null);
  const [customIssue, setCustomIssue] = useState('');
  const [fixing, setFixing] = useState(false);
  const [fixResults, setFixResults] = useState<string[]>([]);
  const [savingSite, setSavingSite] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, us, pl, tx, cfg, diag] = await Promise.all([
        platformApi.getOverview(),
        platformApi.getUsers(),
        platformApi.getPlans(),
        platformApi.getTransactions(),
        platformApi.getAdminConfig(),
        platformApi.getDiagnostics(),
      ]);
      setOverview(ov);
      setUsers(us.users);
      setPlans(pl.plans);
      syncPlans(pl.plans.filter((p) => p.active));
      setTransactions(tx.transactions);
      setTxSummary(tx.summary);
      setSiteConfig(cfg.siteConfig);
      syncSiteConfig(cfg.siteConfig);
      setAiConfigured(diag.aiConfigured);
      setAiKeySource(diag.aiKeySource);
      setChecks(diag.checks);
      setErrorLogs(diag.errorLogs);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تحميل بيانات لوحة التحكم.', 'error');
    } finally {
      setLoading(false);
    }
  }, [onToast, syncPlans, syncSiteConfig]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return u.username.toLowerCase().includes(q) || u.displayName.toLowerCase().includes(q);
    });
  }, [users, userSearch, roleFilter]);

  if (currentUser?.role !== 'admin') {
    return (
      <Card className="mx-auto max-w-lg text-center space-y-3 py-10">
        <ShieldCheck className="mx-auto h-12 w-12 text-[#FF4B4B]" />
        <h2 className="text-xl font-black text-[#3C3C3C] dark:text-white">صلاحية مقصورة على الأدمن</h2>
        <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
          هذه اللوحة مخصصة لحساب الأدمن الرئيسي فقط.
        </p>
      </Card>
    );
  }

  const handleSaveUser = async () => {
    if (!editingUser) return;
    try {
      const payload: Record<string, unknown> = {
        displayName: editingUser.displayName,
        role: editingUser.role,
        status: editingUser.status,
        planId: editingUser.planId,
        unlimited: editingUser.unlimited,
        notes: editingUser.notes,
        permissions: editingUser.permissions,
      };
      if (resetPassValue.trim()) payload.resetPassword = resetPassValue.trim();
      const res = await platformApi.updateUser(editingUser.id, payload);
      setUsers((prev) => prev.map((u) => (u.id === res.user.id ? res.user : u)));
      setEditingUser(null);
      setResetPassValue('');
      onToast('تم حفظ بيانات المستخدم وصلاحياته بنجاح.', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر حفظ المستخدم.', 'error');
    }
  };

  const handleDeleteUser = async (id: string) => {
    try {
      await platformApi.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      onToast('تم حذف الحساب.', 'info');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر حذف الحساب.', 'error');
    }
  };

  const handleOpenPlanEditor = (plan?: PlanRecord) => {
    if (plan) {
      setIsNewPlan(false);
      setEditingPlan({ ...plan });
      setPlanFeaturesText(plan.features.join('\n'));
    } else {
      setIsNewPlan(true);
      setEditingPlan({
        id: '',
        nameAr: '',
        descriptionAr: '',
        priceMonthly: 0,
        priceYearly: 0,
        currency: siteConfig?.defaultCurrency || 'EGP',
        dailyAiLimit: 30,
        endlessStagesLimit: 30,
        active: true,
        highlighted: false,
        badgeAr: '',
      });
      setPlanFeaturesText('ميزة 1\nميزة 2');
    }
  };

  const handleSavePlan = async () => {
    if (!editingPlan) return;
    const features = planFeaturesText.split('\n').map((s) => s.trim()).filter(Boolean);
    try {
      if (isNewPlan) {
        const res = await platformApi.createPlan({ ...editingPlan, features });
        const next = [...plans, res.plan];
        setPlans(next);
        syncPlans(next.filter((p) => p.active));
        onToast('تم إنشاء الخطة الجديدة بنجاح.', 'success');
      } else if (editingPlan.id) {
        const res = await platformApi.updatePlan(editingPlan.id, { ...editingPlan, features });
        const next = plans.map((p) => (p.id === res.plan.id ? res.plan : p));
        setPlans(next);
        syncPlans(next.filter((p) => p.active));
        onToast('تم تحديث الخطة بنجاح.', 'success');
      }
      setEditingPlan(null);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر حفظ الخطة.', 'error');
    }
  };

  const handleDeletePlan = async (id: string) => {
    try {
      await platformApi.deletePlan(id);
      const next = plans.filter((p) => p.id !== id);
      setPlans(next);
      syncPlans(next.filter((p) => p.active));
      onToast('تم حذف الخطة.', 'info');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر حذف الخطة.', 'error');
    }
  };

  const handleTxStatus = async (id: string, status: string) => {
    try {
      await platformApi.updateTransaction(id, { status });
      onToast('تم تحديث حالة المعاملة.', 'success');
      void loadAll();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تحديث المعاملة.', 'error');
    }
  };

  const handleCreateTx = async () => {
    try {
      await platformApi.createTransaction({
        userId: newTxForm.username,
        username: newTxForm.username,
        planId: newTxForm.planId,
        amount: Number(newTxForm.amount),
        billingCycle: newTxForm.billingCycle,
        status: newTxForm.status,
        paymentMethod: newTxForm.paymentMethod,
        note: newTxForm.note,
      });
      setNewTxOpen(false);
      setNewTxForm({ username: '', planId: 'pro', amount: 99, billingCycle: 'monthly', status: 'approved', paymentMethod: 'cash', note: '' });
      onToast('تم تسجيل الفاتورة بنجاح.', 'success');
      void loadAll();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر إنشاء الفاتورة.', 'error');
    }
  };

  const exportCsv = () => {
    const header = 'id,username,plan,amount,currency,cycle,status,method,date,handledBy\n';
    const rows = transactions
      .map((t) =>
        [t.id, t.username, t.planNameAr, t.amount, t.currency, t.billingCycle, t.status, t.paymentMethod, t.createdAt, t.handledBy || '']
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `duo-arabi-finance-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('تم تنزيل التقرير المالي بصيغة CSV.', 'success');
  };

  const handleSaveSiteConfig = async () => {
    if (!siteConfig) return;
    setSavingSite(true);
    try {
      const res = await platformApi.updateAdminConfig(siteConfig);
      setSiteConfig(res.siteConfig);
      syncSiteConfig(res.siteConfig);
      onToast('تم حفظ إعدادات الموقع بنجاح.', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر حفظ الإعدادات.', 'error');
    } finally {
      setSavingSite(false);
    }
  };

  const handleTestAi = async () => {
    setTestingAi(true);
    setAiTestResult(null);
    try {
      const res = await platformApi.testAi();
      setAiTestResult(res);
      onToast(res.ok ? 'اتصال الذكاء الاصطناعي يعمل بنجاح!' : res.messageAr, res.ok ? 'success' : 'error');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر اختبار الذكاء الاصطناعي.', 'error');
    } finally {
      setTestingAi(false);
    }
  };

  const handleAnalyze = async (errorId?: string) => {
    setAnalyzing(true);
    setAnalysis(null);
    try {
      const res = await platformApi.analyzeWithAi({ errorId, issueText: customIssue.trim() || undefined });
      setAnalysis(res);
      onToast('تم تحليل الحالة وشرح السبب الجذري بنجاح.', 'success');
      if (errorId) void loadAll();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر التحليل بالذكاء الاصطناعي.', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAutoFix = async (actions?: string[], errorId?: string) => {
    setFixing(true);
    try {
      const res = await platformApi.runAutoFix({ actions, errorId });
      setFixResults(res.applied);
      setSiteConfig(res.siteConfig);
      syncSiteConfig(res.siteConfig);
      setErrorLogs(res.errorLogs);
      onToast('تم تنفيذ الإصلاح التلقائي بنجاح!', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تنفيذ الإصلاح التلقائي.', 'error');
    } finally {
      setFixing(false);
    }
  };

  const TABS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: Activity },
    { id: 'users', label: 'المستخدمون والصلاحيات', icon: Users },
    { id: 'plans', label: 'الخطط والأسعار', icon: CreditCard },
    { id: 'billing', label: 'المالية والفواتير', icon: Receipt },
    { id: 'site', label: 'إعدادات الموقع', icon: Settings2 },
    { id: 'ai', label: 'الذكاء الاصطناعي والإصلاح', icon: Bot },
    { id: 'suite', label: 'المنصة المتقدمة 100+', icon: LayoutGrid },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF5CC] px-3 py-1 text-xs font-black text-[#8A5A00] dark:bg-[#3A2E10] dark:text-[#FFD966]">
            <ShieldCheck className="h-4 w-4" />
            صلاحيات الأدمن الكاملة بلا حدود
          </div>
          <h1 className="mt-2 text-2xl font-black text-[#3C3C3C] dark:text-white sm:text-3xl">
            لوحة التحكم الشاملة
          </h1>
          <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
            تحكم كامل في المستخدمين، المحاسبين، الخطط والأسعار، إعدادات الموقع، والتشخيص الذكي
          </p>
        </div>
        <Button3D variant="secondary" size="sm" onClick={() => void loadAll()} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          تحديث البيانات
        </Button3D>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`btn-3d inline-flex items-center gap-2 border-2 px-4 py-2 text-xs font-black sm:text-sm ${
                active
                  ? 'border-[#1899D6] bg-[#1CB0F6] text-white'
                  : 'border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#1A2B32] dark:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. OVERVIEW */}
      {tab === 'overview' && overview && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Card padding="sm">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">إجمالي المستخدمين</p>
              <p className="tabular-nums mt-1 text-2xl font-black text-[#1CB0F6]">{overview.usersCount}</p>
            </Card>
            <Card padding="sm">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">الإيرادات المعتمدة</p>
              <p className="tabular-nums mt-1 text-2xl font-black text-[#58CC02]">
                {overview.approvedRevenue} {overview.currency}
              </p>
            </Card>
            <Card padding="sm">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">طلبات دفع معلّقة</p>
              <p className="tabular-nums mt-1 text-2xl font-black text-[#FF9600]">{overview.pendingTxCount}</p>
            </Card>
            <Card padding="sm">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">حالة الذكاء الاصطناعي</p>
              <p className={`mt-1 text-lg font-black ${overview.aiConfigured ? 'text-[#58CC02]' : 'text-[#FF4B4B]'}`}>
                {overview.aiConfigured ? 'متصل وجاهز ✅' : 'غير مضبوط ⚠️'}
              </p>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card padding="sm" className="space-y-1">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">المحاسبون</p>
              <p className="tabular-nums text-xl font-black text-[#CE82FF]">{overview.accountantsCount}</p>
            </Card>
            <Card padding="sm" className="space-y-1">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">الخطط والأسعار</p>
              <p className="tabular-nums text-xl font-black text-[#1CB0F6]">{overview.plansCount}</p>
            </Card>
            <Card padding="sm" className="space-y-1">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">الأخطاء المفتوحة</p>
              <p className={`tabular-nums text-xl font-black ${overview.openErrorsCount > 0 ? 'text-[#FF4B4B]' : 'text-[#58CC02]'}`}>
                {overview.openErrorsCount}
              </p>
            </Card>
          </div>

          <Card className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-black text-[#3C3C3C] dark:text-white">تشخيص سريع وإصلاح تلقائي</h3>
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                افحص حالة الموقع، اختبر اتصال Gemini، واطلب شرح وإصلاح الأخطاء تلقائيًا.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button3D variant="accent" size="sm" onClick={() => setTab('ai')}>
                <Bot className="h-4 w-4" />
                مركز الذكاء الاصطناعي والتشخيص
              </Button3D>
              <Button3D variant="primary" size="sm" onClick={() => setTab('users')}>
                <Users className="h-4 w-4" />
                إدارة المستخدمين
              </Button3D>
            </div>
          </Card>
        </div>
      )}

      {/* 2. USERS & RBAC */}
      {tab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777] dark:text-[#EEF4F8]" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="ابحث باسم المستخدم أو الاسم الظاهر..."
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white py-2.5 pr-10 pl-3 text-sm font-bold dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-white"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)}
              className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-white"
            >
              <option value="all">جميع الأدوار</option>
              <option value="admin">الأدمن فقط</option>
              <option value="accountant">المحاسبون</option>
              <option value="user">المستخدمون</option>
            </select>
          </div>

          <div className="grid gap-3">
            {filteredUsers.map((u) => {
              const planName = plans.find((p) => p.id === u.planId)?.nameAr || u.planId;
              return (
                <Card key={u.id} padding="sm" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <UserAvatar avatar={u.avatar} name={u.displayName} />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-black text-[#3C3C3C] dark:text-white">{u.displayName}</p>
                        <span className="font-en text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">@{u.username}</span>
                        <span
                          className={`rounded-lg px-2 py-0.5 text-[11px] font-black ${
                            u.role === 'admin'
                              ? 'bg-[#FFF5CC] text-[#8A5A00] dark:bg-[#3A2E10] dark:text-[#FFD966]'
                              : u.role === 'accountant'
                                ? 'bg-[#F7EBFF] text-[#7A35B0] dark:bg-[#2F1E3F] dark:text-[#DDA8FF]'
                                : 'bg-[#DDF4FF] text-[#0E6D9C] dark:bg-[#12384D] dark:text-[#7AD7FF]'
                          }`}
                        >
                          {ROLE_LABELS[u.role]}
                        </span>
                        {u.unlimited && (
                          <span className="inline-flex items-center gap-0.5 rounded-lg bg-[#D7FFB8] px-2 py-0.5 text-[11px] font-black text-[#3B7600] dark:bg-[#193312] dark:text-[#9CFF57]">
                            <InfinityIcon className="h-3 w-3" /> بلا حدود
                          </span>
                        )}
                        {u.status === 'suspended' && (
                          <span className="rounded-lg bg-[#FFDFE0] px-2 py-0.5 text-[11px] font-black text-[#A81E1E] dark:bg-[#3A171A] dark:text-[#FF9E9E]">
                            موقوف
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                        الباقة: {planName} · استخدام AI اليوم: {u.aiCallsToday}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button3D
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditingUser(structuredClone(u));
                        setResetPassValue('');
                      }}
                    >
                      تعديل الصلاحيات
                    </Button3D>
                    {u.id !== currentUser.id && (
                      <Button3D variant="danger" size="sm" onClick={() => void handleDeleteUser(u.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button3D>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. PLANS & PRICING */}
      {tab === 'plans' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button3D variant="primary" size="sm" onClick={() => handleOpenPlanEditor()}>
              <Plus className="h-4 w-4" />
              إضافة خطة جديدة
            </Button3D>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((p) => (
              <Card
                key={p.id}
                className={`flex flex-col justify-between gap-4 ${p.highlighted ? 'border-[#1CB0F6] border-b-[#1899D6]' : ''}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-black text-[#3C3C3C] dark:text-white">{p.nameAr}</h3>
                    {p.badgeAr && (
                      <span className="rounded-lg bg-[#DDF4FF] px-2 py-0.5 text-[11px] font-black text-[#0E6D9C] dark:bg-[#12384D] dark:text-[#7AD7FF]">
                        {p.badgeAr}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{p.descriptionAr}</p>
                  <p className="tabular-nums text-2xl font-black text-[#58CC02]">
                    {p.priceMonthly} {p.currency} <span className="text-xs text-[#777777] dark:text-[#EEF4F8]">/ شهريًا</span>
                  </p>
                  <p className="tabular-nums text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                    سنويًا: {p.priceYearly} {p.currency} · حدود AI: {p.dailyAiLimit === -1 ? '∞' : p.dailyAiLimit} · مراحل ∞: {p.endlessStagesLimit === -1 ? '∞' : p.endlessStagesLimit}
                  </p>
                  <ul className="space-y-1 pt-2 text-xs font-bold text-[#3C3C3C] dark:text-white">
                    {p.features.map((f, i) => (
                      <li key={i}>✓ {f}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex gap-2">
                  <Button3D variant="secondary" size="sm" fullWidth onClick={() => handleOpenPlanEditor(p)}>
                    تعديل
                  </Button3D>
                  <Button3D variant="danger" size="sm" onClick={() => void handleDeletePlan(p.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button3D>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 4. BILLING & TRANSACTIONS */}
      {tab === 'billing' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card padding="sm">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">الإيرادات المعتمدة</p>
              <p className="tabular-nums text-xl font-black text-[#58CC02]">{txSummary.totalRevenue} {txSummary.currency}</p>
            </Card>
            <Card padding="sm">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">مدفوعات معلّقة</p>
              <p className="tabular-nums text-xl font-black text-[#FF9600]">{txSummary.pendingRevenue} {txSummary.currency}</p>
            </Card>
            <Card padding="sm">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">فواتير معتمدة</p>
              <p className="tabular-nums text-xl font-black text-[#1CB0F6]">{txSummary.approvedCount}</p>
            </Card>
            <Card padding="sm">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">بانتظار المراجعة</p>
              <p className="tabular-nums text-xl font-black text-[#CE82FF]">{txSummary.pendingCount}</p>
            </Card>
          </div>

          <div className="flex flex-wrap justify-between gap-2">
            <Button3D variant="primary" size="sm" onClick={() => setNewTxOpen(true)}>
              <Plus className="h-4 w-4" />
              إضافة فاتورة / دفعة
            </Button3D>
            <Button3D variant="secondary" size="sm" onClick={exportCsv}>
              <Download className="h-4 w-4" />
              تصدير تقرير CSV
            </Button3D>
          </div>

          {transactions.length === 0 ? (
            <Card className="text-center text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
              لا توجد معاملات مالية مسجلة حتى الآن.
            </Card>
          ) : (
            <div className="space-y-2.5">
              {transactions.map((t) => (
                <Card key={t.id} padding="sm" className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-black text-[#3C3C3C] dark:text-white">
                      @{t.username} — {t.planNameAr} ({t.amount} {t.currency})
                    </p>
                    <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                      {t.billingCycle} · {t.paymentMethod} · {t.createdAt.slice(0, 10)} {t.handledBy ? `· بواسطة ${t.handledBy}` : ''}
                    </p>
                    {t.note && <p className="text-xs font-bold text-[#1899D6] dark:text-[#7AD7FF]">{t.note}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-black ${
                        t.status === 'approved'
                          ? 'bg-[#D7FFB8] text-[#3B7600] dark:bg-[#193312] dark:text-[#9CFF57]'
                          : t.status === 'pending'
                            ? 'bg-[#FFF5CC] text-[#8A5A00] dark:bg-[#3A2E10] dark:text-[#FFD966]'
                            : 'bg-[#FFDFE0] text-[#A81E1E] dark:bg-[#3A171A] dark:text-[#FF9E9E]'
                      }`}
                    >
                      {t.status === 'approved' ? 'معتمد' : t.status === 'pending' ? 'معلّق' : t.status === 'rejected' ? 'مرفوض' : 'مسترد'}
                    </span>
                    {t.status === 'pending' && (
                      <>
                        <Button3D variant="primary" size="sm" onClick={() => void handleTxStatus(t.id, 'approved')}>
                          اعتماد
                        </Button3D>
                        <Button3D variant="danger" size="sm" onClick={() => void handleTxStatus(t.id, 'rejected')}>
                          رفض
                        </Button3D>
                      </>
                    )}
                    {t.status === 'approved' && (
                      <Button3D variant="secondary" size="sm" onClick={() => void handleTxStatus(t.id, 'refunded')}>
                        استرداد
                      </Button3D>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. SITE CONTROLS */}
      {tab === 'site' && siteConfig && (
        <Card className="space-y-4">
          <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">التحكم الكامل في إعدادات الموقع</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-extrabold">
              <span>اسم الموقع</span>
              <input
                type="text"
                value={siteConfig.siteName}
                onChange={(e) => setSiteConfig({ ...siteConfig, siteName: e.target.value })}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2.5 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </label>
            <label className="space-y-1 text-xs font-extrabold">
              <span>الشعار / الوصف المختصر</span>
              <input
                type="text"
                value={siteConfig.tagline}
                onChange={(e) => setSiteConfig({ ...siteConfig, tagline: e.target.value })}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2.5 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </label>
            <label className="space-y-1 text-xs font-extrabold">
              <span>العملة الافتراضية</span>
              <input
                type="text"
                value={siteConfig.defaultCurrency}
                onChange={(e) => setSiteConfig({ ...siteConfig, defaultCurrency: e.target.value })}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2.5 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </label>
            <label className="space-y-1 text-xs font-extrabold">
              <span>الخطة الافتراضية للمسجلين الجدد</span>
              <select
                value={siteConfig.defaultPlanId}
                onChange={(e) => setSiteConfig({ ...siteConfig, defaultPlanId: e.target.value })}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2.5 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>{p.nameAr}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs font-extrabold sm:col-span-2">
              <span>شريط إعلان أعلى الموقع</span>
              <input
                type="text"
                value={siteConfig.announcementAr}
                onChange={(e) => setSiteConfig({ ...siteConfig, announcementAr: e.target.value })}
                placeholder="مثال: عرض خاص هذا الأسبوع على الباقة اللامحدودة!"
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2.5 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </label>
            <label className="space-y-1 text-xs font-extrabold sm:col-span-2">
              <span>رسالة وضع الصيانة</span>
              <input
                type="text"
                value={siteConfig.maintenanceMessageAr}
                onChange={(e) => setSiteConfig({ ...siteConfig, maintenanceMessageAr: e.target.value })}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2.5 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-5 pt-2 text-sm font-bold">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={siteConfig.announcementActive}
                onChange={(e) => setSiteConfig({ ...siteConfig, announcementActive: e.target.checked })}
                className="h-4 w-4 accent-[#1CB0F6]"
              />
              تفعيل شريط الإعلان
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={siteConfig.registrationOpen}
                onChange={(e) => setSiteConfig({ ...siteConfig, registrationOpen: e.target.checked })}
                className="h-4 w-4 accent-[#58CC02]"
              />
              فتح تسجيل المستخدمين الجدد
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={siteConfig.maintenanceMode}
                onChange={(e) => setSiteConfig({ ...siteConfig, maintenanceMode: e.target.checked })}
                className="h-4 w-4 accent-[#FF4B4B]"
              />
              تفعيل وضع الصيانة (لا يُغلق على الأدمن)
            </label>
          </div>

          <div className="flex justify-end">
            <Button3D variant="primary" onClick={() => void handleSaveSiteConfig()} disabled={savingSite}>
              <Save className="h-4 w-4" />
              حفظ إعدادات الموقع
            </Button3D>
          </div>
        </Card>
      )}

      {/* 6. AI STATUS, TEST, DIAGNOSTICS & AUTO-FIX */}
      {tab === 'ai' && siteConfig && (
        <div className="space-y-5">
          {/* Secure Key Status Card (No Raw API Key Input for Security) */}
          <Card className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-[#1CB0F6]" />
                  <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">
                    حالة مفتاح الذكاء الاصطناعي (حماية خادم كاملة)
                  </h2>
                </div>
                <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8] leading-relaxed">
                  لحماية مفتاحك من السرقة، يُحفظ المفتاح حصريًا في بيئة الخادم (<strong>GEMINI_API_KEY</strong> أو <strong>gemini_api</strong>) ولا يظهر أبدًا داخل المتصفح.
                </p>
              </div>
              <span
                className={`rounded-xl px-3 py-1.5 text-xs font-black ${
                  aiConfigured
                    ? 'bg-[#D7FFB8] text-[#3B7600] dark:bg-[#193312] dark:text-[#9CFF57]'
                    : 'bg-[#FFDFE0] text-[#A81E1E] dark:bg-[#3A171A] dark:text-[#FF9E9E]'
                }`}
              >
                {aiConfigured ? `مفعّل عبر ${aiKeySource} ✅` : 'غير مضبوط بعد ⚠️'}
              </span>
            </div>

            {!aiConfigured && (
              <div className="rounded-xl border-2 border-[#FFC800] bg-[#FFF8DB] p-3.5 text-xs font-bold text-[#7A5000] dark:bg-[#3A2E10] dark:text-[#FFD966] space-y-1">
                <p>لتفعيل المفتاح بأمان:</p>
                <p>1) على Vercel: ادخل Settings ← Environment Variables ← أضف Key باسم <strong>GEMINI_API_KEY</strong> أو <strong>gemini_api</strong> ثم Value بمفتاحك ← ثم اعمل <strong>Redeploy</strong>.</p>
                <p>2) هنا في بيئة التطوير: أضفه من لوحة Secrets باسم <strong>GEMINI_API_KEY</strong>.</p>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="inline-flex items-center gap-2 text-xs font-black cursor-pointer">
                <input
                  type="checkbox"
                  checked={siteConfig.aiEnabled}
                  onChange={(e) => setSiteConfig({ ...siteConfig, aiEnabled: e.target.checked })}
                  className="h-4 w-4 accent-[#58CC02]"
                />
                تشغيل AI عالميًا
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-black cursor-pointer">
                <input
                  type="checkbox"
                  checked={siteConfig.aiOfflineFallback}
                  onChange={(e) => setSiteConfig({ ...siteConfig, aiOfflineFallback: e.target.checked })}
                  className="h-4 w-4 accent-[#1CB0F6]"
                />
                التبديل المحلي التلقائي عند الانقطاع
              </label>
              <select
                value={siteConfig.aiThinkingLevel}
                onChange={(e) => setSiteConfig({ ...siteConfig, aiThinkingLevel: e.target.value as 'low' | 'medium' })}
                className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-1.5 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              >
                <option value="low">سرعة استجابة عالية (موصى به)</option>
                <option value="medium">تحليل أعمق (أبطأ قليلًا)</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button3D variant="accent" size="sm" onClick={() => void handleTestAi()} disabled={testingAi}>
                {testingAi ? <Loader2 className="h-4 w-4 animate-spin" /> : <Activity className="h-4 w-4" />}
                اختبار اتصال الذكاء الاصطناعي الآن
              </Button3D>
              <Button3D variant="primary" size="sm" onClick={() => void handleSaveSiteConfig()} disabled={savingSite}>
                <Save className="h-4 w-4" />
                حفظ إعدادات AI
              </Button3D>
            </div>

            {aiTestResult && (
              <div
                className={`rounded-xl border-2 p-3 text-xs font-bold space-y-1 ${
                  aiTestResult.ok
                    ? 'border-[#58CC02] bg-[#EFFFDF] text-[#3B7600] dark:bg-[#193312] dark:text-[#9CFF57]'
                    : 'border-[#FF4B4B] bg-[#FFDFE0] text-[#A81E1E] dark:bg-[#3A171A] dark:text-[#FF9E9E]'
                }`}
              >
                <p>{aiTestResult.messageAr}</p>
                <p className="tabular-nums">زمن الاستجابة: {aiTestResult.latencyMs}ms</p>
                {aiTestResult.rawError && <p className="font-en break-all opacity-90">{aiTestResult.rawError}</p>}
              </div>
            )}
          </Card>

          {/* System Diagnostics Checks */}
          <Card className="space-y-3">
            <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">نتائج الفحص التلقائي للموقع</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {checks.map((c) => (
                <div
                  key={c.id}
                  className="flex items-start gap-3 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 dark:border-[#37464F] dark:bg-[#131F24]"
                >
                  {c.status === 'ok' ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#58CC02]" />
                  ) : c.status === 'warn' ? (
                    <AlertTriangle className="h-5 w-5 shrink-0 text-[#FF9600]" />
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-[#FF4B4B]" />
                  )}
                  <div>
                    <p className="text-sm font-black text-[#3C3C3C] dark:text-white">{c.titleAr}</p>
                    <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{c.detailAr}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* AI Problem Explainer & Self-Repair */}
          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#CE82FF]" />
              <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">
                تحليل المشاكل بالذكاء الاصطناعي والإصلاح التلقائي
              </h2>
            </div>
            <textarea
              rows={2}
              value={customIssue}
              onChange={(e) => setCustomIssue(e.target.value)}
              placeholder="اكتب أي مشكلة تواجهك في الموقع ليقوم الذكاء الاصطناعي بشرحها وتحليلها واقتراح الإصلاح التلقائي (اختياري)..."
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
            />
            <div className="flex flex-wrap gap-2">
              <Button3D variant="premium" size="sm" onClick={() => void handleAnalyze()} disabled={analyzing}>
                {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                تحليل وشرح المشاكل بالذكاء الاصطناعي
              </Button3D>
              <Button3D variant="primary" size="sm" onClick={() => void handleAutoFix()} disabled={fixing}>
                {fixing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wrench className="h-4 w-4" />}
                إصلاح تلقائي شامل الآن
              </Button3D>
            </div>

            {analysis && (
              <div className="space-y-3 rounded-2xl border-2 border-[#CE82FF] bg-[#FBF5FF] p-4 dark:bg-[#2F1E3F]">
                <p className="text-sm font-black text-[#7A35B0] dark:text-[#DDA8FF]">السبب الجذري: {analysis.rootCauseAr}</p>
                <p className="text-xs font-bold leading-6 text-[#3C3C3C] dark:text-white">{analysis.explanationAr}</p>
                {analysis.recommendedActions.length > 0 && (
                  <ul className="space-y-1 text-xs font-bold text-[#3C3C3C] dark:text-white">
                    {analysis.recommendedActions.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                )}
                {analysis.autoFixActions.length > 0 && (
                  <Button3D
                    variant="primary"
                    size="sm"
                    disabled={fixing}
                    onClick={() => void handleAutoFix(analysis.autoFixActions)}
                  >
                    <Wrench className="h-4 w-4" />
                    تطبيق الإصلاحات المقترحة تلقائيًا ({analysis.autoFixActions.length})
                  </Button3D>
                )}
              </div>
            )}

            {fixResults.length > 0 && (
              <div className="rounded-xl border-2 border-[#58CC02] bg-[#EFFFDF] p-3 text-xs font-bold text-[#3B7600] dark:bg-[#193312] dark:text-[#9CFF57] space-y-1">
                <p className="font-black">الإصلاحات التي تم تطبيقها بنجاح:</p>
                {fixResults.map((r, i) => (
                  <p key={i}>✓ {r}</p>
                ))}
              </div>
            )}
          </Card>

          {/* Runtime Error Logs */}
          <Card className="space-y-3">
            <h3 className="font-black text-[#3C3C3C] dark:text-white">سجل الأخطاء المرصودة ({errorLogs.length})</h3>
            {errorLogs.length === 0 ? (
              <p className="text-xs font-bold text-[#58A700] dark:text-[#9CFF57]">لا توجد أخطاء مسجلة حاليًا — الموقع يعمل بسلاسة!</p>
            ) : (
              <div className="space-y-2">
                {errorLogs.slice(0, 15).map((err) => (
                  <div key={err.id} className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 text-xs dark:border-[#37464F] dark:bg-[#131F24] space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-black text-[#D33131] dark:text-[#FF9E9E]">[{err.source}] {err.route}</span>
                      <span className={err.resolved ? 'font-black text-[#58A700] dark:text-[#9CFF57]' : 'font-black text-[#FF9600]'}>
                        {err.resolved ? 'تم الإصلاح ✓' : 'مفتوح'}
                      </span>
                    </div>
                    <p className="font-en font-bold text-[#3C3C3C] dark:text-white break-all">{err.message}</p>
                    {err.aiAnalysis?.explanationAr && (
                      <p className="rounded-lg bg-white p-2 font-bold text-[#3C3C3C] dark:bg-[#1A2B32] dark:text-[#DDA8FF]">
                        تحليل AI: {err.aiAnalysis.explanationAr}
                      </p>
                    )}
                    {!err.resolved && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Button3D variant="premium" size="sm" onClick={() => void handleAnalyze(err.id)} disabled={analyzing}>
                          اشرح هذا الخطأ بـ AI
                        </Button3D>
                        <Button3D variant="primary" size="sm" onClick={() => void handleAutoFix(['clear_resolved_errors', 'repair_site_config', 'enable_offline_fallback'], err.id)} disabled={fixing}>
                          أصلح تلقائيًا
                        </Button3D>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* 7. 100+ ADVANCED PLATFORM SUITE */}
      {tab === 'suite' && (
        <AdminSuitePanel
          users={users}
          onRefreshUsers={() => void loadAll()}
          onToast={onToast}
        />
      )}

      {/* Edit User & Accountant Permissions Modal */}
      <Modal
        open={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title={editingUser ? `إدارة الحساب: @${editingUser.username}` : ''}
        maxWidthClass="max-w-xl"
      >
        {editingUser && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-extrabold">
                <span>الاسم الظاهر</span>
                <input
                  type="text"
                  value={editingUser.displayName}
                  onChange={(e) => setEditingUser({ ...editingUser, displayName: e.target.value })}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </label>
              <label className="space-y-1 text-xs font-extrabold">
                <span>الدور</span>
                <select
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as PlatformUser['role'] })}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                >
                  <option value="user">مستخدم عادي</option>
                  <option value="accountant">محاسب</option>
                  <option value="admin">أدمن</option>
                </select>
              </label>
              <label className="space-y-1 text-xs font-extrabold">
                <span>الباقة</span>
                <select
                  value={editingUser.planId}
                  onChange={(e) => setEditingUser({ ...editingUser, planId: e.target.value })}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>{p.nameAr}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 text-xs font-extrabold">
                <span>الحالة</span>
                <select
                  value={editingUser.status}
                  onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value as 'active' | 'suspended' })}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                >
                  <option value="active">نشط</option>
                  <option value="suspended">موقوف</option>
                </select>
              </label>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-black cursor-pointer">
              <input
                type="checkbox"
                checked={editingUser.unlimited || editingUser.role === 'admin'}
                disabled={editingUser.role === 'admin'}
                onChange={(e) => setEditingUser({ ...editingUser, unlimited: e.target.checked })}
                className="h-4 w-4 accent-[#58CC02]"
              />
              منح إمكانيات غير محدودة ∞
            </label>

            {editingUser.role === 'accountant' && (
              <div className="space-y-2 rounded-xl border-2 border-[#CE82FF] bg-[#FBF5FF] p-3.5 dark:bg-[#2F1E3F]">
                <p className="text-xs font-black text-[#7A35B0] dark:text-[#DDA8FF]">صلاحيات المحاسب التفصيلية:</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {PERMISSION_LABELS.map((perm) => (
                    <label key={perm.key} className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingUser.permissions?.[perm.key])}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            permissions: {
                              ...editingUser.permissions,
                              [perm.key]: e.target.checked,
                            } as AccountantPermissions,
                          })
                        }
                        className="h-4 w-4 accent-[#CE82FF]"
                      />
                      {perm.labelAr}
                    </label>
                  ))}
                </div>
              </div>
            )}

            <label className="block space-y-1 text-xs font-extrabold">
              <span>إعادة تعيين كلمة المرور (اختياري)</span>
              <input
                dir="ltr"
                type="password"
                value={resetPassValue}
                onChange={(e) => setResetPassValue(e.target.value)}
                placeholder="اتركه فارغًا إن لم ترد التغيير"
                className="font-en w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </label>

            <div className="flex justify-end gap-2">
              <Button3D variant="secondary" size="sm" onClick={() => setEditingUser(null)}>إلغاء</Button3D>
              <Button3D variant="primary" size="sm" onClick={() => void handleSaveUser()}>حفظ التعديلات</Button3D>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit/Create Plan Modal */}
      <Modal
        open={Boolean(editingPlan)}
        onClose={() => setEditingPlan(null)}
        title={isNewPlan ? 'إنشاء خطة جديدة' : 'تعديل الخطة والسعر'}
        maxWidthClass="max-w-lg"
      >
        {editingPlan && (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              {isNewPlan && (
                <label className="space-y-1 text-xs font-extrabold">
                  <span>المعرّف (إنجليزي)</span>
                  <input
                    dir="ltr"
                    type="text"
                    value={editingPlan.id || ''}
                    onChange={(e) => setEditingPlan({ ...editingPlan, id: e.target.value })}
                    placeholder="gold_plan"
                    className="font-en w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                  />
                </label>
              )}
              <label className="space-y-1 text-xs font-extrabold">
                <span>اسم الخطة</span>
                <input
                  type="text"
                  value={editingPlan.nameAr || ''}
                  onChange={(e) => setEditingPlan({ ...editingPlan, nameAr: e.target.value })}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </label>
              <label className="space-y-1 text-xs font-extrabold">
                <span>السعر الشهري</span>
                <input
                  type="number"
                  value={editingPlan.priceMonthly ?? 0}
                  onChange={(e) => setEditingPlan({ ...editingPlan, priceMonthly: Number(e.target.value) })}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </label>
              <label className="space-y-1 text-xs font-extrabold">
                <span>السعر السنوي</span>
                <input
                  type="number"
                  value={editingPlan.priceYearly ?? 0}
                  onChange={(e) => setEditingPlan({ ...editingPlan, priceYearly: Number(e.target.value) })}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </label>
              <label className="space-y-1 text-xs font-extrabold">
                <span>حد الذكاء الاصطناعي اليومي (-1 = بلا حدود)</span>
                <input
                  type="number"
                  value={editingPlan.dailyAiLimit ?? 15}
                  onChange={(e) => setEditingPlan({ ...editingPlan, dailyAiLimit: Number(e.target.value) })}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </label>
              <label className="space-y-1 text-xs font-extrabold">
                <span>حد المراحل اللانهائية (-1 = بلا حدود)</span>
                <input
                  type="number"
                  value={editingPlan.endlessStagesLimit ?? 10}
                  onChange={(e) => setEditingPlan({ ...editingPlan, endlessStagesLimit: Number(e.target.value) })}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </label>
              <label className="space-y-1 text-xs font-extrabold">
                <span>شارة مختصرة</span>
                <input
                  type="text"
                  value={editingPlan.badgeAr || ''}
                  onChange={(e) => setEditingPlan({ ...editingPlan, badgeAr: e.target.value })}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </label>
              <label className="space-y-1 text-xs font-extrabold">
                <span>العملة</span>
                <input
                  type="text"
                  value={editingPlan.currency || 'EGP'}
                  onChange={(e) => setEditingPlan({ ...editingPlan, currency: e.target.value })}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </label>
            </div>
            <label className="block space-y-1 text-xs font-extrabold">
              <span>الوصف</span>
              <input
                type="text"
                value={editingPlan.descriptionAr || ''}
                onChange={(e) => setEditingPlan({ ...editingPlan, descriptionAr: e.target.value })}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </label>
            <label className="block space-y-1 text-xs font-extrabold">
              <span>المميزات (ميزة في كل سطر)</span>
              <textarea
                rows={4}
                value={planFeaturesText}
                onChange={(e) => setPlanFeaturesText(e.target.value)}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </label>
            <div className="flex flex-wrap gap-4 text-xs font-bold">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingPlan.active !== false}
                  onChange={(e) => setEditingPlan({ ...editingPlan, active: e.target.checked })}
                />
                نشطة ومتاحة للعرض
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingPlan.highlighted)}
                  onChange={(e) => setEditingPlan({ ...editingPlan, highlighted: e.target.checked })}
                />
                تمييز الخطة
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Button3D variant="secondary" size="sm" onClick={() => setEditingPlan(null)}>إلغاء</Button3D>
              <Button3D variant="primary" size="sm" onClick={() => void handleSavePlan()}>حفظ الخطة</Button3D>
            </div>
          </div>
        )}
      </Modal>

      {/* New Transaction Modal */}
      <Modal open={newTxOpen} onClose={() => setNewTxOpen(false)} title="إضافة فاتورة / دفعة جديدة">
        <div className="space-y-3">
          <input
            type="text"
            placeholder="اسم المستخدم (username)"
            value={newTxForm.username}
            onChange={(e) => setNewTxForm({ ...newTxForm, username: e.target.value })}
            className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
          />
          <select
            value={newTxForm.planId}
            onChange={(e) => {
              const found = plans.find((p) => p.id === e.target.value);
              setNewTxForm({ ...newTxForm, planId: e.target.value, amount: found?.priceMonthly ?? newTxForm.amount });
            }}
            className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
          >
            {plans.map((p) => (
              <option key={p.id} value={p.id}>{p.nameAr}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="المبلغ"
            value={newTxForm.amount}
            onChange={(e) => setNewTxForm({ ...newTxForm, amount: Number(e.target.value) })}
            className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
          />
          <input
            type="text"
            placeholder="طريقة الدفع (cash / transfer / card)"
            value={newTxForm.paymentMethod}
            onChange={(e) => setNewTxForm({ ...newTxForm, paymentMethod: e.target.value })}
            className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
          />
          <input
            type="text"
            placeholder="ملاحظة"
            value={newTxForm.note}
            onChange={(e) => setNewTxForm({ ...newTxForm, note: e.target.value })}
            className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
          />
          <div className="flex justify-end gap-2">
            <Button3D variant="secondary" size="sm" onClick={() => setNewTxOpen(false)}>إلغاء</Button3D>
            <Button3D variant="primary" size="sm" onClick={() => void handleCreateTx()}>حفظ الفاتورة</Button3D>
          </div>
        </div>
      </Modal>
    </div>
  );
};
