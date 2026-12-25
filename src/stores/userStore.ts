import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';
import type {
  AccentType,
  CefrLevel,
  CertificateRecord,
  ExerciseHistoryItem,
  ExerciseType,
  LearningStyle,
  MoodEntry,
  SkillTrack,
  TutorPersona,
  UserSettings,
  UserState,
} from '@/src/types';
import { todayIso, yesterdayIso } from '@/src/lib/utils/normalize';
import { reviewSrsCard } from '@/src/lib/srs/scheduler';

const safeIdbStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      const val = await get<string>(name);
      if (val != null) return val;
    } catch {
      // Fallback to localStorage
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
      // Ignore IDB failure
    }
    try {
      localStorage.setItem(name, value);
    } catch {
      // Ignore quota failure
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

function makeRoomCode() {
  return 'DUO-' + Math.random().toString(36).slice(2, 6).toUpperCase();
}

const DEFAULT_SETTINGS: UserSettings = {
  soundEnabled: true,
  voiceSpeed: 'normal',
  accent: 'en-US',
  tutorPersona: 'friendly',
  whisperMode: false,
  noPressureMode: false,
  kidsMode: false,
  breakReminderEnabled: true,
  showTransliteration: true,
  hiddenExerciseTypes: [],
  dailyGoalXp: 50,
  learnerName: 'متعلّم دو-عربي',
};

const INITIAL_STATE: UserState = {
  onboardingDone: true,
  xp: 120,
  gems: 350,
  streak: 3,
  longestStreak: 3,
  lastActiveDate: todayIso(),
  hearts: 'infinite',
  completedLessons: [],
  legendaryLessons: [],
  weakTopics: ['الضمائر والأفعال المساعدة', 'أحرف الجر'],
  exerciseHistory: [],
  settings: DEFAULT_SETTINGS,
  srsCards: [
    {
      id: 'srs-seed-1',
      exerciseId: 'u1-1',
      frontEn: 'Good morning',
      backAr: 'صباح الخير',
      transliteration: 'غود مورنينغ',
      easeFactor: 2.5,
      intervalDays: 1,
      repetitions: 1,
      nextReviewAt: Date.now() - 3600000,
      lastResult: 'correct',
    },
    {
      id: 'srs-seed-2',
      exerciseId: 'u1-2',
      frontEn: 'How are you?',
      backAr: 'كيف حالك؟',
      transliteration: 'هاو آر يو؟',
      easeFactor: 2.5,
      intervalDays: 1,
      repetitions: 0,
      nextReviewAt: Date.now() - 1800000,
      lastResult: 'wrong',
    },
  ],
  skillTreePath: 'general',
  learningStyle: 'visual',
  cefrLevel: 'A1',
  pet: {
    name: 'زيكو',
    level: 1,
    xp: 35,
    lastFed: todayIso(),
  },
  moodHistory: [],
  victoryJournal: [],
  vocabNotes: [],
  friends: [],
  badgesUnlocked: ['first_step'],
  cardsUnlocked: ['card-tobe'],
  certificates: [],
  dailyMysteryClaimedDate: '',
  hourlyActivity: Array.from({ length: 24 }, (_, hour) => ({ hour, count: 0, accuracySum: 0 })),
  wordsReadTotal: 140,
  todayXp: 20,
  todayDate: todayIso(),
  streakFreezeUsedDate: '',
  roomCode: makeRoomCode(),
};

interface UserStoreActions {
  completeOnboarding: (data: {
    learningStyle: LearningStyle;
    skillTreePath: SkillTrack;
    cefrLevel: CefrLevel;
    dailyGoalXp: number;
    learnerName: string;
  }) => void;
  recordExerciseResult: (item: ExerciseHistoryItem) => void;
  completeLesson: (unitId: string, xpEarned: number, isLegendary?: boolean) => { newStreak: number; milestoneHit: boolean };
  addXp: (amount: number) => void;
  addGems: (amount: number) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  setTrack: (track: SkillTrack) => void;
  setCefrLevel: (level: CefrLevel) => void;
  setAccent: (accent: AccentType) => void;
  setPersona: (persona: TutorPersona) => void;
  toggleHiddenExerciseType: (type: ExerciseType) => void;
  claimMysteryBox: () => { gems: number; xp: number; cardUnlocked?: string } | null;
  feedPet: () => boolean;
  addMoodEntry: (entry: MoodEntry) => void;
  addVictoryEntry: (text: string) => void;
  addVocabNote: (en: string, ar: string, note: string) => void;
  removeVocabNote: (id: string) => void;
  addFriend: (code: string, name: string) => void;
  addWordsRead: (count: number) => void;
  issueCertificate: (cert: Omit<CertificateRecord, 'id' | 'issuedAt' | 'verifyCode'>) => CertificateRecord;
  repairStreak: () => void;
  exportBackupJson: () => string;
  importBackupJson: (json: string) => boolean;
  resetAllProgress: () => void;
}

export const useUserStore = create<UserState & UserStoreActions>()(
  persist(
    (set, getState) => ({
      ...INITIAL_STATE,

      completeOnboarding: ({ learningStyle, skillTreePath, cefrLevel, dailyGoalXp, learnerName }) =>
        set((s) => ({
          onboardingDone: true,
          learningStyle,
          skillTreePath,
          cefrLevel,
          settings: {
            ...s.settings,
            dailyGoalXp,
            learnerName: learnerName.trim() || s.settings.learnerName,
          },
        })),

      recordExerciseResult: (item) =>
        set((s) => {
          const history = [item, ...s.exerciseHistory].slice(0, 600);
          const hour = new Date(item.timestamp).getHours();
          const hourly = s.hourlyActivity.map((h) =>
            h.hour === hour
              ? { ...h, count: h.count + 1, accuracySum: h.accuracySum + (item.correct ? 1 : 0) }
              : h
          );

          // Update weak topics dynamically
          const topicStats: Record<string, { total: number; wrong: number }> = {};
          for (const h of history.slice(0, 80)) {
            if (!topicStats[h.topic]) topicStats[h.topic] = { total: 0, wrong: 0 };
            topicStats[h.topic].total += 1;
            if (!h.correct) topicStats[h.topic].wrong += 1;
          }
          const weakTopics = Object.entries(topicStats)
            .filter(([, v]) => v.wrong >= 1 && v.wrong / v.total >= 0.35)
            .sort((a, b) => b[1].wrong / b[1].total - a[1].wrong / a[1].total)
            .slice(0, 5)
            .map(([k]) => k);

          // Update SM-2 SRS card
          const existingCard = s.srsCards.find((c) => c.exerciseId === item.exerciseId);
          const updatedCard = reviewSrsCard(
            existingCard,
            {
              id: `srs-${item.exerciseId}`,
              exerciseId: item.exerciseId,
              frontEn: item.correctAnswer || item.promptAr || '',
              backAr: item.promptAr || '',
            },
            item.correct ? (item.responseMs < 4500 ? 5 : 4) : 1
          );
          const srsCards = existingCard
            ? s.srsCards.map((c) => (c.exerciseId === item.exerciseId ? updatedCard : c))
            : [updatedCard, ...s.srsCards].slice(0, 200);

          return {
            exerciseHistory: history,
            hourlyActivity: hourly,
            weakTopics: weakTopics.length ? weakTopics : s.weakTopics,
            srsCards,
          };
        }),

      completeLesson: (unitId, xpEarned, isLegendary = false) => {
        const s = getState();
        const today = todayIso();
        const yest = yesterdayIso();
        let newStreak = s.streak;
        if (!s.settings.noPressureMode) {
          if (s.lastActiveDate === today) {
            newStreak = Math.max(1, s.streak);
          } else if (s.lastActiveDate === yest) {
            newStreak = s.streak + 1;
          } else {
            newStreak = 1;
          }
        }
        const milestoneHit = [7, 14, 30, 60, 100].includes(newStreak) && s.lastActiveDate !== today;
        const completedLessons = s.completedLessons.includes(unitId)
          ? s.completedLessons
          : [...s.completedLessons, unitId];
        const legendaryLessons =
          isLegendary && !s.legendaryLessons.includes(unitId)
            ? [...s.legendaryLessons, unitId]
            : s.legendaryLessons;

        const nextXp = s.xp + xpEarned;
        const nextTodayXp = s.todayDate === today ? s.todayXp + xpEarned : xpEarned;
        const nextPetXp = s.pet.xp + Math.round(xpEarned * 0.6);
        const petLevelUp = nextPetXp >= s.pet.level * 100;

        const badges = new Set(s.badgesUnlocked);
        badges.add('first_step');
        if (completedLessons.length >= 3) badges.add('rising_star');
        if (completedLessons.length >= 10) badges.add('scholar');
        if (nextXp >= 500) badges.add('xp_500');
        if (nextXp >= 1500) badges.add('xp_1500');
        if (newStreak >= 7) badges.add('streak_7');
        if (newStreak >= 30) badges.add('streak_30');
        if (legendaryLessons.length >= 1) badges.add('legend_one');

        set({
          xp: nextXp,
          gems: s.gems + 25,
          streak: newStreak,
          longestStreak: Math.max(s.longestStreak, newStreak),
          lastActiveDate: today,
          todayDate: today,
          todayXp: nextTodayXp,
          completedLessons,
          legendaryLessons,
          badgesUnlocked: Array.from(badges),
          pet: {
            ...s.pet,
            level: petLevelUp ? s.pet.level + 1 : s.pet.level,
            xp: petLevelUp ? nextPetXp - s.pet.level * 100 : nextPetXp,
          },
        });

        return { newStreak, milestoneHit };
      },

      addXp: (amount) =>
        set((s) => {
          const today = todayIso();
          return {
            xp: s.xp + amount,
            todayDate: today,
            todayXp: s.todayDate === today ? s.todayXp + amount : amount,
          };
        }),

      addGems: (amount) => set((s) => ({ gems: Math.max(0, s.gems + amount) })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      setTrack: (skillTreePath) => set({ skillTreePath }),
      setCefrLevel: (cefrLevel) => set({ cefrLevel }),
      setAccent: (accent) => set((s) => ({ settings: { ...s.settings, accent } })),
      setPersona: (tutorPersona) => set((s) => ({ settings: { ...s.settings, tutorPersona } })),

      toggleHiddenExerciseType: (type) =>
        set((s) => {
          const exists = s.settings.hiddenExerciseTypes.includes(type);
          return {
            settings: {
              ...s.settings,
              hiddenExerciseTypes: exists
                ? s.settings.hiddenExerciseTypes.filter((t) => t !== type)
                : [...s.settings.hiddenExerciseTypes, type],
            },
          };
        }),

      claimMysteryBox: () => {
        const s = getState();
        const today = todayIso();
        if (s.dailyMysteryClaimedDate === today) return null;
        const gems = 40 + Math.floor(Math.random() * 55);
        const xp = 20 + Math.floor(Math.random() * 30);
        const allCards = ['card-tobe', 'card-present', 'card-past', 'card-modals', 'card-preps', 'card-phrasal'];
        const locked = allCards.filter((c) => !s.cardsUnlocked.includes(c));
        const cardUnlocked = locked.length ? locked[Math.floor(Math.random() * locked.length)] : undefined;
        set({
          dailyMysteryClaimedDate: today,
          gems: s.gems + gems,
          xp: s.xp + xp,
          cardsUnlocked: cardUnlocked ? [...s.cardsUnlocked, cardUnlocked] : s.cardsUnlocked,
        });
        return { gems, xp, cardUnlocked };
      },

      feedPet: () => {
        const s = getState();
        if (s.gems < 20) return false;
        const nextXp = s.pet.xp + 30;
        const levelUp = nextXp >= s.pet.level * 100;
        set({
          gems: s.gems - 20,
          pet: {
            ...s.pet,
            level: levelUp ? s.pet.level + 1 : s.pet.level,
            xp: levelUp ? nextXp - s.pet.level * 100 : nextXp,
            lastFed: todayIso(),
          },
        });
        return true;
      },

      addMoodEntry: (entry) => set((s) => ({ moodHistory: [entry, ...s.moodHistory].slice(0, 60) })),
      addVictoryEntry: (text) =>
        set((s) => ({
          victoryJournal: [{ id: `vic-${Date.now()}`, date: todayIso(), text }, ...s.victoryJournal].slice(0, 100),
        })),

      addVocabNote: (en, ar, note) =>
        set((s) => ({
          vocabNotes: [
            { id: `vn-${Date.now()}`, en, ar, note, createdAt: todayIso() },
            ...s.vocabNotes,
          ].slice(0, 300),
        })),

      removeVocabNote: (id) => set((s) => ({ vocabNotes: s.vocabNotes.filter((v) => v.id !== id) })),

      addFriend: (code, name) =>
        set((s) => {
          const clean = code.trim().toUpperCase();
          if (!clean || s.friends.some((f) => f.code === clean)) return s;
          return {
            friends: [
              ...s.friends,
              { code: clean, name: name.trim() || clean, xp: Math.floor(200 + Math.random() * 800), streak: 2 + Math.floor(Math.random() * 14) },
            ],
          };
        }),

      addWordsRead: (count) => set((s) => ({ wordsReadTotal: s.wordsReadTotal + count })),

      issueCertificate: (cert) => {
        const record: CertificateRecord = {
          ...cert,
          id: `cert-${Date.now()}`,
          issuedAt: todayIso(),
          verifyCode: `DUO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        };
        set((s) => ({ certificates: [record, ...s.certificates] }));
        return record;
      },

      repairStreak: () =>
        set((s) => ({
          streak: Math.max(s.streak, s.longestStreak > 0 ? s.longestStreak : 1),
          lastActiveDate: todayIso(),
          streakFreezeUsedDate: todayIso(),
        })),

      exportBackupJson: () => {
        const s = getState();
        const data: Partial<UserState> = {
          onboardingDone: s.onboardingDone,
          xp: s.xp,
          gems: s.gems,
          streak: s.streak,
          longestStreak: s.longestStreak,
          lastActiveDate: s.lastActiveDate,
          hearts: 'infinite',
          completedLessons: s.completedLessons,
          legendaryLessons: s.legendaryLessons,
          weakTopics: s.weakTopics,
          exerciseHistory: s.exerciseHistory,
          settings: s.settings,
          srsCards: s.srsCards,
          skillTreePath: s.skillTreePath,
          learningStyle: s.learningStyle,
          cefrLevel: s.cefrLevel,
          pet: s.pet,
          moodHistory: s.moodHistory,
          victoryJournal: s.victoryJournal,
          vocabNotes: s.vocabNotes,
          friends: s.friends,
          badgesUnlocked: s.badgesUnlocked,
          cardsUnlocked: s.cardsUnlocked,
          certificates: s.certificates,
          dailyMysteryClaimedDate: s.dailyMysteryClaimedDate,
          hourlyActivity: s.hourlyActivity,
          wordsReadTotal: s.wordsReadTotal,
          todayXp: s.todayXp,
          todayDate: s.todayDate,
          streakFreezeUsedDate: s.streakFreezeUsedDate,
          roomCode: s.roomCode,
        };
        return JSON.stringify({ app: 'duo-arabi', version: 1, exportedAt: new Date().toISOString(), data }, null, 2);
      },

      importBackupJson: (json) => {
        try {
          const parsed = JSON.parse(json);
          const payload = parsed?.data ?? parsed;
          if (!payload || typeof payload !== 'object' || typeof payload.xp !== 'number') return false;
          set((s) => ({
            ...s,
            ...payload,
            hearts: 'infinite',
            settings: { ...s.settings, ...(payload.settings ?? {}) },
          }));
          return true;
        } catch {
          return false;
        }
      },

      resetAllProgress: () => set({ ...INITIAL_STATE, roomCode: makeRoomCode() }),
    }),
    {
      name: 'duolingo-ar',
      storage: createJSONStorage(() => safeIdbStorage),
    }
  )
);
