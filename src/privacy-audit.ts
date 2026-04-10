import * as vscode from "vscode";
import * as fs from "fs";
import * as path from "path";
import {
  TELEMETRY_DEPENDENCIES,
  TELEMETRY_KEYWORDS,
  TELEMETRY_CONFIG_PATTERNS,
  TRUSTED_PUBLISHERS,
  HIGH_RISK_PUBLISHERS,
} from "./privacy-database";

export type RiskLevel = "high" | "medium" | "low" | "safe" | "unknown";

export interface DetectedSignal {
  type: "dependency" | "keyword" | "configuration" | "publisher";
  value: string;
  description: string;
  weight: number;
  category?: string;
}

export interface ExtensionAuditResult {
  id: string;
  displayName: string;
  publisher: string;
  version: string;
  riskLevel: RiskLevel;
  riskScore: number;
  signals: DetectedSignal[];
  hasTelemetryConfig: boolean;
  telemetryConfigKey: string | null;
  canDisableTelemetry: boolean;
  extensionPath: string;
}

export interface PrivacyAuditReport {
  totalScanned: number;
  high: ExtensionAuditResult[];
  medium: ExtensionAuditResult[];
  low: ExtensionAuditResult[];
  safe: ExtensionAuditResult[];
  unknown: ExtensionAuditResult[];
  scannedAt: number;
  durationMs: number;
}

export class PrivacyAuditService {
  run(): PrivacyAuditReport {
    const start = Date.now();

    const extensions = vscode.extensions.all.filter(
      (ext) =>
        !ext.id.startsWith("vscode.") &&
        !ext.id.startsWith("ms-vscode.vscode-") &&
        ext.id !== "heildamm.heildamm-time-tracker",
    );

    const results: ExtensionAuditResult[] = extensions.map((ext) =>
      this.auditExtension(ext),
    );

    const sorted = results.sort((a, b) => b.riskScore - a.riskScore);

    return {
      totalScanned: results.length,
      high: sorted.filter((r) => r.riskLevel === "high"),
      medium: sorted.filter((r) => r.riskLevel === "medium"),
      low: sorted.filter((r) => r.riskLevel === "low"),
      safe: sorted.filter((r) => r.riskLevel === "safe"),
      unknown: sorted.filter((r) => r.riskLevel === "unknown"),
      scannedAt: Date.now(),
      durationMs: Date.now() - start,
    };
  }

  private auditExtension(ext: vscode.Extension<unknown>): ExtensionAuditResult {
    const signals: DetectedSignal[] = [];
    let riskScore = 0;
    let hasTelemetryConfig = false;
    let telemetryConfigKey: string | null = null;
    let canDisableTelemetry = false;

    const pkg = this.readPackageJson(ext.extensionPath);

    if (!pkg) {
      return {
        id: ext.id,
        displayName: ext.id,
        publisher: ext.id.split(".")[0],
        version: "unknown",
        riskLevel: "unknown",
        riskScore: 0,
        signals: [],
        hasTelemetryConfig: false,
        telemetryConfigKey: null,
        canDisableTelemetry: false,
        extensionPath: ext.extensionPath,
      };
    }

    const displayName =
      (pkg.displayName as string) || (pkg.name as string) || ext.id;
    const publisher = (pkg.publisher as string) || ext.id.split(".")[0];
    const version = (pkg.version as string) || "unknown";

    const contributes = pkg.contributes as Record<string, unknown> | undefined;
    const configuration = contributes?.configuration as
      | Record<string, unknown>
      | undefined;
    const configProps = configuration?.properties as
      | Record<string, unknown>
      | undefined;

    const allDeps = {
      ...((pkg.dependencies as Record<string, string>) || {}),
      ...((pkg.devDependencies as Record<string, string>) || {}),
      ...((pkg.bundledDependencies as Record<string, string>) || {}),
    };

    for (const [dep, info] of Object.entries(TELEMETRY_DEPENDENCIES)) {
      if (dep in allDeps) {
        signals.push({
          type: "dependency",
          value: dep,
          description: info.description,
          weight: info.weight,
          category: info.category,
        });
        riskScore += info.weight;
      }
    }

    const pkgString = JSON.stringify(pkg);
    for (const keyword of TELEMETRY_KEYWORDS) {
      if (keyword.pattern.test(pkgString)) {
        const alreadySignaled = signals.some(
          (s) => s.type === "keyword" && s.value === keyword.pattern.source,
        );
        if (!alreadySignaled) {
          signals.push({
            type: "keyword",
            value: keyword.pattern.source,
            description: keyword.description,
            weight: keyword.weight,
            category: keyword.category,
          });
          riskScore += keyword.weight;
        }
      }
    }

    if (configProps) {
      for (const key of Object.keys(configProps)) {
        const matchesPattern = TELEMETRY_CONFIG_PATTERNS.some((pattern) =>
          pattern.test(key),
        );
        if (matchesPattern) {
          hasTelemetryConfig = true;
          telemetryConfigKey = key;
          canDisableTelemetry = true;
          signals.push({
            type: "configuration",
            value: key,
            description: `Telemetry configuration key: "${key}"`,
            weight: 2,
            category: "configuration",
          });
          riskScore += 2;
        }
      }
    }

    const publisherLower = (publisher as string).toLowerCase();
    const isHighRiskPublisher = HIGH_RISK_PUBLISHERS.some((p) =>
      publisherLower.startsWith(p),
    );
    const isTrustedPublisher = TRUSTED_PUBLISHERS.includes(publisherLower);

    if (isHighRiskPublisher && signals.length > 0) {
      signals.push({
        type: "publisher",
        value: publisher,
        description: `Corporate publisher with telemetry history: ${publisher}`,
        weight: 3,
        category: "publisher",
      });
      riskScore += 3;
    }

    if (isTrustedPublisher) {
      riskScore = Math.max(0, riskScore - 5);
    }

    let riskLevel: RiskLevel;

    if (signals.length === 0 && riskScore === 0) {
      riskLevel = isTrustedPublisher ? "safe" : "unknown";
    } else if (riskScore >= 15) {
      riskLevel = "high";
    } else if (riskScore >= 7) {
      riskLevel = "medium";
    } else if (riskScore >= 2) {
      riskLevel = "low";
    } else {
      riskLevel = "safe";
    }

    return {
      id: ext.id,
      displayName,
      publisher,
      version,
      riskLevel,
      riskScore,
      signals,
      hasTelemetryConfig,
      telemetryConfigKey,
      canDisableTelemetry,
      extensionPath: ext.extensionPath,
    };
  }

  private readPackageJson(
    extensionPath: string,
  ): Record<string, unknown> | null {
    try {
      const pkgPath = path.join(extensionPath, "package.json");
      if (!fs.existsSync(pkgPath)) return null;
      const raw = fs.readFileSync(pkgPath, "utf-8");
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
}