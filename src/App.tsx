import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import {
  Home,
  RotateCcw,
  Mic,
  BookOpen,
  BarChart3,
  Users,
  Settings,
  Brain,
  Bot,
  Compass,
  Globe2,
  LayoutGrid,
  Moon,
  Sun,
  Infinity as InfinityIcon,
} from 'lucide-react';
import { DuoMascot } from '@/src/components/mascot/DuoMascot';
import { GemBadge, InfiniteHeart, StreakFlame, XPBadge } from '@/src/components/indicators/Indicators';
import { ToastStack, type ToastItem } from '@/src/components/ui/Toast';
import { OfflineIndicator, PWAInstallButton } from '@/src/components/ui/PWAControls';
import { useUserStore } from '@/src/stores/userStore';
import { useLabStore } from '@/src/stores/labStore';
import { HomeScreen } from '@/src/screens/HomeScreen';
import { LessonScreen } from '@/src/screens/LessonScreen';
import { SmartReviewScreen } from '@/src/screens/SmartReviewScreen';
import { TutorScreen } from '@/src/screens/TutorScreen';
import { StoriesAndLabScreen } from '@/src/screens/StoriesAndLabScreen';
import { AnalyticsScreen } from '@/src/screens/AnalyticsScreen';
import { CommunityScreen } from '@/src/screens/CommunityScreen';
import { SettingsScreen } from '@/src/screens/SettingsScreen';
import { NeuroScreen } from '@/src/screens/NeuroScreen';
import { AgentsScreen } from '@/src/screens/AgentsScreen';
import { ImmersiveScreen } from '@/src/screens/ImmersiveScreen';
import { CultureContentScreen } from '@/src/screens/CultureContentScreen';
import { EnterprisePersonalizeScreen } from '@/src/screens/EnterprisePersonalizeScreen';
import { EndlessScreen } from '@/src/screens/EndlessScreen';

const NAV_ITEMS = [
  { to: '/', label: 'المسار', icon: Home, color: '#58CC02' },
  { to: '/endless', label: 'مراحل بلا نهاية ∞', icon: InfinityIcon, color: '#FF9600' },
  { to: '/review', label: 'المراجعة', icon: RotateCcw, color: '#FF9600' },
  { to: '/tutor', label: 'المعلم', icon: Mic, color: '#1CB0F6' },
  { to: '/neuro', label: 'الأعصاب', icon: Brain, color: '#CE82FF' },
  { to: '/agents', label: 'الوكلاء والكتابة', icon: Bot, color: '#1CB0F6' },
  { to: '/immersive', label: 'AR/VR والصحة', icon: Compass, color: '#58CC02' },
  { to: '/culture', label: 'الثقافة والمحتوى', icon: Globe2, color: '#FF9600' },
  { to: '/stories', label: 'القصص والقاموس', icon: BookOpen, color: '#CE82FF' },
  { to: '/analytics', label: 'التقدم', icon: BarChart3, color: '#FFC800' },
  { to: '/community', label: 'المجتمع', icon: Users, color: '#FF4B4B' },
  { to: '/hub', label: '100 ميزة والفرق', icon: LayoutGrid, color: '#58CC02' },
  { to: '/settings', label: 'الإعدادات', icon: Settings, color: '#777777' },
];

const MOBILE_NAV = [
  NAV_ITEMS[0],
  NAV_ITEMS[1],
  NAV_ITEMS[3],
  NAV_ITEMS[5],
  NAV_ITEMS[11],
];

const AppShell: React.FC = () => {
  const location = useLocation();
  const isLesson = location.pathname.startsWith('/lesson/');
  const { streak, xp, gems, settings } = useUserStore();
  const { theme, toggleTheme } = useLabStore();
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Apply light/dark theme class to <html> and meta theme-color
  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#131F24' : '#58CC02');
  }, [theme]);

  const pushToast = useCallback((message: string, kind: 'success' | 'error' | 'info' = 'info') => {
    const id = `t-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, kind }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  useEffect(() => {
    if (!settings.breakReminderEnabled) return;
    const timer = setInterval(() => {
      pushToast('مرّت 20 دقيقة من التركيز الرائع! خذ نفسًا عميقًا واشرب رشفة ماء.', 'info');
    }, 20 * 60 * 1000);
    return () => clearInterval(timer);
  }, [settings.breakReminderEnabled, pushToast]);

  if (isLesson) {
    return (
      <div className="min-h-screen bg-white text-[#3C3C3C] dark:bg-[#131F24] dark:text-white">
        <Routes>
          <Route path="/lesson/:unitId" element={<LessonScreen />} />
        </Routes>
        <ToastStack toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
        <OfflineIndicator />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#3C3C3C] dark:bg-[#131F24] dark:text-white">
      {/* Desktop Right Sidebar (RTL) */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:right-0 lg:z-30 lg:flex lg:w-[252px] lg:flex-col lg:border-l-2 lg:border-[#E5E5E5] lg:bg-white lg:px-3.5 lg:py-5 dark:lg:border-[#37464F] dark:lg:bg-[#131F24]">
        <div className="mb-5 flex items-center gap-2.5 px-2">
          <DuoMascot mood="idle" size={42} />
          <span className="text-2xl font-black tracking-tight text-[#58CC02] whitespace-nowrap">
            دو-عربي
          </span>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto pl-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-[14px] font-extrabold transition-colors whitespace-nowrap',
                    isActive
                      ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#1C3A4A] dark:text-[#9CE0FF]'
                      : 'border-transparent text-[#777777] hover:bg-[#F7F7F7] hover:text-[#3C3C3C] dark:text-[#EEF4F8] dark:hover:bg-[#1A2B32] dark:hover:text-white',
                  ].join(' ')
                }
              >
                <Icon className="h-5 w-5 shrink-0" style={{ color: item.color }} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-3 space-y-2 border-t-2 border-[#E5E5E5] pt-3 dark:border-[#37464F]">
          <PWAInstallButton />
          <p className="px-2 text-[11px] font-bold text-[#AFAFAF] dark:text-[#E5EFF4]">
            مجاني 100% · دون تسجيل
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pr-[252px]">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b-2 border-[#E5E5E5] bg-white/95 px-4 backdrop-blur-sm lg:px-8 dark:border-[#37464F] dark:bg-[#131F24]/95">
          <div className="flex items-center gap-2 lg:hidden">
            <DuoMascot mood="idle" size={30} />
            <span className="text-lg font-black text-[#58CC02] whitespace-nowrap">دو-عربي</span>
          </div>

          <div className="hidden text-sm font-extrabold text-[#777777] lg:block dark:text-[#EEF4F8]">
            تعلّم الإنجليزية للناطقين بالعربية
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <StreakFlame count={streak} compact />
            <XPBadge xp={xp} compact />
            <div className="hidden sm:block">
              <GemBadge gems={gems} compact />
            </div>
            <InfiniteHeart compact />

            {/* Light / Dark Mode Switch */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'}
              title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
              className="btn-3d flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#26343B] dark:bg-[#1A2B32] dark:text-[#FFC800]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <NavLink
              to="/settings"
              aria-label="الإعدادات"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#777777] hover:bg-[#F7F7F7] lg:hidden dark:text-[#EEF4F8] dark:hover:bg-[#1A2B32]"
            >
              <Settings className="h-5 w-5" />
            </NavLink>
          </div>
        </header>

        <main className="mx-auto max-w-[1180px] px-4 pb-24 pt-5 lg:px-8 lg:pb-10 lg:pt-6">
          <Routes>
            <Route path="/" element={<HomeScreen onToast={pushToast} />} />
            <Route path="/endless" element={<EndlessScreen onToast={pushToast} />} />
            <Route path="/review" element={<SmartReviewScreen onToast={pushToast} />} />
            <Route path="/tutor" element={<TutorScreen onToast={pushToast} />} />
            <Route path="/neuro" element={<NeuroScreen onToast={pushToast} />} />
            <Route path="/agents" element={<AgentsScreen onToast={pushToast} />} />
            <Route path="/immersive" element={<ImmersiveScreen onToast={pushToast} />} />
            <Route path="/culture" element={<CultureContentScreen />} />
            <Route path="/stories" element={<StoriesAndLabScreen onToast={pushToast} />} />
            <Route path="/analytics" element={<AnalyticsScreen onToast={pushToast} />} />
            <Route path="/community" element={<CommunityScreen onToast={pushToast} />} />
            <Route path="/hub" element={<EnterprisePersonalizeScreen onToast={pushToast} />} />
            <Route path="/settings" element={<SettingsScreen onToast={pushToast} />} />
          </Routes>
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 grid h-16 grid-cols-5 items-center border-t-2 border-[#E5E5E5] bg-white/95 px-2 backdrop-blur-sm lg:hidden dark:border-[#37464F] dark:bg-[#131F24]/95">
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-extrabold ${
                  isActive ? 'text-[#1899D6] dark:text-[#7AD7FF]' : 'text-[#AFAFAF] dark:text-[#E5EFF4]'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <ToastStack toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
      <OfflineIndicator />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
