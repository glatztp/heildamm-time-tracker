import * as vscode from "vscode";

export class BreakReminderService {
  private timer: NodeJS.Timeout | null = null;
  private continuousStartTime: number = Date.now();
  private lastReminderTime: number = 0;
  private snoozedUntil: number = 0;

  start(): void {
    this.continuousStartTime = Date.now();
    this.lastReminderTime = 0;
    this.snoozedUntil = 0;
    this.schedule();
  }

  onActivity(): void {}

  onWindowBlur(): void {
    this.continuousStartTime = Date.now();
    this.lastReminderTime = 0;
  }

  private getIntervalMinutes(): number {
    return (
      vscode.workspace
        .getConfiguration("heildamm-time-tracker")
        .get<number>("breakReminderMinutes", 0) ?? 0
    );
  }

  private schedule(): void {
    this.stop();
    const intervalMinutes = this.getIntervalMinutes();
    if (intervalMinutes <= 0) return;

    this.timer = setInterval(() => this.check(), 60_000);
  }

  private check(): void {
    const intervalMinutes = this.getIntervalMinutes();
    if (intervalMinutes <= 0) return;

    const now = Date.now();

    if (now < this.snoozedUntil) return;

    const minutesCoding = (now - this.continuousStartTime) / 60_000;
    const minutesSinceLastReminder = this.lastReminderTime
      ? (now - this.lastReminderTime) / 60_000
      : Infinity;

    const shouldRemind =
      minutesCoding >= intervalMinutes &&
      minutesSinceLastReminder >= intervalMinutes;

    if (!shouldRemind) return;

    this.lastReminderTime = now;

    const codingLabel = this.formatMinutes(Math.round(minutesCoding));
    vscode.window
      .showInformationMessage(
        `Heildamm: you've been coding for ${codingLabel}. Time for a break!`,
        "Stoped",
        "Snooze 15min",
        "Ignore",
      )
      .then((choice) => {
        if (choice === "Stoped") {
          this.continuousStartTime = Date.now();
          this.lastReminderTime = 0;
        } else if (choice === "Snooze 15min") {
          this.snoozedUntil = Date.now() + 15 * 60_000;
        }
        //does nothing, next reminder fires after intervalMinutes
      });
  }

  refresh(): void {
    this.schedule();
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private formatMinutes(minutes: number): string {
    if (minutes < 60) return `${minutes}min`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h${m}min` : `${h}h`;
  }
}
