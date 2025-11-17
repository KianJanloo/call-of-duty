import { LevelConfig, LEVEL_CONFIGS, Difficulty } from "../config/LevelConfig";
import { EnemyType } from "../entities/Enemy";

export class LevelManager {
  private currentLevel: number = 0;
  private currentWave: number = 0;
  private enemiesKilledThisWave: number = 0;
  private levelStartTime: number = 0;
  private currentConfig: LevelConfig | null = null;

  startLevel(levelId: number): void {
    this.currentLevel = levelId;
    this.currentWave = 0;
    this.enemiesKilledThisWave = 0;
    this.levelStartTime = Date.now() / 1000;
    this.currentConfig = LEVEL_CONFIGS.find((config) => config.id === levelId) || null;
  }

  getCurrentLevel(): number {
    return this.currentLevel;
  }

  getCurrentConfig(): LevelConfig | null {
    return this.currentConfig;
  }

  getCurrentWave(): number {
    return this.currentWave;
  }

  getEnemiesKilledThisWave(): number {
    return this.enemiesKilledThisWave;
  }

  getRemainingTime(): number {
    if (!this.currentConfig) return 0;
    const elapsed = Date.now() / 1000 - this.levelStartTime;
    return Math.max(0, this.currentConfig.timeLimit - elapsed);
  }

  onEnemyKilled(): void {
    this.enemiesKilledThisWave++;
  }

  shouldSpawnEnemy(currentEnemyCount: number): boolean {
    if (!this.currentConfig) return false;
    if (currentEnemyCount >= this.currentConfig.maxEnemies) return false;
    return true;
  }

  getEnemyType(): EnemyType {
    if (!this.currentConfig) return EnemyType.NORMAL;
    const types = this.currentConfig.enemyTypes;
    
    // Boss spawns less frequently
    const bossChance = this.currentWave >= this.currentConfig.waveCount - 1 ? 0.15 : 0.05;
    if (Math.random() < bossChance && types.includes(EnemyType.BOSS)) {
      return EnemyType.BOSS;
    }
    
    return types[Math.floor(Math.random() * types.length)];
  }

  shouldStartNextWave(): boolean {
    if (!this.currentConfig) return false;
    return this.enemiesKilledThisWave >= this.currentConfig.enemyCount;
  }

  startNextWave(): void {
    if (!this.currentConfig) return;
    this.currentWave++;
    this.enemiesKilledThisWave = 0;
  }

  isLevelComplete(score: number): boolean {
    if (!this.currentConfig) return false;
    return score >= this.currentConfig.requiredScore;
  }

  isTimeUp(): boolean {
    return this.getRemainingTime() <= 0;
  }

  getNextLevel(): LevelConfig | null {
    const nextId = this.currentLevel + 1;
    return LEVEL_CONFIGS.find((config) => config.id === nextId) || null;
  }

  reset(): void {
    this.currentLevel = 0;
    this.currentWave = 0;
    this.enemiesKilledThisWave = 0;
    this.levelStartTime = 0;
    this.currentConfig = null;
  }
}

