import { DEFAULT_TIMEZONE } from './dateUtils';
import { DEFAULT_PROFILE } from './profile';

export const COURSE_COLORS = [
  { id: 'blue',   name: 'Blue',   value: '#0071e3' },
  { id: 'indigo', name: 'Indigo', value: '#5856d6' },
  { id: 'purple', name: 'Purple', value: '#af52de' },
  { id: 'teal',   name: 'Teal',   value: '#30b0c7' },
  { id: 'green',  name: 'Green',  value: '#34c759' },
  { id: 'orange', name: 'Orange', value: '#ff9500' },
  { id: 'pink',   name: 'Pink',   value: '#ff2d55' },
  { id: 'red',    name: 'Red',    value: '#ff3b30' },
];

export const COURSE_EMOJIS = [
  '🌐', '⚡', '⚛️', '☕', '🧠', '🗄️', '☁️', '🐳',
  '📚', '🎯', '🚀', '🔐', '📊', '🛠️', '💡', '🔥',
];

export const DEFAULT_SETTINGS = {
  dailyGoalMinutes: 60,
  streakThresholdMinutes: 10,
  timezone: DEFAULT_TIMEZONE,
  theme: 'system', // 'light' | 'dark' | 'system'
  nudgeTime: '20:00',
  notificationsEnabled: false,
  autoMarkDoneOnEnd: true,
  freezeEnabled: true,
  freezesPerWeek: 1,
  restWeekdays: [0], // 0 = Sunday planned rest day
  snowfall: true,
  christmasTheme: true,
};

export const DEFAULT_WEEKLY_GOALS = {
  minutes: 300,
  topics: 5,
  cards: 50,
};

export const DEFAULT_PUBLIC_SHOWCASE = {
  enabled: false,
  displayName: '',
  showStreak: true,
  showCourses: true,
  showProjects: false,
  showBadges: true,
};

/**
 * Fresh, empty workspace for every user — zero hardcoded demo data.
 */
export function createInitialData() {
  return {
    version: 2,
    courses: [],
    topics: [],
    playlists: [],
    notes: [],
    studySessions: [],
    reminders: [],
    settings: { ...DEFAULT_SETTINGS },
    lastWatchedTopicId: null,
    // v2 extended collections
    videoNotes: [],
    doubts: [],
    flashcards: [],
    reviews: [],
    weeklyGoals: { ...DEFAULT_WEEKLY_GOALS },
    manualFreezeDays: [],
    dailyIntentions: {},
    dailyReflections: {},
    snippets: [],
    resources: [],
    projects: [],
    countdowns: [],
    badgeUnlockDates: {},
    captures: [],
    profile: { ...DEFAULT_PROFILE },
    publicShowcase: { ...DEFAULT_PUBLIC_SHOWCASE },
  };
}
