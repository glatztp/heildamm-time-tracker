import { DailyStats } from "../storage/storage";
import { getLocalDateString } from "./constants";

export interface FileStats {
  file: string;
  language: string;
  duration: number;
}

export interface LanguageStats {
  language: string;
  duration: number;
}

export interface BranchStats {
  branch: string;
  duration: number;
}

export interface HourStats {
  hour: number;
  duration: number;
}

export interface WeekComparison {
  thisWeek: number;
  lastWeek: number;
  deltaPercent: number | null;
}

export interface ProjectStats {
  project: string;
  duration: number;
  fileCount: number;
}

export interface AuthorStats {
  author: string;
  totalDuration: number;
  fileCount: number;
  languageBreakdown: LanguageStats[];
}

export class StatsService {
  calculateTotal(allData: DailyStats[]): { hours: number; minutes: number } {
    let totalSeconds = 0;
    allData.forEach((day) => {
      day.entries.forEach((entry) => {
        totalSeconds += entry.duration;
      });
    });

    return {
      hours: Math.floor(totalSeconds / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
    };
  }

  getTopFiles(allData: DailyStats[], limit: number = 5): FileStats[] {
    const stats: { [key: string]: FileStats } = {};

    allData.forEach((day) => {
      day.entries.forEach((entry) => {
        const file = entry.file || "unknown";
        const language = entry.language || "unknown";
        if (!stats[file]) {
          stats[file] = {
            file: file,
            language: language,
            duration: 0,
          };
        }
        stats[file].duration += entry.duration;
      });
    });

    return Object.values(stats)
      .sort((a, b) => b.duration - a.duration)
      .slice(0, limit);
  }

  getLanguageBreakdown(allData: DailyStats[]): LanguageStats[] {
    const stats: { [key: string]: LanguageStats } = {};

    allData.forEach((day) => {
      day.entries.forEach((entry) => {
        const language = entry.language || "unknown";
        if (!stats[language]) {
          stats[language] = {
            language: language,
            duration: 0,
          };
        }
        stats[language].duration += entry.duration;
      });
    });

    return Object.values(stats).sort((a, b) => b.duration - a.duration);
  }

  getBranchBreakdown(allData: DailyStats[]): BranchStats[] {
    const stats: { [key: string]: BranchStats } = {};

    allData.forEach((day) => {
      day.entries.forEach((entry) => {
        const branch = entry.branch || "main";
        if (!stats[branch]) {
          stats[branch] = {
            branch: branch,
            duration: 0,
          };
        }
        stats[branch].duration += entry.duration;
      });
    });

    return Object.values(stats).sort((a, b) => b.duration - a.duration);
  }

  getHourBreakdown(allData: DailyStats[]): HourStats[] {
    const totals = new Array(24).fill(0);

    allData.forEach((day) => {
      day.entries.forEach((entry) => {
        const hour = new Date(entry.timestamp).getHours();
        totals[hour] += entry.duration;
      });
    });

    return totals.map((duration, hour) => ({ hour, duration }));
  }

  getWeekComparison(allData: DailyStats[]): WeekComparison {
    const dayTotals = new Map<string, number>();
    allData.forEach((day) => {
      const total = day.entries.reduce((s, e) => s + e.duration, 0);
      dayTotals.set(day.date, total);
    });

    const sumRange = (startOffset: number, endOffset: number): number => {
      const today = new Date();
      let sum = 0;
      for (let i = startOffset; i <= endOffset; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        sum += dayTotals.get(getLocalDateString(d)) || 0;
      }
      return sum;
    };

    const thisWeek = sumRange(0, 6);
    const lastWeek = sumRange(7, 13);
    const deltaPercent =
      lastWeek > 0
        ? Math.round(((thisWeek - lastWeek) / lastWeek) * 100)
        : thisWeek > 0
          ? 100
          : null;

    return { thisWeek, lastWeek, deltaPercent };
  }

  getProjectBreakdown(allData: DailyStats[]): ProjectStats[] {
    const stats: { [key: string]: ProjectStats } = {};

    allData.forEach((day) => {
      day.entries.forEach((entry) => {
        const project = entry.project || "unknown";
        if (!stats[project]) {
          stats[project] = {
            project: project,
            duration: 0,
            fileCount: 0,
          };
        }
        stats[project].duration += entry.duration;
      });
    });

    Object.keys(stats).forEach((project) => {
      const files = new Set<string>();
      allData.forEach((day) => {
        day.entries
          .filter((e) => (e.project || "unknown") === project)
          .forEach((e) => {
            files.add(e.file);
          });
      });
      stats[project].fileCount = files.size;
    });

    return Object.values(stats).sort((a, b) => b.duration - a.duration);
  }

  getTodayProjectTime(todayData: DailyStats | null, project: string): number {
    if (!todayData) return 0;
    return todayData.entries
      .filter((e) => e.project === project)
      .reduce((sum, e) => sum + e.duration, 0);
  }

  getAuthorStats(allData: DailyStats[]): AuthorStats[] {
    const stats: { [key: string]: AuthorStats } = {};

    allData.forEach((day) => {
      day.entries.forEach((entry) => {
        const author = entry.author || "unknown";
        if (!stats[author]) {
          stats[author] = {
            author: author,
            totalDuration: 0,
            fileCount: 0,
            languageBreakdown: [],
          };
        }
        stats[author].totalDuration += entry.duration;
      });
    });

    Object.keys(stats).forEach((author) => {
      const files = new Set<string>();
      allData.forEach((day) => {
        day.entries
          .filter((e) => (e.author || "unknown") === author)
          .forEach((e) => {
            files.add(e.file);
          });
      });
      stats[author].fileCount = files.size;
      stats[author].languageBreakdown = this.getLanguageBreakdown(allData);
    });

    return Object.values(stats);
  }

  getTodayStats(todayData: DailyStats | null): {
    hours: number;
    minutes: number;
    fileCount: number;
    languageCount: number;
  } {
    if (!todayData || todayData.entries.length === 0) {
      return { hours: 0, minutes: 0, fileCount: 0, languageCount: 0 };
    }

    let totalSeconds = 0;
    const files = new Set<string>();
    const languages = new Set<string>();

    todayData.entries.forEach((entry) => {
      totalSeconds += entry.duration;
      files.add(entry.file);
      languages.add(entry.language);
    });

    return {
      hours: Math.floor(totalSeconds / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      fileCount: files.size,
      languageCount: languages.size,
    };
  }

  formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  }
}
