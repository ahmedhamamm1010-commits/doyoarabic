import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';

export type EndlessTrack =
  | 'auto'
  | 'general'
  | 'business'
  | 'medical'
  | 'engineering'
  | 'travel'
  | 'ielts'
  | 'phrasal'
  | 'idioms';

export type EndlessChallengeMode = 'standard' | 'blitz' | 'boss_rush' | 'hardcore';

export interface EndlessStageRecord {
  stage: number;
  titleAr: string;
  themeAr: string;
  cefr: string;
  tierNameAr: string;
  accuracy: number;
  xpEarned: number;
  gemsEarned: number;
  durationSec: number;
  isBoss: boolean;
  isMythic: boolean;
  source: 'ai' | 'local';
  clearedAt: number;
}

interface EndlessState {
  currentStage: number;
  bestStage: number;
  totalStagesCleared: number;
  totalEndlessXp: number;
  totalEndlessGems: number;
  comboCount: number;
  bestCombo: number;
  selectedTrack: EndlessTrack;
  challengeMode: EndlessChallengeMode;
  autoAdvance: boolean;
  aiEnabled: boolean;
  clearedHistory: EndlessStageRecord[];
  milestonesUnlocked: number[];
}

interface EndlessActions {
  setSelectedTrack: (track: EndlessTrack) => void;
  setChallengeMode: (mode: EndlessChallengeMode) => void;
  setAutoAdvance: (v: boolean) => void;
  setAiEnabled: (v: boolean) => void;
  incrementCombo: () => number;
  resetCombo: () => void;
  recordStageClear: (record: EndlessStageRecord) => {
    nextStage: number;
    newMilestone: number | null;
    prestigeUp: boolean;
  };
  jumpToStage: (stage: number) => void;
  resetEndless: () => void;
}

const MILESTONES = [3, 5, 10, 20, 30, 50, 75, 100, 150, 200, 300, 500, 1000];

const idbStorage = {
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

const INITIAL: EndlessState = {
  currentStage: 1,
  bestStage: 1,
  totalStagesCleared: 0,
  totalEndlessXp: 0,
  totalEndlessGems: 0,
  comboCount: 0,
  bestCombo: 0,
  selectedTrack: 'auto',
  challengeMode: 'standard',
  autoAdvance: true,
  aiEnabled: true,
  clearedHistory: [],
  milestonesUnlocked: [],
};

export const useEndlessStore = create<EndlessState & EndlessActions>()(
  persist(
    (setState, getState) => ({
      ...INITIAL,
      setSelectedTrack: (selectedTrack) => setState({ selectedTrack }),
      setChallengeMode: (challengeMode) => setState({ challengeMode }),
      setAutoAdvance: (autoAdvance) => setState({ autoAdvance }),
      setAiEnabled: (aiEnabled) => setState({ aiEnabled }),

      incrementCombo: () => {
        const next = getState().comboCount + 1;
        setState((s) => ({
          comboCount: next,
          bestCombo: Math.max(s.bestCombo, next),
        }));
        return next;
      },

      resetCombo: () => setState({ comboCount: 0 }),

      recordStageClear: (record) => {
        const s = getState();
        const nextStage = Math.max(s.currentStage, record.stage) + 1;
        const nextCleared = s.totalStagesCleared + 1;
        const prevPrestige = Math.floor((s.currentStage - 1) / 50);
        const newPrestige = Math.floor((nextStage - 1) / 50);
        const milestones = new Set(s.milestonesUnlocked);
        let newMilestone: number | null = null;
        for (const m of MILESTONES) {
          if (record.stage >= m && !milestones.has(m)) {
            milestones.add(m);
            newMilestone = m;
          }
        }
        setState({
          currentStage: nextStage,
          bestStage: Math.max(s.bestStage, nextStage),
          totalStagesCleared: nextCleared,
          totalEndlessXp: s.totalEndlessXp + record.xpEarned,
          totalEndlessGems: s.totalEndlessGems + record.gemsEarned,
          clearedHistory: [record, ...s.clearedHistory].slice(0, 80),
          milestonesUnlocked: Array.from(milestones).sort((a, b) => a - b),
        });
        return {
          nextStage,
          newMilestone,
          prestigeUp: newPrestige > prevPrestige,
        };
      },

      jumpToStage: (stage) =>
        setState((s) => ({
          currentStage: Math.max(1, Math.min(s.bestStage, Math.floor(stage))),
        })),

      resetEndless: () => setState(INITIAL),
    }),
    {
      name: 'duo-arabi-endless',
      storage: createJSONStorage(() => idbStorage),
    }
  )
);

export const ENDLESS_MILESTONES = MILESTONES;
