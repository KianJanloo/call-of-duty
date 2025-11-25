import { EnemyType } from "../entities/Enemy";

export enum Difficulty {
  EASY = "easy",
  NORMAL = "normal",
  HARD = "hard",
  HARDCORE = "hardcore"
}

export interface LevelConfig {
  id: number;
  name: string;
  difficulty: Difficulty;
  enemyCount: number;
  enemySpawnInterval: number;
  enemyTypes: EnemyType[];
  enemyHealthMultiplier: number;
  enemySpeedMultiplier: number;
  enemyDamageMultiplier: number;
  maxEnemies: number;
  waveCount: number;
  timeLimit: number;
  requiredScore: number;
}

export const LEVEL_CONFIGS: LevelConfig[] = [
  {
    id: 1,
    name: "Training Ground",
    difficulty: Difficulty.EASY,
    enemyCount: 5,
    enemySpawnInterval: 5,
    enemyTypes: [EnemyType.NORMAL],
    enemyHealthMultiplier: 0.8,
    enemySpeedMultiplier: 0.8,
    enemyDamageMultiplier: 0.7,
    maxEnemies: 8,
    waveCount: 3,
    timeLimit: 300,
    requiredScore: 500
  },
  {
    id: 2,
    name: "Urban Combat",
    difficulty: Difficulty.NORMAL,
    enemyCount: 10,
    enemySpawnInterval: 3,
    enemyTypes: [EnemyType.NORMAL, EnemyType.FAST],
    enemyHealthMultiplier: 1.0,
    enemySpeedMultiplier: 1.0,
    enemyDamageMultiplier: 1.0,
    maxEnemies: 15,
    waveCount: 5,
    timeLimit: 600,
    requiredScore: 1500
  },
  {
    id: 3,
    name: "War Zone",
    difficulty: Difficulty.HARD,
    enemyCount: 15,
    enemySpawnInterval: 2,
    enemyTypes: [EnemyType.NORMAL, EnemyType.FAST, EnemyType.TANK],
    enemyHealthMultiplier: 1.3,
    enemySpeedMultiplier: 1.2,
    enemyDamageMultiplier: 1.3,
    maxEnemies: 20,
    waveCount: 7,
    timeLimit: 900,
    requiredScore: 3000
  },
  {
    id: 4,
    name: "Nightmare",
    difficulty: Difficulty.HARDCORE,
    enemyCount: 25,
    enemySpawnInterval: 1,
    enemyTypes: [EnemyType.NORMAL, EnemyType.FAST, EnemyType.TANK, EnemyType.STEALTH, EnemyType.BOSS],
    enemyHealthMultiplier: 1.8,
    enemySpeedMultiplier: 1.5,
    enemyDamageMultiplier: 1.8,
    maxEnemies: 30,
    waveCount: 10,
    timeLimit: 1200,
    requiredScore: 5000
  },
  {
    id: 5,
    name: "Desert Storm",
    difficulty: Difficulty.HARD,
    enemyCount: 20,
    enemySpawnInterval: 2,
    enemyTypes: [EnemyType.FAST, EnemyType.TANK, EnemyType.STEALTH],
    enemyHealthMultiplier: 1.5,
    enemySpeedMultiplier: 1.3,
    enemyDamageMultiplier: 1.5,
    maxEnemies: 25,
    waveCount: 8,
    timeLimit: 1000,
    requiredScore: 4000
  },
  {
    id: 6,
    name: "Final Stand",
    difficulty: Difficulty.HARDCORE,
    enemyCount: 30,
    enemySpawnInterval: 0.8,
    enemyTypes: [EnemyType.NORMAL, EnemyType.FAST, EnemyType.TANK, EnemyType.STEALTH, EnemyType.BOSS],
    enemyHealthMultiplier: 2.0,
    enemySpeedMultiplier: 1.6,
    enemyDamageMultiplier: 2.0,
    maxEnemies: 35,
    waveCount: 12,
    timeLimit: 1500,
    requiredScore: 8000
  }
];

