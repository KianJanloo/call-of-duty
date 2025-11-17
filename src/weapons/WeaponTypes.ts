export enum WeaponType {
  ASSAULT_RIFLE = "assault_rifle",
  SHOTGUN = "shotgun",
  SNIPER = "sniper",
  SMG = "smg",
  PISTOL = "pistol"
}

export interface WeaponConfig {
  name: string;
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  totalAmmo: number;
  reloadTime: number;
  color: number;
  size: { x: number; y: number; z: number };
  hasScope: boolean;
  scopeZoom: number;
  recoil: {
    vertical: number;
    horizontal: number;
    cameraKick: number;
  };
}

export const WEAPON_CONFIGS: Record<WeaponType, WeaponConfig> = {
  [WeaponType.ASSAULT_RIFLE]: {
    name: "Assault Rifle",
    damage: 25,
    fireRate: 0.1,
    range: 100,
    maxAmmo: 30,
    totalAmmo: 90,
    reloadTime: 2.0,
    color: 0x1a1a1a,
    size: { x: 0.5, y: 0.18, z: 1.5 },
    hasScope: true,
    scopeZoom: 2.0,
    recoil: {
      vertical: 0.3,
      horizontal: 0.1,
      cameraKick: 0.12
    }
  },
  [WeaponType.SHOTGUN]: {
    name: "Shotgun",
    damage: 50,
    fireRate: 0.8,
    range: 30,
    maxAmmo: 8,
    totalAmmo: 32,
    reloadTime: 2.5,
    color: 0x2a2a2a,
    size: { x: 0.6, y: 0.2, z: 1.2 },
    hasScope: false,
    scopeZoom: 1.0,
    recoil: {
      vertical: 0.8,
      horizontal: 0.3,
      cameraKick: 0.25
    }
  },
  [WeaponType.SNIPER]: {
    name: "Sniper Rifle",
    damage: 100,
    fireRate: 1.5,
    range: 200,
    maxAmmo: 5,
    totalAmmo: 20,
    reloadTime: 3.0,
    color: 0x0a0a0a,
    size: { x: 0.4, y: 0.15, z: 2.0 },
    hasScope: true,
    scopeZoom: 4.0,
    recoil: {
      vertical: 1.2,
      horizontal: 0.2,
      cameraKick: 0.4
    }
  },
  [WeaponType.SMG]: {
    name: "SMG",
    damage: 15,
    fireRate: 0.05,
    range: 60,
    maxAmmo: 40,
    totalAmmo: 120,
    reloadTime: 1.5,
    color: 0x3a3a3a,
    size: { x: 0.45, y: 0.16, z: 1.0 },
    hasScope: false,
    scopeZoom: 1.0,
    recoil: {
      vertical: 0.15,
      horizontal: 0.15,
      cameraKick: 0.08
    }
  },
  [WeaponType.PISTOL]: {
    name: "Pistol",
    damage: 20,
    fireRate: 0.2,
    range: 50,
    maxAmmo: 15,
    totalAmmo: 45,
    reloadTime: 1.0,
    color: 0x4a4a4a,
    size: { x: 0.3, y: 0.12, z: 0.8 },
    hasScope: false,
    scopeZoom: 1.0,
    recoil: {
      vertical: 0.25,
      horizontal: 0.08,
      cameraKick: 0.1
    }
  }
};

