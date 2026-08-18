import * as vscode from "vscode";

export class BreakReminderService {
  private timer: NodeJS.Timeout | null = null;
  private lastReminderTime: number = 0;
  private snoozedUntil: number = 0;
  private getSessionSeconds: () => number;

  /**
   * Continuous coding duration is delegated to the tracker's own session
   * clock (getSessionSeconds) instead of keeping a parallel timer here.
   * The tracker already resets that clock correctly on real idle — a
   * second, independent "since last activity" timer here would drift from
   * it and re-introduce the same false-positive-while-away bug.
   */
  constructor(getSessionSeconds: () => number) {
    this.getSessionSeconds = getSessionSeconds;
  }

  start(): void {
    this.lastReminderTime = 0;
    this.snoozedUntil = 0;
    this.schedule();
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

    const minutesCoding = this.getSessionSeconds() / 60;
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
        if (choice === "Snooze 15min") {
          this.snoozedUntil = Date.now() + 15 * 60_000;
        }
        // Otherwise (Stopped/Ignore/dismissed): lastReminderTime is already
        // set above, so the next reminder waits a full interval either way.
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
