export const IDLE_THRESHOLD_MS = 5 * 60 * 1000;
export const TRACKING_INTERVAL_MS = 30 * 1000;
export const STORAGE_DIR_NAME = ".heildamm-time-tracker";
export const MIN_SESSION_DURATION = 5;

export const Commands = {
  SHOW_STATS: "heildamm-time-tracker.show-stats",
  SHOW_TODAY: "heildamm-time-tracker.show-today",
  OPEN_DASHBOARD: "heildamm-time-tracker.open-dashboard",
  OPEN_DATA_DIR: "heildamm-time-tracker.open-data-dir",
  CLEAR_DATA: "heildamm-time-tracker.clear-data",
  EXPORT_CSV: "heildamm-time-tracker.export-csv",
  EXPORT_MARKDOWN: "heildamm-time-tracker.export-markdown",
  TOGGLE_STATUS_BAR: "heildamm-time-tracker.toggle-statusbar",
  ARCHAEOLOGY_REPORT: "heildamm-time-tracker.archaeology-report",
  PRIVACY_AUDIT: "heildamm-time-tracker.privacy-audit",
  SHOW_STREAK: "heildamm-time-tracker.show-streak",
  SET_DAILY_GOAL: "heildamm-time-tracker.set-daily-goal",
} as const;

export enum StatusMessages {
  ACTIVATED = "Heildamm Time Tracker activated",
  NO_DATA = "No tracking data found",
  CLEARED = "Tracking data cleared",
}

export const MIN_STREAK_MINUTES = 10;

export function getLocalDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
