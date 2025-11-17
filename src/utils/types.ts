export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface GameConfig {
  playerSpeed: number;
  mouseSensitivity: number;
  gravity: number;
  jumpForce: number;
}

export interface WeaponData {
  name: string;
  damage: number;
  fireRate: number;
  range: number;
  ammo: number;
  maxAmmo: number;
  reloadTime: number;
}

export interface EnemyData {
  health: number;
  speed: number;
  damage: number;
  attackRange: number;
  attackCooldown: number;
}
