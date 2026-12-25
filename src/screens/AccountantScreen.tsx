import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Receipt,
  Users,
  CreditCard,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Plus,
  Download,
  RefreshCw,
  Search,
  Lock,
  Loader2,
  ShieldCheck,
  Infinity as InfinityIcon,
  Save,
} from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card } from '@/src/components/ui/Card';
import { Modal } from '@/src/components/ui/Overlay';
import { UserAvatar } from '@/src/components/ui/UserAvatar';
import {
  platformApi,
  PERMISSION_LABELS,
  type AccountantPermissions,
  type PlatformUser,
  type PlanRecord,
  type TransactionRecord,
} from '@/src/lib/api/platform';
import { useAuthStore } from '@/src/stores/authStore';

type AccTab = 'overview' | 'transactions' | 'users' | 'plans';

const STATUS_LABELS: Record<TransactionRecord['status'], string> = {
  pending: 'قيد المراجعة',
  approved: 'مقبولة',
  rejected: 'مرفوضة',
  refunded: 'مستردة',
};

const STATUS_BADGE: Record<TransactionRecord['status'], string> = {
  pending: 'border-[#FFC800] bg-[#FFF8D6] text-[#8A6A00] dark:bg-[#3A3012] dark:text-[#FFE066]',
  approved: 'border-[#58CC02] bg-[#E8F9DA] text-[#3B8700] dark:bg-[#193514] dark:text-[#9CF55B]',
  rejected: 'border-[#FF4B4B] bg-[#FFE5E5] text-[#B81F1F] dark:bg-[#3D1A1A] dark:text-[#FF9E9E]',
  refunded: 'border-[#CE82FF] bg-[#F4E6FF] text-[#7D2EB8] dark:bg-[#2F1E3F] dark:text-[#E5BDFF]',
};

const CYCLE_LABELS: Record<TransactionRecord['billingCycle'], string> = {
  monthly: 'شهري',
  yearly: 'سنوي',
  one_time: 'دفعة واحدة',
};

function csvSafeCell(value: unknown): string {
  const s = String(value ?? '').replace(/"/g, '""');
  const neutralized = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${neutralized}"`;
}

export const AccountantScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const { user: currentUser, setPlans: syncPlans } = useAuthStore();
  const isAdmin = currentUser?.role === 'admin';

  const can = useCallback(
    (perm: keyof AccountantPermissions) => isAdmin || Boolean(currentUser?.permissions?.[perm]),
    [isAdmin, currentUser]
  );

  const [tab, setTab] = useState<AccTab>('overview');
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [summary, setSummary] = useState({
    totalRevenue: 0,
    pendingRevenue: 0,
    approvedCount: 0,
    pendingCount: 0,
    currency: 'EGP',
  });
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [plans, setPlans] = useState<PlanRecord[]>([]);

  const [txFilter, setTxFilter] = useState<'all' | TransactionRecord['status']>('all');
  const [txSearch, setTxSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [actingTxId, setActingTxId] = useState<string | null>(null);
  const [savingUserId, setSavingUserId] = useState<string | null>(null);

  const [newTxOpen, setNewTxOpen] = useState(false);
  const [newTx, setNewTx] = useState({
    username: '',
    planId: 'pro',
    amount: 99,
    billingCycle: 'monthly' as TransactionRecord['billingCycle'],
    status: 'approved' as TransactionRecord['status'],
    paymentMethod: 'تحويل بنكي',
    note: '',
  });
  const [creatingTx, setCreatingTx] = useState(false);

  const [editingPlan, setEditingPlan] = useState<Partial<PlanRecord> | null>(null);
  const [planFeaturesText, setPlanFeaturesText] = useState('');
  const [isNewPlan, setIsNewPlan] = useState(false);
  const [savingPlan, setSavingPlan] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const tasks: Promise<void>[] = [];

      if (can('canViewTransactions') || can('canViewRevenue') || can('canApprovePayments') || can('canCreateInvoices')) {
        tasks.push(
          platformApi
            .getTransactions()
            .then((res) => {
              setTransactions(res.transactions);
              setSummary(res.summary);
            })
            .catch(() => {})
        );
      }

      if (can('canViewUsers') || can('canManageSubscriptions')) {
        tasks.push(
          platformApi
            .getUsers()
            .then((res) => setUsers(res.users))
            .catch(() => {})
        );
      }

      tasks.push(
        platformApi
          .getPlans()
          .then((res) => {
            setPlans(res.plans);
            syncPlans(res.plans.filter((p) => p.active));
          })
          .catch(() => {})
      );

      await Promise.all(tasks);
    } finally {
      setLoading(false);
    }
  }, [can, syncPlans]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredTx = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    return transactions.filter((t) => {
      if (txFilter !== 'all' && t.status !== txFilter) return false;
      if (!q) return true;
      return (
        t.username.toLowerCase().includes(q) ||
        t.planNameAr.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        (t.note || '').toLowerCase().includes(q)
      );
    });
  }, [transactions, txFilter, txSearch]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.username.toLowerCase().includes(q) || (u.displayName || '').toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const handleTxStatus = async (id: string, status: TransactionRecord['status']) => {
    setActingTxId(id);
    try {
      await platformApi.updateTransaction(id, { status });
      onToast(`تم تحديث حالة المعاملة إلى: ${STATUS_LABELS[status]}`, 'success');
      await loadData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تحديث المعاملة.', 'error');
    } finally {
      setActingTxId(null);
    }
  };

  const handleCreateTx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTx.username.trim()) {
      onToast('أدخل اسم المستخدم أولًا.', 'error');
      return;
    }
    setCreatingTx(true);
    try {
      await platformApi.createTransaction({
        username: newTx.username.trim(),
        planId: newTx.planId,
        amount: Number(newTx.amount) || 0,
        billingCycle: newTx.billingCycle,
        status: can('canApprovePayments') ? newTx.status : 'pending',
        paymentMethod: newTx.paymentMethod.trim() || 'يدوي',
        note: newTx.note.trim(),
      });
      onToast('تم إنشاء الفاتورة بنجاح.', 'success');
      setNewTxOpen(false);
      setNewTx({
        username: '',
        planId: plans[1]?.id || plans[0]?.id || 'free',
        amount: plans[1]?.priceMonthly || 99,
        billingCycle: 'monthly',
        status: 'approved',
        paymentMethod: 'تحويل بنكي',
        note: '',
      });
      await loadData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر إنشاء الفاتورة.', 'error');
    } finally {
      setCreatingTx(false);
    }
  };

  const handleUserPlanChange = async (userId: string, planId: string) => {
    setSavingUserId(userId);
    try {
      await platformApi.updateUser(userId, { planId });
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, planId } : u)));
      onToast('تم تحديث باقة المستخدم بنجاح.', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تحديث الباقة.', 'error');
    } finally {
      setSavingUserId(null);
    }
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan?.nameAr?.trim()) {
      onToast('أدخل اسم الباقة.', 'error');
      return;
    }
    setSavingPlan(true);
    try {
      const payload: Partial<PlanRecord> = {
        ...editingPlan,
        priceMonthly: Number(editingPlan.priceMonthly) || 0,
        priceYearly: Number(editingPlan.priceYearly) || 0,
        dailyAiLimit: Number(editingPlan.dailyAiLimit ?? 15),
        endlessStagesLimit: Number(editingPlan.endlessStagesLimit ?? 20),
        features: planFeaturesText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
      };
      if (isNewPlan) {
        await platformApi.createPlan(payload);
        onToast('تمت إضافة الخطة الجديدة.', 'success');
      } else if (editingPlan.id) {
        await platformApi.updatePlan(editingPlan.id, payload);
        onToast('تم تحديث الخطة بنجاح.', 'success');
      }
      setEditingPlan(null);
      await loadData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر حفظ الخطة.', 'error');
    } finally {
      setSavingPlan(false);
    }
  };

  const handleExportCsv = () => {
    if (!can('canExportReports')) {
      onToast('ليست لديك صلاحية تصدير التقارير.', 'error');
      return;
    }
    const headers = ['ID', 'Username', 'Plan', 'Amount', 'Currency', 'Cycle', 'Status', 'Method', 'Note', 'Date'];
    const rows = filteredTx.map((t) =>
      [
        t.id,
        t.username,
        t.planNameAr,
        t.amount,
        t.currency,
        CYCLE_LABELS[t.billingCycle],
        STATUS_LABELS[t.status],
        t.paymentMethod,
        t.note,
        new Date(t.createdAt).toLocaleString('ar-EG'),
      ]
        .map(csvSafeCell)
        .join(',')
    );
    const csv = '\uFEFF' + [headers.map(csvSafeCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `duo-arabi-finance-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('تم تصدير التقرير المالي (CSV).', 'success');
  };

  if (!currentUser || (currentUser.role !== 'accountant' && currentUser.role !== 'admin')) {
    return (
      <Card className="mx-auto max-w-lg py-12 text-center">
        <Lock className="mx-auto mb-3 h-12 w-12 text-[#FF4B4B]" />
        <h2 className="text-xl font-black text-[#3C3C3C] dark:text-white">منطقة مخصصة للمحاسب والإدارة</h2>
        <p className="mt-2 text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
          هذا الحساب لا يملك صلاحية الوصول إلى القسم المالي.
        </p>
      </Card>
    );
  }

  const tabs: { id: AccTab; label: string; icon: React.ComponentType<{ className?: string }>; allowed: boolean }[] = [
    { id: 'overview', label: 'نظرة مالية', icon: TrendingUp, allowed: true },
    {
      id: 'transactions',
      label: 'المعاملات والفواتير',
      icon: Receipt,
      allowed: can('canViewTransactions') || can('canApprovePayments') || can('canCreateInvoices'),
    },
    {
      id: 'users',
      label: 'اشتراكات المستخدمين',
      icon: Users,
      allowed: can('canViewUsers') || can('canManageSubscriptions'),
    },
    { id: 'plans', label: 'الخطط والأسعار', icon: CreditCard, allowed: can('canManagePlans') },
  ];

  const activeTabs = tabs.filter((t) => t.allowed);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#1A2B32]">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1CB0F6] text-white">
            <Calculator className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-white">مساحة المحاسب والمالية</h1>
            <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
              {isAdmin ? 'وصول كامل بصفتك الأدمن' : 'الصلاحيات مخصّصة ومراقبة بواسطة الأدمن'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {can('canExportReports') && (
            <Button3D variant="secondary" size="sm" onClick={handleExportCsv}>
              <Download className="h-4 w-4" />
              تصدير CSV
            </Button3D>
          )}
          <Button3D variant="accent" size="sm" onClick={() => void loadData()} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            تحديث
          </Button3D>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {activeTabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`btn-3d inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold transition-colors ${
                active
                  ? 'border-[#1899D6] bg-[#1CB0F6] text-white'
                  : 'border-[#E5E5E5] bg-white text-[#3C3C3C] hover:bg-[#F7F7F7] dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-white dark:hover:bg-[#223841]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[#1CB0F6]" />
          <span className="font-extrabold text-[#777777] dark:text-white">جارٍ تحميل البيانات المالية...</span>
        </Card>
      ) : (
        <>
          {tab === 'overview' && (
            <div className="space-y-5">
              {can('canViewRevenue') ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Card>
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#777777] dark:text-[#EEF4F8]">
                      <TrendingUp className="h-4 w-4 text-[#58CC02]" />
                      إجمالي الإيرادات المعتمدة
                    </div>
                    <p className="mt-2 text-3xl font-black text-[#58CC02]">
                      {summary.totalRevenue.toLocaleString('ar-EG')}{' '}
                      <span className="text-sm font-extrabold">{summary.currency}</span>
                    </p>
                  </Card>
                  <Card>
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#777777] dark:text-[#EEF4F8]">
                      <Clock className="h-4 w-4 text-[#FF9600]" />
                      دفعات معلّقة
                    </div>
                    <p className="mt-2 text-3xl font-black text-[#FF9600]">
                      {summary.pendingRevenue.toLocaleString('ar-EG')}{' '}
                      <span className="text-sm font-extrabold">{summary.currency}</span>
                    </p>
                  </Card>
                  <Card>
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#777777] dark:text-[#EEF4F8]">
                      <CheckCircle2 className="h-4 w-4 text-[#1CB0F6]" />
                      فواتير مقبولة
                    </div>
                    <p className="mt-2 text-3xl font-black text-[#1CB0F6]">{summary.approvedCount}</p>
                  </Card>
                  <Card>
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#777777] dark:text-[#EEF4F8]">
                      <Receipt className="h-4 w-4 text-[#CE82FF]" />
                      طلبات بانتظار القرار
                    </div>
                    <p className="mt-2 text-3xl font-black text-[#CE82FF]">{summary.pendingCount}</p>
                  </Card>
                </div>
              ) : (
                <Card className="border-[#FFC800] bg-[#FFF8D6] dark:bg-[#2F2811]">
                  <p className="text-sm font-extrabold text-[#8A6A00] dark:text-[#FFE066]">
                    عرض الإيرادات الإجمالية غير مفعّل لهذا الحساب من قبل الأدمن.
                  </p>
                </Card>
              )}

              <Card>
                <div className="mb-3 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[#1CB0F6]" />
                  <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">صلاحياتك المالية الحالية</h2>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {PERMISSION_LABELS.map((item) => {
                    const enabled = can(item.key);
                    return (
                      <div
                        key={item.key}
                        className={`flex items-center justify-between rounded-2xl border-2 px-3.5 py-2.5 text-sm font-bold ${
                          enabled
                            ? 'border-[#58CC02]/40 bg-[#E8F9DA]/60 text-[#3B8700] dark:border-[#58CC02]/50 dark:bg-[#193514] dark:text-[#C4FF94]'
                            : 'border-[#E5E5E5] bg-[#F7F7F7] text-[#AFAFAF] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#B9CBD4]'
                        }`}
                      >
                        <span>{item.labelAr}</span>
                        {enabled ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                        ) : (
                          <Lock className="h-4 w-4 shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          )}

          {tab === 'transactions' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#AFAFAF]" />
                    <input
                      value={txSearch}
                      onChange={(e) => setTxSearch(e.target.value)}
                      placeholder="ابحث باسم المستخدم أو رقم الفاتورة..."
                      className="rounded-xl border-2 border-[#E5E5E5] bg-white py-2 pr-9 pl-3 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                    />
                  </div>
                  <select
                    value={txFilter}
                    onChange={(e) => setTxFilter(e.target.value as 'all' | TransactionRecord['status'])}
                    className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                  >
                    <option value="all">جميع الحالات</option>
                    <option value="pending">قيد المراجعة</option>
                    <option value="approved">مقبولة</option>
                    <option value="rejected">مرفوضة</option>
                    <option value="refunded">مستردة</option>
                  </select>
                </div>
                {can('canCreateInvoices') && (
                  <Button3D
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setNewTx({
                        username: '',
                        planId: plans[1]?.id || plans[0]?.id || 'free',
                        amount: plans[1]?.priceMonthly || 99,
                        billingCycle: 'monthly',
                        status: can('canApprovePayments') ? 'approved' : 'pending',
                        paymentMethod: 'تحويل بنكي',
                        note: '',
                      });
                      setNewTxOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    فاتورة جديدة
                  </Button3D>
                )}
              </div>

              <Card className="overflow-x-auto p-0">
                <table className="w-full min-w-[720px] text-right text-sm">
                  <thead className="border-b-2 border-[#E5E5E5] bg-[#F7F7F7] text-xs font-black text-[#777777] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#EEF4F8]">
                    <tr>
                      <th className="px-4 py-3">المستخدم</th>
                      <th className="px-4 py-3">الباقة</th>
                      <th className="px-4 py-3">المبلغ</th>
                      <th className="px-4 py-3">الدورة</th>
                      <th className="px-4 py-3">الحالة</th>
                      <th className="px-4 py-3">التاريخ</th>
                      {can('canApprovePayments') && <th className="px-4 py-3">إجراء</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5] dark:divide-[#37464F]">
                    {filteredTx.length === 0 ? (
                      <tr>
                        <td
                          colSpan={can('canApprovePayments') ? 7 : 6}
                          className="px-4 py-10 text-center font-bold text-[#777777] dark:text-[#EEF4F8]"
                        >
                          لا توجد معاملات مطابقة حاليًا.
                        </td>
                      </tr>
                    ) : (
                      filteredTx.map((tx) => (
                        <tr key={tx.id} className="hover:bg-[#F7F7F7]/60 dark:hover:bg-[#223841]/40">
                          <td className="px-4 py-3">
                            <p className="font-black text-[#3C3C3C] font-en dark:text-white" dir="ltr">
                              @{tx.username}
                            </p>
                            {tx.note && (
                              <p className="max-w-[180px] truncate text-xs font-bold text-[#777777] dark:text-[#D5E3EB]">
                                {tx.note}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3 font-extrabold text-[#3C3C3C] dark:text-white">{tx.planNameAr}</td>
                          <td className="px-4 py-3 font-black text-[#58CC02]">
                            {tx.amount.toLocaleString('ar-EG')} {tx.currency}
                          </td>
                          <td className="px-4 py-3 font-bold text-[#777777] dark:text-[#EEF4F8]">
                            {CYCLE_LABELS[tx.billingCycle]}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-block rounded-xl border px-2.5 py-1 text-xs font-black ${STATUS_BADGE[tx.status]}`}
                            >
                              {STATUS_LABELS[tx.status]}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                            {new Date(tx.createdAt).toLocaleDateString('ar-EG')}
                          </td>
                          {can('canApprovePayments') && (
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1.5">
                                {actingTxId === tx.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin text-[#1CB0F6]" />
                                ) : (
                                  <>
                                    {tx.status !== 'approved' && (
                                      <button
                                        type="button"
                                        title="قبول وتفعيل الباقة"
                                        onClick={() => void handleTxStatus(tx.id, 'approved')}
                                        className="rounded-lg bg-[#E8F9DA] p-1.5 text-[#3B8700] hover:bg-[#58CC02] hover:text-white dark:bg-[#193514] dark:text-[#9CF55B]"
                                      >
                                        <CheckCircle2 className="h-4 w-4" />
                                      </button>
                                    )}
                                    {tx.status === 'pending' && (
                                      <button
                                        type="button"
                                        title="رفض"
                                        onClick={() => void handleTxStatus(tx.id, 'rejected')}
                                        className="rounded-lg bg-[#FFE5E5] p-1.5 text-[#B81F1F] hover:bg-[#FF4B4B] hover:text-white dark:bg-[#3D1A1A] dark:text-[#FF9E9E]"
                                      >
                                        <XCircle className="h-4 w-4" />
                                      </button>
                                    )}
                                    {tx.status === 'approved' && (
                                      <button
                                        type="button"
                                        title="استرداد"
                                        onClick={() => void handleTxStatus(tx.id, 'refunded')}
                                        className="rounded-lg bg-[#F4E6FF] p-1.5 text-[#7D2EB8] hover:bg-[#CE82FF] hover:text-white dark:bg-[#2F1E3F] dark:text-[#E5BDFF]"
                                      >
                                        <RotateCcw className="h-4 w-4" />
                                      </button>
                                    )}
                                  </>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </Card>
            </div>
          )}

          {tab === 'users' && (
            <div className="space-y-4">
              <div className="relative max-w-sm">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#AFAFAF]" />
                <input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="ابحث عن مستخدم..."
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white py-2 pr-9 pl-3 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {filteredUsers.map((u) => {
                  const userPlan = plans.find((p) => p.id === u.planId);
                  return (
                    <Card key={u.id} className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <UserAvatar avatar={u.avatar} name={u.displayName} size="md" />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-black text-[#3C3C3C] dark:text-white">{u.displayName || u.username}</p>
                            {u.unlimited && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFC800] px-2 py-0.5 text-[10px] font-black text-[#3C3C3C]">
                                <InfinityIcon className="h-3 w-3" /> بلا حدود
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-[#777777] font-en dark:text-[#EEF4F8]" dir="ltr">
                            @{u.username}
                          </p>
                          <p className="text-[11px] font-bold text-[#AFAFAF] dark:text-[#D5E3EB]">
                            استخدام الذكاء اليوم: {u.aiCallsToday}
                          </p>
                        </div>
                      </div>

                      {can('canManageSubscriptions') && u.role !== 'admin' ? (
                        <div className="flex items-center gap-2">
                          <select
                            value={u.planId}
                            disabled={savingUserId === u.id}
                            onChange={(e) => void handleUserPlanChange(u.id, e.target.value)}
                            className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                          >
                            {plans.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.nameAr}
                              </option>
                            ))}
                          </select>
                          {savingUserId === u.id && <Loader2 className="h-4 w-4 animate-spin text-[#1CB0F6]" />}
                        </div>
                      ) : (
                        <span className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-1 text-xs font-black text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white">
                          {userPlan?.nameAr || u.planId}
                        </span>
                      )}
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'plans' && can('canManagePlans') && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Button3D
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setIsNewPlan(true);
                    setEditingPlan({
                      nameAr: '',
                      descriptionAr: '',
                      priceMonthly: 149,
                      priceYearly: 1490,
                      currency: summary.currency || 'EGP',
                      dailyAiLimit: 60,
                      endlessStagesLimit: -1,
                      active: true,
                      highlighted: false,
                      badgeAr: '',
                    });
                    setPlanFeaturesText('');
                  }}
                >
                  <Plus className="h-4 w-4" />
                  إضافة خطة
                </Button3D>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {plans.map((p) => (
                  <Card key={p.id} className="flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-black text-[#3C3C3C] dark:text-white">{p.nameAr}</h3>
                        {p.badgeAr && (
                          <span className="rounded-lg bg-[#FFC800] px-2 py-0.5 text-[10px] font-black text-[#3C3C3C]">
                            {p.badgeAr}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{p.descriptionAr}</p>
                      <p className="mt-3 text-2xl font-black text-[#58CC02]">
                        {p.priceMonthly} {p.currency}
                        <span className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]"> / شهري</span>
                      </p>
                      <p className="text-xs font-bold text-[#777777] dark:text-[#D5E3EB]">
                        السنوي: {p.priceYearly} {p.currency}
                      </p>
                      <ul className="mt-3 space-y-1 text-xs font-bold text-[#3C3C3C] dark:text-[#EEF4F8]">
                        <li>• الذكاء اليومي: {p.dailyAiLimit < 0 ? 'بلا حدود ∞' : p.dailyAiLimit}</li>
                        <li>• المراحل اللانهائية: {p.endlessStagesLimit < 0 ? 'بلا حدود ∞' : p.endlessStagesLimit}</li>
                      </ul>
                    </div>
                    <Button3D
                      variant="secondary"
                      size="sm"
                      fullWidth
                      onClick={() => {
                        setIsNewPlan(false);
                        setEditingPlan({ ...p });
                        setPlanFeaturesText((p.features || []).join('\n'));
                      }}
                    >
                      تعديل السعر والمميزات
                    </Button3D>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* New Invoice Modal */}
      <Modal open={newTxOpen} onClose={() => setNewTxOpen(false)} title="إصدار فاتورة جديدة">
        <form onSubmit={handleCreateTx} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">اسم المستخدم</label>
            <input
              value={newTx.username}
              onChange={(e) => setNewTx((p) => ({ ...p, username: e.target.value }))}
              placeholder="username"
              dir="ltr"
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] font-en outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">الباقة</label>
              <select
                value={newTx.planId}
                onChange={(e) => {
                  const sel = plans.find((x) => x.id === e.target.value);
                  setNewTx((p) => ({
                    ...p,
                    planId: e.target.value,
                    amount: sel ? (p.billingCycle === 'yearly' ? sel.priceYearly : sel.priceMonthly) : p.amount,
                  }));
                }}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nameAr}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">المبلغ</label>
              <input
                type="number"
                min={0}
                value={newTx.amount}
                onChange={(e) => setNewTx((p) => ({ ...p, amount: Number(e.target.value) }))}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">الدورة</label>
              <select
                value={newTx.billingCycle}
                onChange={(e) =>
                  setNewTx((p) => ({ ...p, billingCycle: e.target.value as TransactionRecord['billingCycle'] }))
                }
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              >
                <option value="monthly">شهري</option>
                <option value="yearly">سنوي</option>
                <option value="one_time">دفعة واحدة</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">طريقة الدفع</label>
              <input
                value={newTx.paymentMethod}
                onChange={(e) => setNewTx((p) => ({ ...p, paymentMethod: e.target.value }))}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </div>
          </div>
          {can('canApprovePayments') && (
            <div>
              <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">حالة الدفعة</label>
              <select
                value={newTx.status}
                onChange={(e) => setNewTx((p) => ({ ...p, status: e.target.value as TransactionRecord['status'] }))}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              >
                <option value="approved">مقبولة (وتفعيل الباقة فورًا)</option>
                <option value="pending">قيد المراجعة</option>
              </select>
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">ملاحظة</label>
            <input
              value={newTx.note}
              onChange={(e) => setNewTx((p) => ({ ...p, note: e.target.value }))}
              placeholder="رقم مرجع التحويل أو تفاصيل إضافية"
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <Button3D type="submit" variant="primary" fullWidth disabled={creatingTx}>
              {creatingTx ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              حفظ الفاتورة
            </Button3D>
            <Button3D variant="secondary" onClick={() => setNewTxOpen(false)}>
              إلغاء
            </Button3D>
          </div>
        </form>
      </Modal>

      {/* Edit Plan Modal */}
      <Modal
        open={Boolean(editingPlan)}
        onClose={() => setEditingPlan(null)}
        title={isNewPlan ? 'إضافة خطة جديدة' : 'تعديل الخطة والسعر'}
      >
        {editingPlan && (
          <form onSubmit={handleSavePlan} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">اسم الخطة</label>
              <input
                value={editingPlan.nameAr || ''}
                onChange={(e) => setEditingPlan((p) => ({ ...p, nameAr: e.target.value }))}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">الوصف</label>
              <input
                value={editingPlan.descriptionAr || ''}
                onChange={(e) => setEditingPlan((p) => ({ ...p, descriptionAr: e.target.value }))}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">السعر الشهري</label>
                <input
                  type="number"
                  min={0}
                  value={editingPlan.priceMonthly ?? 0}
                  onChange={(e) => setEditingPlan((p) => ({ ...p, priceMonthly: Number(e.target.value) }))}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">السعر السنوي</label>
                <input
                  type="number"
                  min={0}
                  value={editingPlan.priceYearly ?? 0}
                  onChange={(e) => setEditingPlan((p) => ({ ...p, priceYearly: Number(e.target.value) }))}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">
                  حد الذكاء اليومي (-1 = ∞)
                </label>
                <input
                  type="number"
                  value={editingPlan.dailyAiLimit ?? 15}
                  onChange={(e) => setEditingPlan((p) => ({ ...p, dailyAiLimit: Number(e.target.value) }))}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">
                  حد المراحل (-1 = ∞)
                </label>
                <input
                  type="number"
                  value={editingPlan.endlessStagesLimit ?? 20}
                  onChange={(e) => setEditingPlan((p) => ({ ...p, endlessStagesLimit: Number(e.target.value) }))}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">
                المميزات (ميزة في كل سطر)
              </label>
              <textarea
                rows={4}
                value={planFeaturesText}
                onChange={(e) => setPlanFeaturesText(e.target.value)}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button3D type="submit" variant="primary" fullWidth disabled={savingPlan}>
                {savingPlan ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                حفظ الخطة
              </Button3D>
              <Button3D variant="secondary" onClick={() => setEditingPlan(null)}>
                إلغاء
              </Button3D>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
