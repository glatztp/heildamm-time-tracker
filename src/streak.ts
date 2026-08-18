import { DailyStats } from "./storage/storage";
import { getLocalDateString } from "./core/constants";

export interface StreakInfo {
  current: number;
  longest: number;
  lastActiveDate: string;
  isAliveToday: boolean;
}

export class StreakService {
  private static readonly MIN_ACTIVE_MINUTES = 10;

  calculate(allData: DailyStats[]): StreakInfo {
    const minSeconds = StreakService.MIN_ACTIVE_MINUTES * 60;

    const activeDates = allData
      .filter(
        (d) => d.entries.reduce((sum, e) => sum + e.duration, 0) >= minSeconds,
      )
      .map((d) => d.date)
      .sort();

    if (activeDates.length === 0) {
      return {
        current: 0,
        longest: 0,
        lastActiveDate: "",
        isAliveToday: false,
      };
    }

    const todayStr = this.todayISO();
    const yesterdayStr = this.offsetDayISO(-1);
    const lastActive = activeDates[activeDates.length - 1];
    const isAlive = lastActive === todayStr || lastActive === yesterdayStr;
    const isAliveToday = lastActive === todayStr;

    let longest = 1;
    let run = 1;
    for (let i = 1; i < activeDates.length; i++) {
      const diffDays = this.daysBetween(activeDates[i - 1], activeDates[i]);
      if (diffDays === 1) {
        run++;
        if (run > longest) longest = run;
      } else {
        run = 1;
      }
    }

    let current = 0;
    if (isAlive) {
      current = 1;
      for (let i = activeDates.length - 1; i > 0; i--) {
        const diffDays = this.daysBetween(activeDates[i - 1], activeDates[i]);
        if (diffDays === 1) {
          current++;
        } else {
          break;
        }
      }
    }

    return { current, longest, lastActiveDate: lastActive, isAliveToday };
  }

  private todayISO(): string {
    return getLocalDateString();
  }

  private offsetDayISO(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return getLocalDateString(d);
  }

  private daysBetween(a: string, b: string): number {
    return (new Date(b).getTime() - new Date(a).getTime()) / 86400000;
  }

  formatStreakLabel(info: StreakInfo): string {
    if (info.current === 0) return "no streak";
    const fire = info.current >= 7 ? "🔥" : "⚡";
    return `${fire} ${info.current}d streak`;
  }
}
