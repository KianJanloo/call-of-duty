import * as THREE from "three";
import { SoundManager } from "../audio/SoundManager";

export enum EquipmentType {
  GRENADE = "grenade",
  SHIELD = "shield",
  MEDKIT = "medkit"
}

export class Equipment {
  private type: EquipmentType;
  private count: number;
  private cooldown: number;
  private lastUseTime: number;
  private soundManager: SoundManager | null = null;

  constructor(type: EquipmentType, count: number, soundManager?: SoundManager) {
    this.type = type;
    this.count = count;
    this.soundManager = soundManager || null;
    this.cooldown = this.getCooldown();
    this.lastUseTime = 0;
  }

  private getCooldown(): number {
    switch (this.type) {
      case EquipmentType.GRENADE:
        return 3.0;
      case EquipmentType.SHIELD:
        return 10.0;
      case EquipmentType.MEDKIT:
        return 5.0;
      default:
        return 5.0;
    }
  }

  canUse(): boolean {
    if (this.count <= 0) return false;
    const currentTime = Date.now() / 1000;
    return currentTime - this.lastUseTime >= this.cooldown;
  }

  use(): boolean {
    if (!this.canUse()) return false;
    
    this.count--;
    this.lastUseTime = Date.now() / 1000;
    
    if (this.soundManager) {
      this.soundManager.playReloadSound();
    }
    
    return true;
  }

  getType(): EquipmentType {
    return this.type;
  }

  getCount(): number {
    return this.count;
  }

  addCount(amount: number): void {
    this.count += amount;
  }

  getName(): string {
    switch (this.type) {
      case EquipmentType.GRENADE:
        return "Grenade";
      case EquipmentType.SHIELD:
        return "Shield";
      case EquipmentType.MEDKIT:
        return "Medkit";
      default:
        return "Unknown";
    }
  }
}

