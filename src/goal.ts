import * as vscode from "vscode";
import { StorageService } from "./storage/storage";
import { StatsService } from "./core/stats";

export interface GoalProgress {
  goalMinutes: number;
  currentMinutes: number;
  percent: number;
  reached: boolean;
  remainingMinutes: number;
}

export class GoalService {
  constructor(
    private storage: StorageService,
    private stats: StatsService,
  ) {}

  getGoalMinutes(): number {
    return (
      vscode.workspace
        .getConfiguration("heildamm-time-tracker")
        .get<number>("dailyGoalMinutes", 0) ?? 0
    );
  }

  getTodayMinutes(): number {
    const todayData = this.storage.getTodayData();
    const todayStats = this.stats.getTodayStats(todayData);
    return todayStats.hours * 60 + todayStats.minutes;
  }

  getProgress(): GoalProgress | null {
    const goalMinutes = this.getGoalMinutes();
    if (goalMinutes <= 0) return null;

    const currentMinutes = this.getTodayMinutes();
    const percent = Math.min(
      100,
      Math.round((currentMinutes / goalMinutes) * 100),
    );
    const reached = currentMinutes >= goalMinutes;
    const remainingMinutes = Math.max(0, goalMinutes - currentMinutes);

    return { goalMinutes, currentMinutes, percent, reached, remainingMinutes };
  }

  getStatusBarSuffix(): string {
    const progress = this.getProgress();
    if (!progress) return "";
    return progress.reached ? " ✓" : ` ${progress.percent}%`;
  }

  notifyIfJustReached(previousMinutes: number): void {
    const progress = this.getProgress();
    if (!progress) return;
    if (!progress.reached) return;
    if (previousMinutes >= progress.goalMinutes) return;

    vscode.window.showInformationMessage(
      `Heildamm: goal of ${progress.goalMinutes} minutes reached! Great job! `,
    );
  }
}
