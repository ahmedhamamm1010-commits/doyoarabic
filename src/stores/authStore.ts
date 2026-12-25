import { create } from 'zustand';
import {
  platformApi,
  setAuthToken,
  type PlatformUser,
  type PlanRecord,
  type SiteConfig,
} from '@/src/lib/api/platform';

interface AuthState {
  initialized: boolean;
  loading: boolean;
  user: PlatformUser | null;
  hasAdmin: boolean;
  siteConfig: SiteConfig | null;
  plans: PlanRecord[];
  initialize: () => Promise<void>;
  refreshConfig: () => Promise<void>;
  login: (username: string, password: string) => Promise<PlatformUser>;
  register: (username: string, password: string, displayName?: string) => Promise<{ user: PlatformUser; isFirstAdmin: boolean }>;
  logout: () => Promise<void>;
  setUser: (user: PlatformUser | null) => void;
  setSiteConfig: (cfg: SiteConfig) => void;
  setPlans: (plans: PlanRecord[]) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  initialized: false,
  loading: false,
  user: null,
  hasAdmin: true,
  siteConfig: null,
  plans: [],

  initialize: async () => {
    set({ loading: true });
    try {
      const [meRes, pubRes] = await Promise.all([
        platformApi.me().catch(() => ({ user: null, hasAdmin: true, siteConfig: null })),
        platformApi.getPublicConfig().catch(() => null),
      ]);
      set({
        user: meRes.user,
        hasAdmin: pubRes ? pubRes.hasAdmin : meRes.hasAdmin,
        siteConfig: pubRes ? pubRes.siteConfig : meRes.siteConfig,
        plans: pubRes ? pubRes.plans : [],
        initialized: true,
        loading: false,
      });
    } catch {
      set({ initialized: true, loading: false });
    }
  },

  refreshConfig: async () => {
    try {
      const pubRes = await platformApi.getPublicConfig();
      set({
        hasAdmin: pubRes.hasAdmin,
        siteConfig: pubRes.siteConfig,
        plans: pubRes.plans,
      });
    } catch {
      // keep existing config
    }
  },

  login: async (username, password) => {
    const res = await platformApi.login({ username, password });
    setAuthToken(res.token);
    set({ user: res.user, hasAdmin: true });
    return res.user;
  },

  register: async (username, password, displayName) => {
    const res = await platformApi.register({ username, password, displayName });
    setAuthToken(res.token);
    set({ user: res.user, hasAdmin: true });
    return { user: res.user, isFirstAdmin: res.isFirstAdmin };
  },

  logout: async () => {
    await platformApi.logout().catch(() => {});
    setAuthToken('');
    set({ user: null });
  },

  setUser: (user) => set({ user }),
  setSiteConfig: (siteConfig) => set({ siteConfig }),
  setPlans: (plans) => set({ plans }),
}));
