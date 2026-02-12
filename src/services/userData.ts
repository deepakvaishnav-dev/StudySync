// Imports removed as they were unused

const STORAGE_KEY = "studysync_user_data";

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  notesCreated: number;
  testsTaken: number;
  studyMinutes: number;
}

export interface UserStats {
  totalNotes: number;
  totalTests: number;
  totalStudyMinutes: number;
  streakDays: number;
  lastStudyDate: string | null;
  dailyHistory: DailyActivity[];
}

const defaultStats: UserStats = {
  totalNotes: 0,
  totalTests: 0,
  totalStudyMinutes: 0,
  streakDays: 0,
  lastStudyDate: null,
  dailyHistory: [],
};

// Helper to get today's date string YYYY-MM-DD
const getTodayDate = () => new Date().toISOString().split("T")[0];

// Helper to get current profile from storage
const getCurrentProfile = (): import("../types").UserProfile | null => {
  try {
    const stored = localStorage.getItem("studysync_user_profile");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

// Helper to get storage key for current user
const getStorageKey = () => {
  const profile = getCurrentProfile();
  if (!profile || !profile.email) return STORAGE_KEY; // Fallback to legacy/default
  return `studysync_user_data_${profile.email}`;
};

export const getUserStats = (): UserStats => {
  try {
    const key = getStorageKey();
    const stored = localStorage.getItem(key);
    if (!stored) return defaultStats;
    return JSON.parse(stored);
  } catch (e) {
    console.error("Failed to parse user stats", e);
    return defaultStats;
  }
};

const saveUserStats = (stats: UserStats) => {
  const key = getStorageKey();
  localStorage.setItem(key, JSON.stringify(stats));
  // Dispatch a custom event so components can subscribe to changes
  window.dispatchEvent(new Event("user-stats-updated"));
};

const updateDailyStats = (
  updater: (todayInfo: DailyActivity) => void,
  globalUpdater: (stats: UserStats) => void,
) => {
  const stats = getUserStats(); // Gets stats for CURRENT user
  const today = getTodayDate();

  let todayActivity = stats.dailyHistory.find((d) => d.date === today);

  if (!todayActivity) {
    todayActivity = {
      date: today,
      notesCreated: 0,
      testsTaken: 0,
      studyMinutes: 0,
    };
    // Keep only last 30 days history
    stats.dailyHistory = [...stats.dailyHistory.slice(-29), todayActivity];
  } else {
    const index = stats.dailyHistory.findIndex((d) => d.date === today);
    if (index !== -1) {
      stats.dailyHistory[index] = todayActivity;
    }
  }

  // Update streak logic
  if (stats.lastStudyDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    if (stats.lastStudyDate === yesterdayStr) {
      stats.streakDays += 1;
    } else {
      stats.streakDays = 1; // Reset or start streak
    }
    stats.lastStudyDate = today;
  }

  updater(todayActivity);
  globalUpdater(stats);

  saveUserStats(stats);
};

export const userDataService = {
  getStats: getUserStats,

  incrementNotes: () => {
    updateDailyStats(
      (today) => {
        today.notesCreated++;
      },
      (stats) => {
        stats.totalNotes++;
      },
    );
  },

  incrementTests: () => {
    updateDailyStats(
      (today) => {
        today.testsTaken++;
      },
      (stats) => {
        stats.totalTests++;
      },
    );
  },

  addStudyHours: (minutes: number) => {
    updateDailyStats(
      (today) => {
        today.studyMinutes += minutes;
      },
      (stats) => {
        stats.totalStudyMinutes += minutes;
      },
    );
  },

  getChartData: (days = 7) => {
    const stats = getUserStats();
    const result = [];
    const today = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayName = d.toLocaleDateString("en-US", { weekday: "short" });

      const activity = stats.dailyHistory.find((h) => h.date === dateStr);

      result.push({
        name: dayName,
        date: dateStr,
        hours: activity ? Number((activity.studyMinutes / 60).toFixed(1)) : 0,
        notes: activity ? activity.notesCreated : 0,
        tests: activity ? activity.testsTaken : 0,
      });
    }
    return result;
  },

  // Get stats for a specific period (e.g., last 7 days, last 30 days)
  getPeriodStats: (days: number): UserStats => {
    const stats = getUserStats();
    const today = new Date();
    const cutoffDate = new Date();
    cutoffDate.setDate(today.getDate() - days);

    const periodHistory = stats.dailyHistory.filter((activity) => {
      return new Date(activity.date) >= cutoffDate;
    });

    const totalNotes = periodHistory.reduce(
      (sum, d) => sum + d.notesCreated,
      0,
    );
    const totalTests = periodHistory.reduce((sum, d) => sum + d.testsTaken, 0);
    const totalStudyMinutes = periodHistory.reduce(
      (sum, d) => sum + d.studyMinutes,
      0,
    );

    return {
      ...stats,
      totalNotes,
      totalTests,
      totalStudyMinutes,
      // Streak and lastStudyDate remain global
    };
  },

  // Helper to expose storage key generation for other components
  getStorageKey: (baseKey: string) => {
    const profile = getCurrentProfile();
    if (!profile || !profile.email) return baseKey;
    return `${baseKey}_${profile.email}`;
  },

  // Auth Methods
  getUserProfile: getCurrentProfile,

  login: (profile: import("../types").UserProfile) => {
    localStorage.setItem("studysync_user_profile", JSON.stringify(profile));
    // Trigger update so Dashboard re-renders with new user's stats
    window.dispatchEvent(new Event("user-stats-updated"));
    window.dispatchEvent(new Event("user-auth-changed"));
  },

  logout: () => {
    localStorage.removeItem("studysync_user_profile");
    window.dispatchEvent(new Event("user-auth-changed"));
  },
};
