import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';
import { todayIso } from '@/src/lib/utils/normalize';

const safeIdbStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      const val = await get<string>(name);
      if (val != null) return val;
    } catch {
      // fallback
    }
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    try {
      await set(name, value);
    } catch {
      // ignore
    }
    try {
      localStorage.setItem(name, value);
    } catch {
      // ignore
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      await del(name);
    } catch {
      // ignore
    }
    try {
      localStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
};

export type ThemeMode = 'light' | 'dark';
export type Chronotype = 'lion' | 'bear' | 'wolf' | 'dolphin';
export type EnergyLevel = 'high' | 'medium' | 'low';
export type MoodChoice = 'playful' | 'calm' | 'anxious' | 'focused' | 'tired';
export type ContextPlace = 'home' | 'work' | 'commute' | 'cafe';

export interface WritingRecord {
  id: string;
  mode: string;
  text: string;
  score: number;
  improvedText: string;
  summaryAr: string;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  xp: number;
  accuracy: number;
  completedCompliance: string[];
}

interface LabState {
  theme: ThemeMode;
  cognitiveLoad: number;
  isFlowMode: boolean;
  nBackBest: number;
  reactionBestMs: number;
  mentalImagesCount: number;
  automatizationLog: Array<{ label: string; score: number }>;
  waterGlasses: number;
  waterDate: string;
  hrvValue: number | null;
  sleepQuality: number;
  breathingSessions: number;
  stepsToday: number;
  focusSessions: number;
  puzzlesSolved: number;
  chronotype: Chronotype;
  energyLevel: EnergyLevel;
  currentMood: MoodChoice;
  contextPlace: ContextPlace;
  ssoProvider: 'none' | 'azure' | 'okta';
  weatherHint: 'sunny' | 'rainy' | 'cloudy' | 'windy';
  habitLoopDays: number;
  writingHistory: WritingRecord[];
  teamMembers: TeamMember[];
  complianceCompleted: string[];
  industryTrack: 'banking' | 'hospitals' | 'aviation' | 'retail';
  sleepReviewDoneDate: string;
  toggleTheme: () => void;
  setTheme: (t: ThemeMode) => void;
  setCognitiveLoad: (n: number) => void;
  setFlowMode: (v: boolean) => void;
  recordNBackScore: (nLevel: number) => void;
  recordReactionTime: (ms: number) => void;
  incMentalImage: () => void;
  pushAutomatization: (score: number) => void;
  addWaterGlass: () => void;
  setHrv: (v: number | null) => void;
  setSleepQuality: (q: number) => void;
  incBreathing: () => void;
  setSteps: (s: number) => void;
  incFocusSession: () => void;
  incPuzzleSolved: () => void;
  setChronotype: (c: Chronotype) => void;
  setEnergyLevel: (e: EnergyLevel) => void;
  setCurrentMood: (m: MoodChoice) => void;
  setContextPlace: (p: ContextPlace) => void;
  setSsoProvider: (p: 'none' | 'azure' | 'okta') => void;
  setWeatherHint: (w: 'sunny' | 'rainy' | 'cloudy' | 'windy') => void;
  markSleepReviewDone: () => void;
  addWritingRecord: (r: WritingRecord) => void;
  addTeamMember: (m: Omit<TeamMember, 'id'>) => void;
  toggleCompliance: (id: string) => void;
  setIndustryTrack: (t: 'banking' | 'hospitals' | 'aviation' | 'retail') => void;
}

export const useLabStore = create<LabState>()(
  persist(
    (set, getState) => ({
      theme: 'light',
      cognitiveLoad: 32,
      isFlowMode: false,
      nBackBest: 2,
      reactionBestMs: 0,
      mentalImagesCount: 0,
      automatizationLog: [
        { label: 'جولة 1', score: 42 },
        { label: 'جولة 2', score: 54 },
        { label: 'جولة 3', score: 63 },
      ],
      waterGlasses: 2,
      waterDate: todayIso(),
      hrvValue: null,
      sleepQuality: 4,
      breathingSessions: 0,
      stepsToday: 4200,
      focusSessions: 1,
      puzzlesSolved: 0,
      chronotype: 'bear',
      energyLevel: 'medium',
      currentMood: 'focused',
      contextPlace: 'home',
      ssoProvider: 'none',
      weatherHint: 'sunny',
      habitLoopDays: 3,
      writingHistory: [],
      teamMembers: [
        { id: 'tm-1', name: 'نورة العتيبي', role: 'محللة بيانات', department: 'التقنية', xp: 840, accuracy: 92, completedCompliance: ['gdpr', 'safety'] },
        { id: 'tm-2', name: 'يوسف المنصور', role: 'مهندس مشاريع', department: 'الهندسة', xp: 690, accuracy: 87, completedCompliance: ['safety'] },
        { id: 'tm-3', name: 'ليلى حسن', role: 'مسؤولة علاقات', department: 'المبيعات', xp: 760, accuracy: 90, completedCompliance: ['gdpr', 'anticorruption'] },
        { id: 'tm-4', name: 'طارق سالم', role: 'مختص خدمة عملاء', department: 'العمليات', xp: 520, accuracy: 84, completedCompliance: ['gdpr'] },
      ],
      complianceCompleted: ['gdpr'],
      industryTrack: 'banking',
      sleepReviewDoneDate: '',

      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setTheme: (theme) => set({ theme }),
      setCognitiveLoad: (cognitiveLoad) => set({ cognitiveLoad: Math.max(0, Math.min(100, cognitiveLoad)) }),
      setFlowMode: (isFlowMode) => set({ isFlowMode }),
      recordNBackScore: (nLevel) => set((s) => ({ nBackBest: Math.max(s.nBackBest, nLevel) })),
      recordReactionTime: (ms) =>
        set((s) => ({
          reactionBestMs: s.reactionBestMs === 0 ? ms : Math.min(s.reactionBestMs, ms),
        })),
      incMentalImage: () => set((s) => ({ mentalImagesCount: s.mentalImagesCount + 1 })),
      pushAutomatization: (score) =>
        set((s) => ({
          automatizationLog: [
            ...s.automatizationLog.slice(-9),
            { label: `جولة ${s.automatizationLog.length + 1}`, score: Math.round(score) },
          ],
        })),
      addWaterGlass: () => {
        const today = todayIso();
        const s = getState();
        set({
          waterDate: today,
          waterGlasses: s.waterDate === today ? s.waterGlasses + 1 : 1,
        });
      },
      setHrv: (hrvValue) => set({ hrvValue }),
      setSleepQuality: (sleepQuality) => set({ sleepQuality }),
      incBreathing: () => set((s) => ({ breathingSessions: s.breathingSessions + 1 })),
      setSteps: (stepsToday) => set({ stepsToday }),
      incFocusSession: () => set((s) => ({ focusSessions: s.focusSessions + 1 })),
      incPuzzleSolved: () => set((s) => ({ puzzlesSolved: s.puzzlesSolved + 1 })),
      setChronotype: (chronotype) => set({ chronotype }),
      setEnergyLevel: (energyLevel) => set({ energyLevel }),
      setCurrentMood: (currentMood) => set({ currentMood }),
      setContextPlace: (contextPlace) => set({ contextPlace }),
      setSsoProvider: (ssoProvider) => set({ ssoProvider }),
      setWeatherHint: (weatherHint) => set({ weatherHint }),
      markSleepReviewDone: () => set({ sleepReviewDoneDate: todayIso() }),
      addWritingRecord: (r) => set((s) => ({ writingHistory: [r, ...s.writingHistory].slice(0, 40) })),
      addTeamMember: (m) =>
        set((s) => ({ teamMembers: [...s.teamMembers, { ...m, id: `tm-${Date.now()}` }] })),
      toggleCompliance: (id) =>
        set((s) => ({
          complianceCompleted: s.complianceCompleted.includes(id)
            ? s.complianceCompleted.filter((x) => x !== id)
            : [...s.complianceCompleted, id],
        })),
      setIndustryTrack: (industryTrack) => set({ industryTrack }),
    }),
    {
      name: 'duo-arabi-lab',
      storage: createJSONStorage(() => safeIdbStorage),
    }
  )
);
