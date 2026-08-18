import { ContextService } from "./context";
import { MIN_SESSION_DURATION } from "./constants";
import { TimeEntry } from "../storage/storage";

export class TimeTracker {
  private lastActivityTime: number = Date.now();
  private sessionStartTime: number = Date.now();
  private context: ContextService;
  private onEntryRecorded: (entry: TimeEntry) => void;
  private idleThresholdMs: number = 5 * 60 * 1000;
  private idle: boolean = false;

  constructor(
    context: ContextService,
    onEntryRecorded: (entry: TimeEntry) => void,
    idleThresholdMs?: number,
  ) {
    this.context = context;
    this.onEntryRecorded = onEntryRecorded;
    if (idleThresholdMs) {
      this.idleThresholdMs = idleThresholdMs;
    }
  }

  /**
   * Called periodically by the tracking timer to flush accumulated active
   * time. This tick must never be mistaken for real user activity — only
   * updateActivity() (driven by actual VS Code input events) is allowed to
   * postpone idle detection. Otherwise a window that stays "focused" with
   * nobody at the keyboard (PC left on overnight, screen locked, etc.)
   * would keep resetting its own idle clock forever.
   */
  recordActivity(): void {
    if (!this.context.isActive()) return;

    const now = Date.now();
    const idleFor = now - this.lastActivityTime;

    if (idleFor > this.idleThresholdMs) {
      if (!this.idle) {
        this.flush(this.lastActivityTime);
        this.idle = true;
      }
      return;
    }

    this.flush(now);
  }

  private flush(now: number): void {
    const duration = Math.round((now - this.sessionStartTime) / 1000);
    if (duration >= MIN_SESSION_DURATION) {
      const entry: TimeEntry = {
        timestamp: now,
        duration,
        file: this.context.getFile(),
        language: this.context.getLanguage(),
        project: this.context.getProject(),
        author: this.context.getAuthor(),
        branch: this.context.getBranch(),
      };
      this.onEntryRecorded(entry);
    }

    this.sessionStartTime = now;
  }

  updateActivity(): void {
    const now = Date.now();
    if (this.idle) {
      this.sessionStartTime = now;
      this.idle = false;
    }
    this.lastActivityTime = now;
  }

  getSessionDuration(): number {
    return Math.round((Date.now() - this.sessionStartTime) / 1000);
  }

  setIdleThreshold(minutes: number): void {
    this.idleThresholdMs = minutes * 60 * 1000;
  }
}