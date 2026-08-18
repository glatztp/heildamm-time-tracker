import * as vscode from "vscode";
import * as fs from "fs";
import { StorageService, DailyStats } from "../storage/storage";
import { StatsService } from "../core/stats";
import { PrivacyAuditReport, PrivacyAuditService } from "../privacy/privacy-audit";
import { getLocalDateString } from "../core/constants";
import { StreakService } from "../streak";

interface DayStats {
  date: string;
  day: string;
  hours: number;
  minutes: number;
  files: number;
  totalSeconds: number;
}

interface DashboardPayload {
  total: { hours: number; minutes: number };
  todayStats: {
    hours: number;
    minutes: number;
    fileCount: number;
    languageCount: number;
  };
  totalDays: number;
  totalEntries: number;
  totalSeconds: number;
  avgHoursPerDay: number;
  streak: number;
  longestStreak: number;
  busyDay: { date: string; hours: number } | null;
  firstDate: string;
  lastDate: string;
  days: {
    date: string;
    label: string;
    hours: number;
    files: number;
    totalSeconds: number;
  }[];
  topFiles: {
    file: string;
    language: string;
    duration: number;
    label: string;
  }[];
  languages: { language: string; duration: number; label: string }[];
  projects: {
    project: string;
    duration: number;
    fileCount: number;
    label: string;
  }[];
  branches: { branch: string; duration: number; label: string }[];
  weekdays: {
    labelPt: string;
    labelEn: string;
    avgSeconds: number;
    totalSeconds: number;
    days: number;
  }[];
  months: { month: string; hours: number; label: string }[];
  hours: { hour: number; duration: number }[];
  weekComparison: { thisWeek: number; lastWeek: number; deltaPercent: number | null };
}

export class WebviewPanel {
  private panel: vscode.WebviewPanel | undefined;
  private storage: StorageService;
  private stats: StatsService;
  private privacyAudit: PrivacyAuditService;
  private streakService = new StreakService();
  private showIntroThisTime = false;

  constructor(
    storage: StorageService,
    stats: StatsService,
    privacyAudit: PrivacyAuditService,
  ) {
    this.storage = storage;
    this.stats = stats;
    this.privacyAudit = privacyAudit;
  }

  /**
   * Single source of truth for everything the dashboard renders. Used both
   * for the initial HTML paint and for live updates, so a running dashboard
   * never drifts from what a fresh reload would show.
   */
  private buildDashboardPayload(): DashboardPayload {
    const allData = this.storage.getAllData();
    const todayData = this.storage.getTodayData();

    const total = this.stats.calculateTotal(allData);
    const todayStats = this.stats.getTodayStats(todayData);
    const topFiles = this.stats.getTopFiles(allData, 30);
    const languages = this.stats.getLanguageBreakdown(allData);
    const projects = this.stats.getProjectBreakdown(allData);
    const branches = this.stats.getBranchBreakdown(allData);
    const hourBreakdown = this.stats.getHourBreakdown(allData);
    const weekComparison = this.stats.getWeekComparison(allData);

    const dayStats = this.getDayStats(allData);
    const totalDays = dayStats.length;
    const totalSeconds = allData.reduce(
      (s, d) => s + d.entries.reduce((ss, e) => ss + e.duration, 0),
      0,
    );
    const totalEntries = allData.reduce((s, d) => s + d.entries.length, 0);
    const avgHoursPerDay =
      totalDays > 0 ? (total.hours + total.minutes / 60) / totalDays : 0;
    const busyDay =
      dayStats.length > 0
        ? [...dayStats].sort((a, b) => b.totalSeconds - a.totalSeconds)[0]
        : null;
    const streakInfo = this.streakService.calculate(allData);
    const streak = streakInfo.current;
    const longestStreak = streakInfo.longest;

    const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
    const weekdayCounts = [0, 0, 0, 0, 0, 0, 0];
    dayStats.forEach((d) => {
      const dow = new Date(d.date + "T00:00:00").getDay();
      weekdayTotals[dow] += d.totalSeconds;
      weekdayCounts[dow]++;
    });

    const monthMap: Record<string, number> = {};
    dayStats.forEach((d) => {
      const m = d.date.slice(0, 7);
      monthMap[m] = (monthMap[m] || 0) + d.totalSeconds;
    });
    const monthData = Object.entries(monthMap).sort(([a], [b]) =>
      a.localeCompare(b),
    );

    const chartDays = [...dayStats].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    return {
      total,
      todayStats,
      totalDays,
      totalEntries,
      totalSeconds,
      avgHoursPerDay,
      streak,
      longestStreak,
      busyDay: busyDay ? { date: busyDay.date, hours: busyDay.hours } : null,
      firstDate: chartDays.length > 0 ? chartDays[0].date : "—",
      lastDate:
        chartDays.length > 0 ? chartDays[chartDays.length - 1].date : "—",
      days: chartDays.map((d) => ({
        date: d.date,
        label: d.day,
        hours: +(d.hours + d.minutes / 60).toFixed(2),
        files: d.files,
        totalSeconds: d.totalSeconds,
      })),
      topFiles: topFiles.map((f) => ({
        file: f.file,
        language: f.language,
        duration: f.duration,
        label: this.stats.formatDuration(f.duration),
      })),
      languages: languages.map((l) => ({
        language: l.language,
        duration: l.duration,
        label: this.stats.formatDuration(l.duration),
      })),
      projects: projects.map((p) => ({
        project: p.project,
        duration: p.duration,
        fileCount: p.fileCount,
        label: this.stats.formatDuration(p.duration),
      })),
      branches: branches.map((b) => ({
        branch: b.branch,
        duration: b.duration,
        label: this.stats.formatDuration(b.duration),
      })),
      weekdays: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map(
        (labelPt, i) => ({
          labelPt,
          labelEn: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][i],
          avgSeconds:
            weekdayCounts[i] > 0 ? weekdayTotals[i] / weekdayCounts[i] : 0,
          totalSeconds: weekdayTotals[i],
          days: weekdayCounts[i],
        }),
      ),
      months: monthData.map(([month, secs]) => ({
        month,
        hours: +(secs / 3600).toFixed(1),
        label: new Date(month + "-01").toLocaleDateString("en", {
          month: "short",
          year: "2-digit",
        }),
      })),
      hours: hourBreakdown,
      weekComparison,
    };
  }

  notifyDataUpdate(): void {
    if (!this.panel) return;
    this.panel.webview.postMessage({
      type: "dataUpdate",
      data: this.buildDashboardPayload(),
    });
  }

  notifyPrivacyAudit(report: PrivacyAuditReport): void {
    if (!this.panel) return;
    this.panel.webview.postMessage({ type: "privacyAudit", data: report });
  }

  /**
   * @param showIntro Whether to render the full-page intro/hero block this
   * time. The caller (core/extension.ts) decides this from persisted global
   * state — it's true only the very first time the user ever opens the
   * dashboard, never again after that.
   */
  show(extensionUri: vscode.Uri, showIntro: boolean): void {
    this.showIntroThisTime = showIntro;

    if (this.panel) {
      this.panel.reveal(vscode.ViewColumn.Two);
      this.panel.webview.html = this.getHtmlContent();
      return;
    }

    this.panel = vscode.window.createWebviewPanel(
      "heildammTracker",
      "Heildamm — Time Tracker",
      vscode.ViewColumn.Two,
      { enableScripts: true },
    );

    this.panel.webview.html = this.getHtmlContent();

    this.panel.webview.onDidReceiveMessage((message) => {
      if (message.command === "privacyAudit") {
        const report = this.privacyAudit.run();
        this.notifyPrivacyAudit(report);
      }
      if (message.command === "exportCardImage") {
        this.handleExportCardImage(message.dataUrl);
      }
      if (message.command === "disableTelemetry") {
        this.handleDisableTelemetry(message.configKey);
      }
    });

    this.panel.onDidDispose(() => {
      this.panel = undefined;
    });
  }

  private async handleExportCardImage(dataUrl: string): Promise<void> {
    const match = /^data:image\/png;base64,(.+)$/.exec(dataUrl || "");
    if (!match) return;

    const uri = await vscode.window.showSaveDialog({
      filters: { Images: ["png"] },
      defaultUri: vscode.Uri.file(`heildamm-card-${getLocalDateString()}.png`),
    });
    if (!uri) return;

    fs.writeFileSync(uri.fsPath, Buffer.from(match[1], "base64"));
    vscode.window.showInformationMessage("Heildamm card saved.");
  }

  private async handleDisableTelemetry(configKey: string): Promise<void> {
    if (!configKey) return;
    const choice = await vscode.window.showWarningMessage(
      `Set "${configKey}" to false in your user settings?`,
      "Yes",
      "No",
    );
    if (choice !== "Yes") return;

    try {
      await vscode.workspace
        .getConfiguration()
        .update(configKey, false, vscode.ConfigurationTarget.Global);
      vscode.window.showInformationMessage(`${configKey} set to false.`);
    } catch (error) {
      vscode.window.showErrorMessage(`Could not update ${configKey}: ${error}`);
    }
  }

  private getHtmlContent(): string {
    const payload = this.buildDashboardPayload();
    const initialDataJson = JSON.stringify(payload);
    const showIntro = this.showIntroThisTime;

    const heroHtml = !showIntro
      ? ""
      : /* html */ `
  <div class="hero">
    <div class="hero-title">
      <div class="line1">HEILDAMM</div>
      <div class="line2">TIME TRACKER</div>
    </div>
    <div class="hero-sub">
      <div class="hero-sub-text">Extensão VS Code — tempo de código, 100% local</div>
      <div class="hero-arrow">→</div>
    </div>
    <div class="hero-features">
      <div class="hero-col">
        <div class="hero-item">Zero telemetria</div>
        <div class="hero-item">Sem conta, sem nuvem</div>
        <div class="hero-item" style="border-bottom:none">Dados criptografados no disco</div>
      </div>
      <div class="hero-col">
        <div class="hero-item">Por arquivo, linguagem, projeto, branch</div>
        <div class="hero-item">Dashboard em tempo real</div>
        <div class="hero-item" style="border-bottom:none">Metas diárias &amp; streaks</div>
      </div>
    </div>
  </div>`;

    return /* html */ `<!DOCTYPE html>
<html lang="pt">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>Heildamm</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@400;500;700&display=swap');

:root {
  --p:      #a855f7;
  --p-dim:  #7c5fc4;
  --p-dim2: #5f4d8a;
  --p-dim3: #3d3352;
  --bg:     #141218;
  --panel:  #1a1720;
  --bdr:    #2c2733;
  --fg:     #f2eef8;
  --muted:  #8d829f;
  --muted2: #b3a9c4;
  --track:  #232030;
  --sans:   'Space Grotesk', sans-serif;
  --mono:   'JetBrains Mono', monospace;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin:0; background:var(--bg); color:var(--fg); font-family:var(--sans); font-size:14px; line-height:1.5; }
a { color:var(--p); text-decoration:underline; text-decoration-thickness:2px; }
a:hover { color:#e9e1ff; }
::-webkit-scrollbar { width:8px; height:8px; }
::-webkit-scrollbar-track { background:transparent; }
::-webkit-scrollbar-thumb { background:var(--bdr); }

.topbar {
  position:sticky; top:0; z-index:20;
  display:flex; align-items:center; justify-content:space-between;
  padding:18px 40px; border-bottom:3px solid var(--bdr); background:var(--bg);
}
.wordmark { font-family:var(--mono); font-weight:700; font-size:15px; letter-spacing:.5px; }
.wordmark span { color:var(--p); }
.nav-links { display:flex; align-items:center; gap:28px; font-family:var(--mono); font-size:13px; letter-spacing:.5px; }
.nav-links a { color:var(--muted2); text-decoration:none; transition:color .15s; }
.nav-links a:hover { color:var(--p); }
.btn-outline {
  font-family:var(--mono); font-size:12px; font-weight:700; background:none;
  border:2px solid var(--p); color:var(--p); padding:8px 14px; cursor:pointer;
  text-transform:uppercase; letter-spacing:1px;
}
.btn-outline:hover { background:rgba(168,85,247,0.12); }

.hero { padding:64px 40px 40px; border-bottom:3px solid var(--bdr); }
.hero-title { font-size:clamp(48px,9vw,128px); font-weight:700; line-height:.92; letter-spacing:-2px; }
.hero-title .line2 { color:transparent; -webkit-text-stroke:2px var(--p); }
.hero-sub { display:flex; align-items:center; gap:14px; margin-top:18px; }
.hero-sub-text { font-family:var(--mono); font-weight:700; font-size:16px; letter-spacing:1px; text-transform:uppercase; }
.hero-arrow { width:34px; height:34px; border:2px solid var(--fg); border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:16px; flex-shrink:0; }
.hero-features { display:grid; grid-template-columns:1fr 1fr; gap:0; margin-top:36px; border-top:2px solid var(--bdr); max-width:720px; }
.hero-col + .hero-col { border-left:1px solid var(--bdr); padding-left:20px; }
.hero-item { padding:10px 0; border-bottom:1px solid var(--bdr); font-family:var(--mono); font-size:13px; color:var(--muted2); }

.section { padding:56px 40px 0; }
.section-head { display:flex; align-items:baseline; gap:16px; border-bottom:3px solid var(--p); padding-bottom:16px; margin-bottom:32px; }
.section-num { font-family:var(--mono); font-size:14px; color:var(--p); font-weight:700; }
.section-title { font-size:clamp(32px,5vw,60px); font-weight:700; letter-spacing:-1px; }
.section-desc { font-family:var(--mono); font-size:13px; color:var(--muted); max-width:640px; margin-bottom:20px; }

.kpi-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:0; border:2px solid var(--bdr); background:var(--panel); margin-bottom:32px; }
.kpi-cell { padding:24px 20px; border-right:2px solid var(--bdr); border-bottom:2px solid var(--bdr); }
.kpi-cell-label { font-family:var(--mono); font-size:11px; color:var(--muted); text-transform:uppercase; letter-spacing:1px; margin-bottom:8px; }
.kpi-cell-value { font-size:34px; font-weight:700; line-height:1; }
.kpi-cell-sub { font-family:var(--mono); font-size:12px; color:var(--p); margin-top:6px; }
.kpi-cell-sub.up { color:#4ade80; }
.kpi-cell-sub.down { color:#f87171; }

.card { border:2px solid var(--bdr); background:var(--panel); padding:24px; margin-bottom:32px; }
.card-title { font-family:var(--mono); font-size:13px; font-weight:700; letter-spacing:1px; margin-bottom:16px; text-transform:uppercase; }
.card-title .hint { color:var(--muted); font-weight:400; text-transform:none; letter-spacing:0; }

.grid-2 { display:grid; grid-template-columns:1.3fr 1fr; gap:24px; margin-bottom:32px; }
.grid-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:24px; margin-bottom:32px; border:2px solid var(--bdr); background:var(--panel); padding:24px; }
@media (max-width: 900px) { .grid-2, .grid-3, .hero-features { grid-template-columns:1fr; } }

.bar-row { margin-bottom:14px; }
.bar-row-top { display:flex; justify-content:space-between; font-family:var(--mono); font-size:12px; margin-bottom:5px; }
.bar-row-top span:last-child { color:var(--p); }
.bar-track { background:var(--track); height:8px; }
.bar-fill { background:var(--p); height:100%; }

.heat-wrap { display:flex; gap:8px; overflow-x:auto; padding-bottom:8px; }
.heat-wd-col { display:flex; flex-direction:column; gap:3px; flex-shrink:0; }
.heat-wd-col span { width:24px; height:11px; font-family:var(--mono); font-size:9px; color:var(--muted); line-height:11px; }
.heat-week { display:flex; flex-direction:column; gap:4px; }
.heat-cell { width:11px; height:11px; flex-shrink:0; border-radius:2.5px; cursor:pointer; }
.heat-cell.today { box-shadow: inset 0 0 0 1.5px var(--fg); }
.heat-legend { display:flex; align-items:center; gap:6px; margin-top:10px; font-family:var(--mono); font-size:11px; color:var(--muted); }
.heat-legend .heat-cell { flex-shrink:0; cursor:default; }

.top15-row { display:grid; grid-template-columns:110px 1fr 70px; align-items:center; gap:16px; padding:8px 0; border-bottom:1px solid var(--bdr); }
.top15-row:last-child { border-bottom:none; }
.top15-date { font-family:var(--mono); font-size:12px; color:var(--muted2); }
.top15-track { background:var(--track); height:14px; position:relative; }
.top15-fill { background:var(--p); height:100%; }
.top15-hours { font-family:var(--mono); font-size:13px; text-align:right; font-weight:700; }

.divider { border-top:3px solid var(--bdr); padding:20px 40px; font-family:var(--mono); font-size:12px; color:var(--muted); letter-spacing:1px; }

.filter-btn {
  font-family:var(--mono); font-size:12px; font-weight:700; padding:8px 16px; cursor:pointer;
  background:transparent; color:var(--fg); border:2px solid var(--bdr); text-transform:uppercase;
}
.filter-btn.active { background:var(--p); color:#141218; border-color:var(--p); }

.ext-card { border:2px solid var(--bdr); padding:24px; margin-bottom:16px; border-left-width:8px; background:var(--panel); }
.ext-row { display:grid; grid-template-columns:1fr auto auto; gap:24px; align-items:center; }
.ext-name { font-size:20px; font-weight:700; }
.ext-pub { font-family:var(--mono); font-size:12px; color:var(--muted); margin-top:4px; }
.ext-score { font-family:var(--mono); font-size:36px; font-weight:700; line-height:1; text-align:right; }
.ext-score-label { font-family:var(--mono); font-size:11px; color:var(--muted); text-align:right; }
.ext-level { font-family:var(--mono); font-size:13px; font-weight:700; text-transform:uppercase; letter-spacing:1px; padding:10px 16px; white-space:nowrap; }
.ext-signals { display:flex; gap:10px; flex-wrap:wrap; margin-top:16px; }
.ext-signal { font-family:var(--mono); font-size:11px; padding:6px 10px; background:var(--bg); color:var(--muted2); border:1px solid var(--bdr); }
.ext-signal .cat { color:var(--p); }
.ext-disable {
  margin-top:16px; font-family:var(--mono); font-size:12px; font-weight:700; background:none;
  border:2px solid var(--p); color:var(--p); padding:8px 16px; cursor:pointer;
}
.ext-empty { font-family:var(--mono); font-size:13px; color:var(--muted); padding:24px 0; }

.show-more-btn {
  display:block; width:100%; margin-top:6px; font-family:var(--mono); font-size:11px;
  color:var(--muted); background:none; border:1px dashed var(--bdr); padding:8px;
  cursor:pointer; text-align:center; text-transform:uppercase; letter-spacing:.5px;
}
.show-more-btn:hover { color:var(--p); border-color:var(--p); }

.zoom-reset-btn {
  font-family:var(--mono); font-size:11px; font-weight:700; color:var(--p);
  background:rgba(168,85,247,0.10); border:1px solid var(--p); padding:5px 12px;
  cursor:pointer; border-radius:4px; text-transform:uppercase; letter-spacing:.5px; flex-shrink:0;
}
.zoom-reset-btn:hover { background:rgba(168,85,247,0.2); }

.modal-overlay { position:fixed; inset:0; background:rgba(10,9,13,0.82); display:none; align-items:center; justify-content:center; z-index:50; padding:24px; }
.modal-overlay.open { display:flex; }
.export-card-wrap { display:flex; flex-direction:column; align-items:center; gap:14px; }
#export-canvas { max-height:78vh; width:auto; box-shadow:0 24px 70px rgba(0,0,0,0.5); border-radius:4px; }
.export-actions { display:flex; gap:10px; }
.btn-solid { font-family:var(--mono); font-size:13px; font-weight:700; background:var(--p); border:1px solid var(--p); color:#141218; padding:10px 18px; cursor:pointer; letter-spacing:.5px; }
.btn-plain { font-family:var(--mono); font-size:13px; font-weight:700; background:none; border:1px solid var(--bdr); color:var(--muted); padding:10px 18px; cursor:pointer; }

.tt { position:fixed; background:#1a1720; border:1px solid var(--bdr); padding:8px 11px; font-family:var(--mono); font-size:11px; pointer-events:none; opacity:0; transition:opacity .1s; z-index:999; line-height:1.6; }
.tt.on { opacity:1; }

/* ── Motion language: everything reveals itself — lines draw in, grids
   grow in with a short stagger. One consistent easing throughout. ── */
@keyframes heatIn  { from { opacity:0; transform:scale(.35); } to { opacity:1; transform:scale(1); } }
@keyframes wedgeIn { from { opacity:0; transform:scale(0); }   to { opacity:1; transform:scale(1); } }
@keyframes donutIn { from { opacity:0; transform:rotate(-90deg) scale(.6); } to { opacity:1; transform:rotate(-90deg) scale(1); } }
.heat-cell { transition: transform .15s ease; }
.heat-cell:hover { transform: scale(1.5); position:relative; z-index:2; }
.wedge-path { transform-origin: 100px 100px; transition: opacity .15s ease; }
.wedge-path:hover { opacity: .72; }
.lang-ring-g { transform-origin: 90px 90px; animation: donutIn .7s cubic-bezier(.16,1,.3,1) both; }
.bar-fill, .top15-fill { transition: width .8s cubic-bezier(.16,1,.3,1); }
.chart-line { transition: stroke-dashoffset 1s cubic-bezier(.16,1,.3,1); }
</style>
</head>
<body>

<div class="topbar">
  <div class="wordmark">HEILDAMM<span>.TT</span></div>
  <div class="nav-links">
    <a href="#metricas">01 · MÉTRICAS</a>
    <a href="#auditoria">02 · AUDITORIA</a>
    <button class="btn-outline" onclick="openExportPreview()">Exportar ↓</button>
  </div>
</div>
${heroHtml}

<div id="metricas" class="section">
  <div class="section-head">
    <div class="section-num">01</div>
    <div class="section-title">MÉTRICAS</div>
  </div>

  <div class="kpi-grid" id="kpi-grid"></div>

  <div class="card">
    <div class="card-title" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
      <span>Atividade diária <span class="hint" id="daily-hint">— arraste para dar zoom</span></span>
      <button class="zoom-reset-btn" id="daily-zoom-reset" style="display:none" onclick="resetDailyZoom()">↺ Ver tudo</button>
    </div>
    <svg id="daily-svg" viewBox="0 0 800 160" style="width:100%;height:auto;aspect-ratio:800/160;display:block;cursor:crosshair;"></svg>
  </div>

  <div class="card">
    <div class="card-title">Heatmap — últimas 52 semanas <span class="hint">— clique num dia para focar o mês no gráfico acima</span></div>
    <div class="heat-wrap">
      <div class="heat-wd-col" id="heat-wd-col"></div>
      <div class="heat-wrap" id="heat-grid" style="gap:4px;"></div>
    </div>
    <div class="heat-legend">
      <span>menos</span>
      <div class="heat-cell" style="background:var(--track)"></div>
      <div class="heat-cell" style="background:var(--p-dim3)"></div>
      <div class="heat-cell" style="background:var(--p-dim2)"></div>
      <div class="heat-cell" style="background:var(--p)"></div>
      <span>mais</span>
      <span id="heat-total" style="margin-left:auto;color:var(--muted2);"></span>
    </div>
  </div>

  <div class="grid-2">
    <div class="card" style="margin-bottom:0">
      <div class="card-title">Horas por mês</div>
      <svg id="month-svg" viewBox="0 0 400 140" style="width:100%;height:auto;aspect-ratio:400/140;display:block;"></svg>
    </div>
    <div class="card" style="margin-bottom:0">
      <div class="card-title">Hora do dia mais produtiva</div>
      <svg id="hour-svg" viewBox="0 0 200 200" style="width:100%;max-width:200px;height:auto;aspect-ratio:1/1;display:block;margin:0 auto;"></svg>
      <div id="peak-hour-label" style="font-family:var(--mono);font-size:12px;color:var(--p);margin-top:8px;text-align:center;"></div>
    </div>
  </div>

  <div class="card">
    <div class="card-title">Top 15 dias</div>
    <div id="top15-list"></div>
  </div>

  <div class="grid-3">
    <div>
      <div class="card-title">Projetos</div>
      <div id="projects-list"></div>
    </div>
    <div>
      <div class="card-title">Branches</div>
      <div id="branches-list"></div>
    </div>
    <div>
      <div class="card-title">Arquivos</div>
      <div id="files-list"></div>
    </div>
  </div>

  <div class="card">
    <div class="card-title">Linguagens</div>
    <div style="display:flex;align-items:center;gap:40px;flex-wrap:wrap;">
      <svg id="lang-svg" viewBox="0 0 180 180" style="width:150px;height:150px;flex-shrink:0;"></svg>
      <div id="lang-legend" style="display:flex;flex-direction:column;gap:10px;"></div>
    </div>
  </div>
</div>

<div class="divider">— DIVISOR —</div>

<div id="auditoria" class="section" style="padding-bottom:80px;">
  <div class="section-head">
    <div class="section-num">02</div>
    <div class="section-title">AUDITORIA DE PRIVACIDADE</div>
  </div>
  <div class="section-desc">Avalia o risco de telemetria das outras extensões instaladas no seu VS Code. Não é log de acesso — é análise estática de comportamento declarado.</div>

  <div id="pa-empty" style="padding:24px 0;">
    <button class="btn-solid" onclick="runPrivacyAudit()">Rodar Scan</button>
  </div>

  <div id="pa-results" style="display:none;">
    <div style="display:flex;gap:10px;margin-bottom:36px;flex-wrap:wrap;" id="pa-filters"></div>
    <div id="pa-list"></div>
  </div>
</div>

<div class="modal-overlay" id="export-overlay">
  <div class="export-card-wrap">
    <canvas id="export-canvas"></canvas>
    <div class="export-actions">
      <button class="btn-plain" onclick="closeExportPreview()">Cancelar</button>
      <button class="btn-solid" onclick="downloadExportCard()">Baixar card ↓</button>
    </div>
  </div>
</div>

<div class="tt" id="tt"></div>

<script>
const ACCENT = '#a855f7';
const RISK_META = {
  high:    { label: 'ALTO',         color: '#f87171',  textColor: '#141218' },
  medium:  { label: 'MÉDIO',        color: '#fb923c',  textColor: '#141218' },
  low:     { label: 'BAIXO',        color: '#facc15',  textColor: '#141218' },
  safe:    { label: 'SEGURO',       color: '#4ade80',  textColor: '#141218' },
  unknown: { label: 'DESCONHECIDO', color: '#8d829f',  textColor: '#141218' },
};

let SUMMARY = ${initialDataJson};
let _lastReport = null;
let _riskFilter = 'todos';

const vscode = acquireVsCodeApi();

function fmtSecs(s) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h > 0 ? h + 'h ' + m + 'm' : m + 'm';
}
function heatColor(hours) {
  if (!hours) return getComputedStyle(document.documentElement).getPropertyValue('--track').trim() || '#232030';
  if (hours < 1) return '#3d3352';
  if (hours < 2) return '#5f4d8a';
  if (hours < 3) return '#7c5fc4';
  return ACCENT;
}
function localDateStr(d) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}
const MONTH_PT = {'01':'Jan','02':'Fev','03':'Mar','04':'Abr','05':'Mai','06':'Jun','07':'Jul','08':'Ago','09':'Set','10':'Out','11':'Nov','12':'Dez'};

const tt = document.getElementById('tt');
function showTip(e, html) {
  tt.innerHTML = html;
  const x = Math.min(e.clientX + 14, window.innerWidth - 200);
  const y = Math.max(e.clientY - 10, 8);
  tt.style.left = x + 'px'; tt.style.top = y + 'px';
  tt.classList.add('on');
}
function hideTip() { tt.classList.remove('on'); }

function renderKpis() {
  const s = SUMMARY;
  const wc = s.weekComparison;
  const wcCls = wc.deltaPercent === null ? '' : (wc.deltaPercent > 0 ? 'up' : wc.deltaPercent < 0 ? 'down' : '');
  const wcArrow = wc.deltaPercent === null ? '' : (wc.deltaPercent > 0 ? '▲ ' : wc.deltaPercent < 0 ? '▼ ' : '');
  const wcSub = wc.deltaPercent === null ? 'sem dado da semana passada' : (wcArrow + Math.abs(wc.deltaPercent) + '% vs semana passada');

  const kpis = [
    { label: 'Total', value: s.total.hours + 'h ' + s.total.minutes + 'm' },
    { label: 'Hoje', value: s.todayStats.hours + 'h ' + s.todayStats.minutes + 'm', sub: s.todayStats.fileCount + ' arquivos' },
    { label: 'Dias ativos', value: String(s.totalDays) },
    { label: 'Streak atual', value: s.streak + (s.streak === 1 ? ' dia' : ' dias'), sub: 'recorde: ' + s.longestStreak },
    { label: 'Média/dia', value: s.avgHoursPerDay.toFixed(1) + 'h' },
    { label: 'Dia de pico', value: (s.busyDay ? s.busyDay.hours : 0) + 'h', sub: s.busyDay ? s.busyDay.date : '—' },
    { label: 'Sessões', value: String(s.totalEntries) },
    { label: 'Esta semana', value: fmtSecs(wc.thisWeek), sub: wcSub, subClass: wcCls },
  ];

  document.getElementById('kpi-grid').innerHTML = kpis.map(k =>
    '<div class="kpi-cell">' +
      '<div class="kpi-cell-label">' + k.label + '</div>' +
      '<div class="kpi-cell-value">' + k.value + '</div>' +
      (k.sub ? '<div class="kpi-cell-sub' + (k.subClass ? ' ' + k.subClass : '') + '">' + k.sub + '</div>' : '') +
    '</div>'
  ).join('');
}

function smoothPath(pts) {
  if (pts.length < 2) return '';
  if (pts.length === 2) return 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1) + ' L ' + pts[1].x.toFixed(1) + ' ' + pts[1].y.toFixed(1);
  let d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6, cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6, cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ' C ' + cp1x.toFixed(1) + ' ' + cp1y.toFixed(1) + ', ' + cp2x.toFixed(1) + ' ' + cp2y.toFixed(1) + ', ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
  }
  return d;
}

function animateLineDraw(path) {
  if (!path || !path.getTotalLength) return;
  const len = path.getTotalLength();
  path.style.strokeDasharray = String(len);
  path.style.strokeDashoffset = String(len);
  path.getBoundingClientRect();
  requestAnimationFrame(() => { path.style.strokeDashoffset = '0'; });
}

function fadeIn(el, delayMs) {
  if (!el) return;
  el.style.transition = 'opacity .4s ease ' + (delayMs / 1000) + 's';
  requestAnimationFrame(() => { el.style.opacity = '1'; });
}

function animateBarsIn(container) {
  const bars = container.querySelectorAll('[data-w]');
  requestAnimationFrame(() => { bars.forEach(b => { b.style.width = b.dataset.w + '%'; }); });
}

let _dailyZoom = null; // { fromDate, toDate } or null = show everything

function getZoomedDays() {
  if (!_dailyZoom) return SUMMARY.days;
  return SUMMARY.days.filter(d => d.date >= _dailyZoom.fromDate && d.date <= _dailyZoom.toDate);
}

function zoomDailyChartTo(fromDate, toDate) {
  _dailyZoom = { fromDate, toDate };
  renderDailyChart();
  document.getElementById('daily-svg').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function resetDailyZoom() {
  _dailyZoom = null;
  renderDailyChart();
}

function renderDailyChart() {
  const zoomed = !!_dailyZoom;
  const days = getZoomedDays();
  const svg = document.getElementById('daily-svg');
  document.getElementById('daily-zoom-reset').style.display = zoomed ? 'inline-block' : 'none';
  document.getElementById('daily-hint').textContent = zoomed
    ? '— ' + _dailyZoom.fromDate + ' → ' + _dailyZoom.toDate
    : '— arraste para dar zoom';

  if (!days.length) { svg.innerHTML = ''; return; }

  const maxH = Math.max(...days.map(d => d.hours), 0.1);
  const n = days.length;
  const pts = days.map((d, i) => ({
    x: n > 1 ? (i / (n - 1)) * 800 : 400,
    y: 150 - (d.hours / maxH) * 140,
    hours: d.hours, date: d.date,
  }));
  const linePath = smoothPath(pts);
  const areaPath = linePath + ' L ' + pts[n - 1].x.toFixed(1) + ' 150 L ' + pts[0].x.toFixed(1) + ' 150 Z';
  const peakIdx = days.reduce((best, d, i) => d.hours > days[best].hours ? i : best, 0);
  const peak = pts[peakIdx];

  svg.innerHTML =
    '<path d="' + areaPath + '" fill="' + ACCENT + '" opacity="0" class="chart-area"></path>' +
    '<path d="' + linePath + '" fill="none" stroke="' + ACCENT + '" stroke-width="2" stroke-linecap="round" class="chart-line"></path>' +
    '<circle cx="' + peak.x.toFixed(1) + '" cy="' + peak.y.toFixed(1) + '" r="5" fill="' + ACCENT + '" opacity="0" class="chart-peak"></circle>' +
    '<text x="' + peak.x.toFixed(1) + '" y="' + Math.max(12, peak.y - 12).toFixed(1) + '" fill="' + ACCENT + '" font-family="JetBrains Mono, monospace" font-size="12" text-anchor="middle" opacity="0" class="chart-peak">' + days[peakIdx].hours.toFixed(1) + 'h</text>' +
    '<rect class="brush-overlay" x="0" y="0" width="0" height="150" fill="' + ACCENT + '" opacity="0.14" style="display:none;pointer-events:none;"></rect>' +
    '<line class="crosshair" x1="0" y1="0" x2="0" y2="150" stroke="' + ACCENT + '" stroke-width="1" stroke-dasharray="3 3" opacity="0" style="pointer-events:none;"></line>' +
    '<circle class="crosshair-dot" r="4" fill="#f2eef8" stroke="' + ACCENT + '" stroke-width="2" opacity="0" style="pointer-events:none;"></circle>';

  animateLineDraw(svg.querySelector('.chart-line'));
  fadeIn(svg.querySelector('.chart-area'), 200);
  svg.querySelectorAll('.chart-peak').forEach(el => fadeIn(el, 900));

  const brushRect = svg.querySelector('.brush-overlay');
  const crosshair = svg.querySelector('.crosshair');
  const crosshairDot = svg.querySelector('.crosshair-dot');
  let dragStart = null;

  function xToRel(e) {
    const rect = svg.getBoundingClientRect();
    return (e.clientX - rect.left) * (800 / rect.width);
  }
  function nearestIdx(relX) {
    let nearest = 0, nearestDist = Infinity;
    pts.forEach((p, i) => { const dist = Math.abs(p.x - relX); if (dist < nearestDist) { nearestDist = dist; nearest = i; } });
    return nearest;
  }

  svg.onmousedown = (e) => {
    if (n < 3) return;
    dragStart = xToRel(e);
    brushRect.style.display = 'block';
    brushRect.setAttribute('x', String(dragStart));
    brushRect.setAttribute('width', '0');
  };

  svg.onmousemove = (e) => {
    const relX = xToRel(e);
    const idx = nearestIdx(relX);
    const p = pts[idx], d = days[idx];

    crosshair.setAttribute('x1', String(p.x)); crosshair.setAttribute('x2', String(p.x));
    crosshair.style.opacity = '0.5';
    crosshairDot.setAttribute('cx', String(p.x)); crosshairDot.setAttribute('cy', String(p.y));
    crosshairDot.style.opacity = '1';

    const draggingHint = dragStart !== null ? '<br><span style="opacity:.6">solte para dar zoom</span>' : '';
    showTip(e, '<b>' + d.date + '</b><br>' + d.hours.toFixed(2) + 'h · ' + d.files + ' arquivos' + draggingHint);

    if (dragStart !== null) {
      const x0 = Math.min(dragStart, relX), x1 = Math.max(dragStart, relX);
      brushRect.setAttribute('x', String(x0));
      brushRect.setAttribute('width', String(x1 - x0));
    }
  };

  svg.onmouseup = (e) => {
    if (dragStart !== null) {
      const relX = xToRel(e);
      const dragDistance = Math.abs(dragStart - relX);
      const i0 = nearestIdx(Math.min(dragStart, relX));
      const i1 = nearestIdx(Math.max(dragStart, relX));
      dragStart = null;
      brushRect.style.display = 'none';
      if (dragDistance > 12 && i1 - i0 >= 2) {
        zoomDailyChartTo(days[i0].date, days[i1].date);
        return;
      }
    }
  };

  svg.onmouseleave = () => {
    hideTip();
    crosshair.style.opacity = '0';
    crosshairDot.style.opacity = '0';
    dragStart = null;
    brushRect.style.display = 'none';
  };
}

function renderHeatmap() {
  const dayMap = {};
  SUMMARY.days.forEach(d => { dayMap[d.date] = d.hours; });

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const todayIso = localDateStr(today);
  const start = new Date(today);
  start.setDate(start.getDate() - 7 * 52 + 1);
  start.setDate(start.getDate() - start.getDay());

  const wdCol = document.getElementById('heat-wd-col');
  const grid = document.getElementById('heat-grid');
  wdCol.innerHTML = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(l => '<span>' + l + '</span>').join('');
  grid.innerHTML = '';

  let yearTotal = 0;
  let cur = new Date(start);
  let i = 0;
  while (cur <= today) {
    const week = document.createElement('div');
    week.className = 'heat-week';
    for (let d = 0; d < 7 && cur <= today; d++, i++) {
      const iso = localDateStr(cur);
      const hrs = dayMap[iso] || 0;
      yearTotal += hrs;
      const cell = document.createElement('div');
      cell.className = 'heat-cell' + (iso === todayIso ? ' today' : '');
      cell.style.background = heatColor(hrs);
      cell.style.animation = 'heatIn .3s ease both';
      cell.style.animationDelay = (i * 1.2) + 'ms';
      cell.addEventListener('mouseenter', e => showTip(e, '<b>' + iso + '</b><br>' + hrs.toFixed(1) + 'h' + (iso === todayIso ? ' · hoje' : '')));
      cell.addEventListener('mouseleave', hideTip);
      cell.addEventListener('click', () => {
        const d0 = new Date(iso + 'T00:00:00');
        const from = new Date(d0.getFullYear(), d0.getMonth(), 1);
        const to = new Date(d0.getFullYear(), d0.getMonth() + 1, 0);
        zoomDailyChartTo(localDateStr(from), localDateStr(to));
      });
      week.appendChild(cell);
      cur.setDate(cur.getDate() + 1);
    }
    grid.appendChild(week);
  }

  document.getElementById('heat-total').textContent = Math.round(yearTotal) + 'h nas últimas 52 semanas';
}

function renderMonthly() {
  const months = SUMMARY.months;
  const svg = document.getElementById('month-svg');
  if (!months.length) { svg.innerHTML = ''; return; }

  const maxH = Math.max(...months.map(m => m.hours), 0.1);
  const n = months.length;
  const pts = months.map((m, i) => {
    const x = n > 1 ? (i / (n - 1)) * 400 : 200;
    const y = 115 - (m.hours / maxH) * 90;
    const label = MONTH_PT[m.month.slice(5, 7)] + '/' + m.month.slice(2, 4);
    return { x, y, hours: m.hours, label };
  });
  const linePath = smoothPath(pts);

  svg.innerHTML = '<path d="' + linePath + '" fill="none" stroke="' + ACCENT + '" stroke-width="2.5" stroke-linecap="round" class="chart-line"></path>' +
    pts.map(p =>
      '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4" fill="' + ACCENT + '" opacity="0" class="chart-peak"></circle>' +
      '<text x="' + p.x.toFixed(1) + '" y="' + Math.max(12, p.y - 12).toFixed(1) + '" fill="#f2eef8" font-family="JetBrains Mono, monospace" font-size="11" text-anchor="middle" opacity="0" class="chart-peak">' + p.hours + 'h</text>' +
      '<text x="' + p.x.toFixed(1) + '" y="135" fill="#8d829f" font-family="JetBrains Mono, monospace" font-size="10" text-anchor="middle" opacity="0" class="chart-peak">' + p.label + '</text>'
    ).join('');

  animateLineDraw(svg.querySelector('.chart-line'));
  svg.querySelectorAll('.chart-peak').forEach(el => fadeIn(el, 700));

  svg.onmousemove = (e) => {
    const rect = svg.getBoundingClientRect();
    const relX = (e.clientX - rect.left) * (400 / rect.width);
    let nearest = 0, nearestDist = Infinity;
    pts.forEach((p, i) => { const dist = Math.abs(p.x - relX); if (dist < nearestDist) { nearestDist = dist; nearest = i; } });
    showTip(e, '<b>' + pts[nearest].label + '</b><br>' + pts[nearest].hours + 'h');
  };
  svg.onmouseleave = hideTip;
}

function polar(cx, cy, r, deg) {
  const rad = (deg - 90) * Math.PI / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function renderHourWedges() {
  const hours = SUMMARY.hours;
  const svg = document.getElementById('hour-svg');
  const maxDur = Math.max(...hours.map(h => h.duration), 1);

  const wedges = hours.map(h => {
    const rOuter = 16 + (h.duration / maxDur) * 74;
    const a0 = h.hour * 15, a1 = a0 + 15;
    const p1 = polar(100, 100, rOuter, a0), p2 = polar(100, 100, rOuter, a1);
    const color = h.duration === maxDur && h.duration > 0 ? ACCENT : heatColor((h.duration / maxDur) * 3);
    const d = 'M 100 100 L ' + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1) + ' A ' + rOuter.toFixed(1) + ' ' + rOuter.toFixed(1) + ' 0 0 1 ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1) + ' Z';
    return { d, color, hour: h.hour, duration: h.duration };
  });

  svg.innerHTML = wedges.map(w =>
    '<path class="wedge-path" d="' + w.d + '" fill="' + w.color + '" data-hour="' + w.hour + '" data-dur="' + w.duration + '" style="animation:wedgeIn .4s cubic-bezier(.34,1.56,.64,1) both;animation-delay:' + (w.hour * 15) + 'ms"></path>'
  ).join('') + '<circle cx="100" cy="100" r="12" fill="#141218"></circle>';

  Array.from(svg.querySelectorAll('path')).forEach(p => {
    p.addEventListener('mouseenter', e => showTip(e, p.dataset.hour + 'h — ' + fmtSecs(+p.dataset.dur)));
    p.addEventListener('mouseleave', hideTip);
  });

  const totalDur = hours.reduce((s, h) => s + h.duration, 0);
  const peak = hours.reduce((a, b) => b.duration > a.duration ? b : a, hours[0]);
  document.getElementById('peak-hour-label').textContent = totalDur > 0
    ? 'Pico às ' + peak.hour + 'h · ' + Math.round(peak.duration / totalDur * 100) + '%'
    : 'Sem dados ainda';
}

function renderTop15() {
  const days = [...SUMMARY.days].sort((a, b) => b.hours - a.hours).slice(0, 15);
  const maxH = Math.max(...days.map(d => d.hours), 0.1);
  const container = document.getElementById('top15-list');
  container.innerHTML = days.map(d =>
    '<div class="top15-row">' +
      '<div class="top15-date">' + d.date + '</div>' +
      '<div class="top15-track"><div class="top15-fill" style="width:0" data-w="' + Math.round((d.hours / maxH) * 100) + '"></div></div>' +
      '<div class="top15-hours">' + d.hours.toFixed(1) + 'h</div>' +
    '</div>'
  ).join('');
  animateBarsIn(container);
}

const SHOW_MORE_CAP = 5;

function toggleShowMore(elId, btn) {
  const rest = document.querySelector('#' + elId + ' .show-more-rest');
  if (!rest) return;
  const isHidden = rest.style.display === 'none';
  rest.style.display = isHidden ? 'block' : 'none';
  btn.textContent = isHidden
    ? 'Mostrar menos ↑'
    : ('Mostrar mais (' + rest.children.length + ') ↓');
  if (isHidden) animateBarsIn(rest);
}

function renderRankedList(elId, items, nameKey) {
  const total = SUMMARY.totalSeconds || 1;
  const container = document.getElementById(elId);
  const visible = items.slice(0, SHOW_MORE_CAP);
  const rest = items.slice(SHOW_MORE_CAP);

  const rowHtml = (it) => {
    const pct = Math.round((it.duration / total) * 100);
    const name = String(it[nameKey]).split(/[\\\\/]/).pop() || it[nameKey];
    return '<div class="bar-row">' +
      '<div class="bar-row-top"><span>' + name + '</span><span>' + pct + '%</span></div>' +
      '<div class="bar-track"><div class="bar-fill" style="width:0" data-w="' + pct + '"></div></div>' +
    '</div>';
  };

  let html = visible.map(rowHtml).join('');
  if (rest.length) {
    html += '<div class="show-more-rest" style="display:none">' + rest.map(rowHtml).join('') + '</div>' +
      '<button class="show-more-btn" onclick="toggleShowMore(\\'' + elId + '\\', this)">Mostrar mais (' + rest.length + ') ↓</button>';
  }
  container.innerHTML = html;
  animateBarsIn(container);
}

function renderLanguages() {
  const langs = [...SUMMARY.languages].sort((a, b) => b.duration - a.duration);
  const total = langs.reduce((s, l) => s + l.duration, 0) || 1;
  const TOP_N = 5;
  const top = langs.slice(0, TOP_N);
  const restDuration = langs.slice(TOP_N).reduce((s, l) => s + l.duration, 0);
  const items = restDuration > 0 ? top.concat([{ language: 'Outras', duration: restDuration }]) : top;

  const colors = ['#a855f7', '#c084fc', '#7c3aed', '#9333ea', '#5b21b6', '#3d3352'];
  const circumference = 2 * Math.PI * 70;
  let cumulative = 0;

  const segs = items.map((l, i) => {
    const percent = Math.round((l.duration / total) * 100);
    const segLen = (percent / 100) * circumference;
    const dashArray = segLen.toFixed(1) + ' ' + Math.max(circumference - segLen, 0).toFixed(1);
    const dashOffset = -cumulative;
    cumulative += segLen;
    return { language: l.language, percent, color: colors[i % colors.length], dashArray, dashOffset };
  });

  document.getElementById('lang-svg').innerHTML =
    '<g class="lang-ring-g">' +
    segs.map(s => '<circle cx="90" cy="90" r="70" fill="none" stroke="' + s.color + '" stroke-width="24" stroke-dasharray="' + s.dashArray + '" stroke-dashoffset="' + s.dashOffset + '"></circle>').join('') +
    '</g>';

  document.getElementById('lang-legend').innerHTML = segs.map(s =>
    '<div style="display:flex;align-items:center;gap:8px;font-family:var(--mono);font-size:12px;color:var(--muted2);max-width:200px;">' +
      '<div style="width:9px;height:9px;border-radius:2px;background:' + s.color + ';flex-shrink:0;"></div>' +
      '<span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + s.language + '</span>' +
      '<span style="color:var(--fg);font-weight:700;flex-shrink:0;">' + s.percent + '%</span>' +
    '</div>'
  ).join('');
}

function renderAll() {
  renderKpis();
  renderDailyChart();
  renderHeatmap();
  renderMonthly();
  renderHourWedges();
  renderTop15();
  renderRankedList('projects-list', SUMMARY.projects, 'project');
  renderRankedList('branches-list', SUMMARY.branches, 'branch');
  renderRankedList('files-list', SUMMARY.topFiles, 'file');
  renderLanguages();
}
renderAll();

// ── Privacy audit ────────────────────────────────────────────────────────

function runPrivacyAudit() {
  vscode.postMessage({ command: 'privacyAudit' });
  document.getElementById('pa-empty').innerHTML = '<div class="ext-empty">Escaneando extensões…</div>';
}

function disableTelemetry(configKey) {
  vscode.postMessage({ command: 'disableTelemetry', configKey });
}

function renderFilters() {
  const counts = { high: 0, medium: 0, low: 0, safe: 0, unknown: 0 };
  if (_lastReport) {
    ['high','medium','low','safe','unknown'].forEach(k => { counts[k] = _lastReport[k].length; });
  }
  const total = _lastReport ? _lastReport.totalScanned : 0;

  const btn = (key, label, count) =>
    '<button class="filter-btn' + (_riskFilter === key ? ' active' : '') + '" onclick="setRiskFilter(\\'' + key + '\\')">' + label + ' (' + count + ')</button>';

  document.getElementById('pa-filters').innerHTML =
    btn('todos', 'Todos', total) +
    btn('high', 'Alto', counts.high) +
    btn('medium', 'Médio', counts.medium) +
    btn('low', 'Baixo', counts.low) +
    btn('safe', 'Seguro', counts.safe) +
    btn('unknown', 'Desconhecido', counts.unknown);
}

function setRiskFilter(key) {
  _riskFilter = _riskFilter === key && key !== 'todos' ? 'todos' : key;
  renderFilters();
  renderExtList();
}

function renderExtList() {
  if (!_lastReport) return;
  const all = ['high','medium','low','safe','unknown'].flatMap(k => _lastReport[k]);
  const list = _riskFilter === 'todos' ? all : all.filter(e => e.riskLevel === _riskFilter);
  const sorted = [...list].sort((a, b) => b.riskScore - a.riskScore);

  if (!sorted.length) {
    document.getElementById('pa-list').innerHTML = '<div class="ext-empty">Nenhuma extensão nessa categoria.</div>';
    return;
  }

  const cardHtml = (ext) => {
    const meta = RISK_META[ext.riskLevel] || RISK_META.unknown;
    const signals = (ext.signals || []).map(sig =>
      '<div class="ext-signal"><span class="cat">' + (sig.category || sig.type) + '</span> · ' + sig.description + '</div>'
    ).join('');
    const disableBtn = ext.canDisableTelemetry && ext.telemetryConfigKey
      ? '<button class="ext-disable" onclick="disableTelemetry(\\'' + ext.telemetryConfigKey + '\\')">Desativar telemetria (' + ext.telemetryConfigKey + ') →</button>'
      : '';
    return '<div class="ext-card" style="border-left-color:' + meta.color + '">' +
      '<div class="ext-row">' +
        '<div><div class="ext-name">' + ext.displayName + '</div><div class="ext-pub">' + ext.publisher + '</div></div>' +
        '<div><div class="ext-score" style="color:' + meta.color + '">' + ext.riskScore + '</div><div class="ext-score-label">SCORE</div></div>' +
        '<div class="ext-level" style="background:' + meta.color + ';color:' + meta.textColor + '">' + meta.label + '</div>' +
      '</div>' +
      (signals ? '<div class="ext-signals">' + signals + '</div>' : '') +
      disableBtn +
    '</div>';
  };

  const visible = sorted.slice(0, SHOW_MORE_CAP);
  const rest = sorted.slice(SHOW_MORE_CAP);
  let html = visible.map(cardHtml).join('');
  if (rest.length) {
    html += '<div class="show-more-rest" style="display:none">' + rest.map(cardHtml).join('') + '</div>' +
      '<button class="show-more-btn" onclick="toggleShowMore(\\'pa-list\\', this)">Mostrar mais (' + rest.length + ') ↓</button>';
  }
  document.getElementById('pa-list').innerHTML = html;
}

window.addEventListener('message', (event) => {
  const message = event.data;
  if (message.type === 'dataUpdate') {
    SUMMARY = message.data;
    renderAll();
    return;
  }
  if (message.type === 'privacyAudit') {
    _lastReport = message.data;
    document.getElementById('pa-empty').style.display = 'none';
    document.getElementById('pa-results').style.display = 'block';
    renderFilters();
    renderExtList();
  }
});

// ── Export card ──────────────────────────────────────────────────────────

function roundedRectPath(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawExportCard() {
  const canvas = document.getElementById('export-canvas');
  const W = 440, H = 360, R = 14;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr; canvas.height = H * dpr;
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  const c = canvas.getContext('2d');
  c.scale(dpr, dpr);

  roundedRectPath(c, 0, 0, W, H, R);
  c.clip();

  const bg = c.createRadialGradient(W * 0.15, 0, 10, W * 0.15, 0, W * 0.9);
  bg.addColorStop(0, '#241f30');
  bg.addColorStop(0.6, '#14121a');
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);

  c.fillStyle = 'rgba(168,85,247,0.18)';
  c.beginPath(); c.arc(W - 60, 20, 90, 0, Math.PI * 2); c.fill();

  c.fillStyle = ACCENT;
  c.beginPath(); c.arc(24, 32, 3, 0, Math.PI * 2); c.fill();
  c.fillStyle = ACCENT;
  c.font = "700 11px 'JetBrains Mono', monospace";
  c.textAlign = 'left';
  c.fillText('RELATÓRIO PRONTO', 34, 36);

  c.fillStyle = '#f2eef8';
  c.font = "700 26px 'Space Grotesk', sans-serif";
  c.fillText('Heildamm', 24, 76);
  c.fillText('Time Tracker', 24, 104);
  c.fillStyle = '#7a7189';
  c.font = "400 11px 'JetBrains Mono', monospace";
  c.fillText('heildamm-card.png', 24, 124);

  const s = SUMMARY;
  const scanned = _lastReport ? _lastReport.totalScanned : 0;
  const alto = _lastReport ? _lastReport.high.length : 0;
  const stats = [
    [s.total.hours + 'h', 'TOTAL REGISTRADO', '#f2eef8'],
    [String(s.totalDays), 'DIAS ATIVOS', '#f2eef8'],
    [String(scanned), 'EXTENSÕES AUDITADAS', '#f2eef8'],
    [String(alto), 'RISCO ALTO', ACCENT],
  ];
  const cellW = (W - 48) / 2, cellH = 56;
  stats.forEach((st, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 24 + col * (cellW + 2);
    const y = 144 + row * (cellH + 2);
    c.fillStyle = '#1a1720';
    c.fillRect(x, y, cellW, cellH);
    c.fillStyle = st[2];
    c.font = "700 22px 'Space Grotesk', sans-serif";
    c.textAlign = 'left';
    c.fillText(st[0], x + 14, y + 28);
    c.fillStyle = '#7a7189';
    c.font = "600 9px 'JetBrains Mono', monospace";
    c.fillText(st[1], x + 14, y + 44);
  });
}

function openExportPreview() {
  drawExportCard();
  document.getElementById('export-overlay').classList.add('open');
}
function closeExportPreview() {
  document.getElementById('export-overlay').classList.remove('open');
}
function downloadExportCard() {
  const canvas = document.getElementById('export-canvas');
  vscode.postMessage({ command: 'exportCardImage', dataUrl: canvas.toDataURL('image/png') });
}
</script>
</body>
</html>`;
  }

  private getDayStats(allData: DailyStats[]): DayStats[] {
    const dayMap: { [key: string]: DayStats } = {};
    allData.forEach((daily) => {
      const date = new Date(daily.date + "T00:00:00");
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      let totalSeconds = 0;
      const files = new Set<string>();
      daily.entries.forEach((e) => {
        totalSeconds += e.duration;
        files.add(e.file);
      });
      dayMap[daily.date] = {
        date: daily.date,
        day: days[date.getDay()],
        hours: Math.floor(totalSeconds / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        files: files.size,
        totalSeconds,
      };
    });
    return Object.values(dayMap).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }
}
