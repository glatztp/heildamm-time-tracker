import * as fs from "fs";
import * as path from "path";
import { BackupRecoveryService } from "../services/backup-recovery-service";
import { EncryptionService } from "../crypto";
import { getLocalDateString, STORAGE_DIR_NAME } from "../core/constants";


export interface TimeEntry {
  timestamp: number;
  duration: number;
  file: string;
  language: string;
  project: string;
  author: string;
  branch: string;
}

export interface DailyStats {
  date: string;
  entries: TimeEntry[];
}

export class StorageService {
  private dataDir: string;
  private backupService: BackupRecoveryService;
  private encryptionService: EncryptionService;

  constructor() {
    this.dataDir = this.getDataDir();
    this.backupService = new BackupRecoveryService();
    this.encryptionService = new EncryptionService();
    this.backupService.initialize();
    this.backupService.verifyAndRepair();
  }

  private getDataDir(): string {
    const homeDir =
      process.env.HOME || process.env.USERPROFILE || process.env.HOMEPATH || "";
    return path.join(homeDir, STORAGE_DIR_NAME);
  }

  ensureDirectory(): void {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }

  async saveEntry(entry: TimeEntry): Promise<void> {
    this.ensureDirectory();
    const cleanedEntry = this.backupService.ensureDataIntegrity(entry);

    const today = getLocalDateString();
    const filepath = path.join(this.dataDir, `${today}.json`);

    let dailyData: DailyStats = { date: today, entries: [] };

    if (fs.existsSync(filepath)) {
      try {
        const fileContent = fs.readFileSync(filepath, "utf-8");
        if (this.encryptionService.isEncrypted(fileContent)) {
          dailyData = (await this.encryptionService.decrypt(
            fileContent,
          )) as DailyStats;
        } else {
          dailyData = JSON.parse(fileContent) as DailyStats;
        }
      } catch (error) {
        console.error("Failed to parse daily stats:", error);
        const recovered = this.backupService.recoverFromBackup(today);
        if (recovered) {
          dailyData = recovered;
        }
      }
    }

    dailyData.entries.push(cleanedEntry);
    const encryptedData = await this.encryptionService.encrypt(dailyData);
    fs.writeFileSync(filepath, encryptedData);
    this.backupService.backupDailyStats(dailyData);
  }

  getAllData(): DailyStats[] {
    this.ensureDirectory();
    const files = fs
      .readdirSync(this.dataDir)
      .filter((f) => f.endsWith(".json"));

    return files
      .map((file) => {
        try {
          const filepath = path.join(this.dataDir, file);
          const fileContent = fs.readFileSync(filepath, "utf-8");
          let data: DailyStats;

          if (this.encryptionService.isEncrypted(fileContent)) {
            data = this.encryptionService.decrypt(fileContent) as DailyStats;
          } else {
            data = JSON.parse(fileContent) as DailyStats;
          }

          return data;
        } catch (error) {
          console.error(`Failed to read file ${file}:`, error);
          return null;
        }
      })
      .filter((data): data is DailyStats => data !== null);
  }

  getTodayData(): DailyStats | null {
    const today = getLocalDateString();
    const filepath = path.join(this.dataDir, `${today}.json`);

    if (!fs.existsSync(filepath)) {
      console.log(`Today's data file missing, attempting recovery...`);
      return this.backupService.recoverFromBackup(today);
    }

    try {
      const fileContent = fs.readFileSync(filepath, "utf-8");
      let data: DailyStats;

      if (this.encryptionService.isEncrypted(fileContent)) {
        data = this.encryptionService.decrypt(fileContent) as DailyStats;
      } else {
        data = JSON.parse(fileContent) as DailyStats;
      }

      if (!data.date || !Array.isArray(data.entries)) {
        throw new Error("Invalid DailyStats structure");
      }

      return data;
    } catch (error) {
      console.error("Failed to parse today's stats:", error);
      return this.backupService.recoverFromBackup(today);
    }
  }

  clearAllData(): void {
    if (fs.existsSync(this.dataDir)) {
      fs.rmSync(this.dataDir, { recursive: true, force: true });
    }
    fs.mkdirSync(this.dataDir, { recursive: true });
    this.backupService.clearCache();
    this.backupService.initialize();
  }

  getBackupStats(): {
    backupCount: number;
    oldestBackup: string | null;
    newestBackup: string | null;
    totalBackupSize: number;
  } {
    return this.backupService.getBackupStats();
  }

  verifyDataIntegrity(): {
    verified: number;
    repaired: number;
    missing: number;
  } {
    return this.backupService.verifyAndRepair();
  }

  cleanupOldBackups(keepDays?: number): number {
    return this.backupService.cleanupOldBackups(keepDays);
  }

  getDir(): string {
    return this.dataDir;
  }
}