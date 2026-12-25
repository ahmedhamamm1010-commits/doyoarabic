export type ExerciseType =
  | 'translate_mcq'
  | 'translate_free'
  | 'word_bank'
  | 'listen_type'
  | 'speak'
  | 'fill_blank'
  | 'match_pairs'
  | 'word_order'
  | 'shadowing';

export interface MatchPair {
  id: string;
  en: string;
  ar: string;
}

export interface Exercise {
  id: string;
  unitId: string;
  type: ExerciseType;
  promptAr: string;
  englishSentence?: string;
  options?: string[];
  correctAnswer: string;
  pairs?: MatchPair[];
  hintAr?: string;
  transliteration?: string;
  grammarTip?: string;
  arabicAnalogy?: string;
  topic: string;
  difficulty: 1 | 2 | 3;
  dialectUs?: string;
  dialectUk?: string;
  dialectAu?: string;
}

export type LessonNodeKind = 'lesson' | 'review' | 'boss' | 'story' | 'legendary';

export interface UnitDefinition {
  id: string;
  sectionId: number;
  titleAr: string;
  subtitleAr: string;
  track: SkillTrack;
  color: string;
  edgeColor: string;
  kind: LessonNodeKind;
  cefr: CefrLevel;
  xpReward: number;
  descriptionAr: string;
  lessonsCount: number;
}

export interface SectionDefinition {
  id: number;
  titleAr: string;
  cefrRange: string;
  color: string;
  edgeColor: string;
}

export type SkillTrack =
  | 'general'
  | 'medical'
  | 'engineering'
  | 'business'
  | 'ielts'
  | 'travel'
  | 'phrasal'
  | 'idioms';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type LearningStyle = 'visual' | 'auditory' | 'kinesthetic' | 'reading';
export type TutorPersona = 'friendly' | 'strict' | 'british' | 'kids';
export type AccentType = 'en-US' | 'en-GB' | 'en-AU';
export type MascotMood = 'idle' | 'happy' | 'sad' | 'celebrate' | 'thinking';

export interface SrsCard {
  id: string;
  exerciseId: string;
  frontEn: string;
  backAr: string;
  transliteration?: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: number;
  lastResult: 'correct' | 'wrong';
}

export interface ExerciseHistoryItem {
  exerciseId: string;
  type: ExerciseType;
  topic: string;
  correct: boolean;
  responseMs: number;
  timestamp: number;
  userAnswer?: string;
  correctAnswer?: string;
  promptAr?: string;
}

export interface MoodEntry {
  date: string;
  mood: 'energetic' | 'calm' | 'tired' | 'stressed';
  note: string;
}

export interface VictoryEntry {
  id: string;
  date: string;
  text: string;
}

export interface GrammarCard {
  id: string;
  titleAr: string;
  ruleEn: string;
  rarity: 'common' | 'rare' | 'legendary';
  unlocked: boolean;
}

export interface BadgeItem {
  id: string;
  titleAr: string;
  descriptionAr: string;
  icon: string;
  color: string;
  requirement: number;
}

export interface FriendItem {
  code: string;
  name: string;
  xp: number;
  streak: number;
}

export interface CertificateRecord {
  id: string;
  learnerName: string;
  level: CefrLevel;
  track: SkillTrack;
  issuedAt: string;
  score: number;
  verifyCode: string;
}

export interface UserSettings {
  soundEnabled: boolean;
  voiceSpeed: 'normal' | 'slow' | 'ultra_slow';
  accent: AccentType;
  tutorPersona: TutorPersona;
  whisperMode: boolean;
  noPressureMode: boolean;
  kidsMode: boolean;
  breakReminderEnabled: boolean;
  showTransliteration: boolean;
  hiddenExerciseTypes: ExerciseType[];
  dailyGoalXp: number;
  learnerName: string;
}

export interface HourlyActivity {
  hour: number;
  count: number;
  accuracySum: number;
}

export interface UserState {
  onboardingDone: boolean;
  xp: number;
  gems: number;
  streak: number;
  longestStreak: number;
  lastActiveDate: string;
  hearts: 'infinite';
  completedLessons: string[];
  legendaryLessons: string[];
  weakTopics: string[];
  exerciseHistory: ExerciseHistoryItem[];
  settings: UserSettings;
  srsCards: SrsCard[];
  skillTreePath: SkillTrack;
  learningStyle: LearningStyle;
  cefrLevel: CefrLevel;
  pet: {
    name: string;
    level: number;
    xp: number;
    lastFed: string;
  };
  moodHistory: MoodEntry[];
  victoryJournal: VictoryEntry[];
  vocabNotes: Array<{ id: string; en: string; ar: string; note: string; createdAt: string }>;
  friends: FriendItem[];
  badgesUnlocked: string[];
  cardsUnlocked: string[];
  certificates: CertificateRecord[];
  dailyMysteryClaimedDate: string;
  hourlyActivity: HourlyActivity[];
  wordsReadTotal: number;
  todayXp: number;
  todayDate: string;
  streakFreezeUsedDate: string;
  roomCode: string;
}

export interface GeneratedStory {
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  summaryAr: string;
  vocab: Array<{ en: string; ar: string; translit: string }>;
  questions: Array<{ q: string; options: string[]; answer: string }>;
}

export interface SpeechEvaluation {
  transcript: string;
  score: number;
  passed: boolean;
  feedbackAr: string;
  phonemes: Array<{ symbol: string; status: 'good' | 'warn' | 'fix'; tipAr: string }>;
}
