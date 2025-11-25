import { WeaponType } from "../weapons/WeaponTypes";

export enum SoundType {
  SHOOT = "shoot",
  RELOAD = "reload",
  HIT = "hit",
  ENEMY_HIT = "enemy_hit",
  ENEMY_DEATH = "enemy_death",
  PLAYER_HURT = "player_hurt",
  FOOTSTEP = "footstep",
  JUMP = "jump",
  LAND = "land",
  GRENADE_THROW = "grenade_throw",
  GRENADE_EXPLODE = "grenade_explode",
  MEDKIT_USE = "medkit_use",
  LEVEL_COMPLETE = "level_complete",
  GAME_OVER = "game_over",
  MENU_SELECT = "menu_select",
  MENU_HOVER = "menu_hover"
}

export class SoundManager {
  private audioContext: AudioContext;
  private soundBuffers: Map<string, AudioBuffer> = new Map();
  private masterVolume: number = 0.7;

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.initSounds();
  }

  private initSounds(): void {
    this.soundBuffers.set(
      `${SoundType.SHOOT}_${WeaponType.ASSAULT_RIFLE}`,
      this.createAssaultRifleSound()
    );
    this.soundBuffers.set(
      `${SoundType.SHOOT}_${WeaponType.SHOTGUN}`,
      this.createShotgunSound()
    );
    this.soundBuffers.set(
      `${SoundType.SHOOT}_${WeaponType.SNIPER}`,
      this.createSniperSound()
    );
    this.soundBuffers.set(
      `${SoundType.SHOOT}_${WeaponType.SMG}`,
      this.createSMGSound()
    );
    this.soundBuffers.set(
      `${SoundType.SHOOT}_${WeaponType.PISTOL}`,
      this.createPistolSound()
    );
    this.soundBuffers.set(SoundType.RELOAD, this.createReloadSound());
    this.soundBuffers.set(SoundType.HIT, this.createHitSound());
    this.soundBuffers.set(SoundType.ENEMY_HIT, this.createEnemyHitSound());
    this.soundBuffers.set(SoundType.ENEMY_DEATH, this.createEnemyDeathSound());
    this.soundBuffers.set(SoundType.PLAYER_HURT, this.createPlayerHurtSound());
    this.soundBuffers.set(SoundType.FOOTSTEP, this.createFootstepSound());
    this.soundBuffers.set(SoundType.JUMP, this.createJumpSound());
    this.soundBuffers.set(SoundType.LAND, this.createLandSound());
    this.soundBuffers.set(SoundType.GRENADE_THROW, this.createGrenadeThrowSound());
    this.soundBuffers.set(SoundType.GRENADE_EXPLODE, this.createGrenadeExplodeSound());
    this.soundBuffers.set(SoundType.MEDKIT_USE, this.createMedkitUseSound());
    this.soundBuffers.set(SoundType.LEVEL_COMPLETE, this.createLevelCompleteSound());
    this.soundBuffers.set(SoundType.GAME_OVER, this.createGameOverSound());
    this.soundBuffers.set(SoundType.MENU_SELECT, this.createMenuSelectSound());
    this.soundBuffers.set(SoundType.MENU_HOVER, this.createMenuHoverSound());
  }

  private createAssaultRifleSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.2;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const baseFreq = 250 + Math.random() * 150;
        const freq = baseFreq * (1 - t * 0.3);
        const envelope = Math.exp(-t * 15) * (1 - t * 2);
        const noise = (Math.random() - 0.5) * 0.15;
        const harmonics = Math.sin(2 * Math.PI * freq * t * 2) * 0.2 + 
                         Math.sin(2 * Math.PI * freq * t * 3) * 0.1;
        const crack = Math.sin(2 * Math.PI * 800 * t) * Math.exp(-t * 30) * 0.1;
        data[i] = (Math.sin(2 * Math.PI * freq * t) + harmonics + noise + crack) * envelope * 0.5;
      }
    }
    
    return buffer;
  }

  private createShotgunSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.4;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const baseFreq = 80 + Math.random() * 100;
        const freq = baseFreq * (1 - t * 0.4);
        const envelope = Math.exp(-t * 8) * (1 - t * 1.5);
        const noise = (Math.random() - 0.5) * 0.6;
        const harmonics = Math.sin(2 * Math.PI * freq * t * 2) * 0.3 + 
                         Math.sin(2 * Math.PI * freq * t * 3) * 0.15;
        const boom = Math.sin(2 * Math.PI * 60 * t) * Math.exp(-t * 5) * 0.4;
        const crack = Math.sin(2 * Math.PI * 600 * t) * Math.exp(-t * 25) * 0.2;
        data[i] = (Math.sin(2 * Math.PI * freq * t) + harmonics + noise + boom + crack) * envelope * 0.7;
      }
    }
    
    return buffer;
  }

  private createSniperSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.5;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const baseFreq = 200 - t * 80;
        const freq = Math.max(50, baseFreq);
        const envelope = Math.exp(-t * 6) * (1 - t * 0.8);
        const crack = Math.sin(2 * Math.PI * 1000 * t) * Math.exp(-t * 20) * 0.3;
        const boom = Math.sin(2 * Math.PI * 70 * t) * Math.exp(-t * 4) * 0.4;
        const reverb1 = Math.sin(2 * Math.PI * freq * (t - 0.08)) * Math.exp(-(t - 0.08) * 6) * 0.25;
        const reverb2 = Math.sin(2 * Math.PI * freq * (t - 0.15)) * Math.exp(-(t - 0.15) * 6) * 0.15;
        const reverb = (t > 0.08 ? reverb1 : 0) + (t > 0.15 ? reverb2 : 0);
        data[i] = (Math.sin(2 * Math.PI * freq * t) + crack + boom + reverb) * envelope * 0.6;
      }
    }
    
    return buffer;
  }

  private createSMGSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.12;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const baseFreq = 300 + Math.random() * 120;
        const freq = baseFreq * (1 - t * 0.2);
        const envelope = Math.exp(-t * 20) * (1 - t * 3);
        const noise = (Math.random() - 0.5) * 0.12;
        const crack = Math.sin(2 * Math.PI * 900 * t) * Math.exp(-t * 35) * 0.15;
        data[i] = (Math.sin(2 * Math.PI * freq * t) + noise + crack) * envelope * 0.45;
      }
    }
    
    return buffer;
  }

  private createPistolSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.15;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const baseFreq = 280 + Math.random() * 80;
        const freq = baseFreq * (1 - t * 0.25);
        const envelope = Math.exp(-t * 18) * (1 - t * 2);
        const noise = (Math.random() - 0.5) * 0.1;
        const crack = Math.sin(2 * Math.PI * 700 * t) * Math.exp(-t * 25) * 0.2;
        const pop = Math.sin(2 * Math.PI * 150 * t) * Math.exp(-t * 12) * 0.15;
        data[i] = (Math.sin(2 * Math.PI * freq * t) + noise + crack + pop) * envelope * 0.4;
      }
    }
    
    return buffer;
  }

  private createReloadSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.4;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 80 + t * 40;
        const envelope = Math.exp(-t * 2);
        const click = Math.sin(2 * Math.PI * 200 * t) * Math.exp(-t * 20) * 0.3;
        data[i] = (Math.sin(2 * Math.PI * frequency * t) + click) * envelope * 0.25;
      }
    }
    
    return buffer;
  }

  private createHitSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.2;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 400 - t * 250;
        const envelope = Math.exp(-t * 8);
        const impact = Math.sin(2 * Math.PI * 150 * t) * Math.exp(-t * 15) * 0.4;
        data[i] = (Math.sin(2 * Math.PI * frequency * t) + impact) * envelope * 0.4;
      }
    }
    
    return buffer;
  }

  private createEnemyHitSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.15;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 350 - t * 200;
        const envelope = Math.exp(-t * 10);
        data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.3;
      }
    }
    
    return buffer;
  }

  private createEnemyDeathSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.3;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 200 - t * 150;
        const envelope = Math.exp(-t * 4);
        data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.35;
      }
    }
    
    return buffer;
  }

  private createPlayerHurtSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.25;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 150 - t * 100;
        const envelope = Math.exp(-t * 5);
        const pain = Math.sin(2 * Math.PI * 80 * t) * Math.exp(-t * 8) * 0.3;
        data[i] = (Math.sin(2 * Math.PI * frequency * t) + pain) * envelope * 0.4;
      }
    }
    
    return buffer;
  }

  private createFootstepSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.1;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 100 + Math.random() * 50;
        const envelope = Math.exp(-t * 20);
        const noise = (Math.random() - 0.5) * 0.2;
        data[i] = (Math.sin(2 * Math.PI * frequency * t) + noise) * envelope * 0.2;
      }
    }
    
    return buffer;
  }

  private createJumpSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.15;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 120 + t * 30;
        const envelope = Math.exp(-t * 12);
        data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.25;
      }
    }
    
    return buffer;
  }

  private createLandSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.2;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 80 - t * 40;
        const envelope = Math.exp(-t * 8);
        const thud = Math.sin(2 * Math.PI * 60 * t) * Math.exp(-t * 10) * 0.3;
        data[i] = (Math.sin(2 * Math.PI * frequency * t) + thud) * envelope * 0.3;
      }
    }
    
    return buffer;
  }

  private createGrenadeThrowSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.2;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 150 + t * 50;
        const envelope = Math.exp(-t * 6);
        data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.3;
      }
    }
    
    return buffer;
  }

  private createGrenadeExplodeSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.5;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 50 + Math.random() * 30;
        const envelope = Math.exp(-t * 3);
        const noise = (Math.random() - 0.5) * 0.5;
        const rumble = Math.sin(2 * Math.PI * 30 * t) * 0.3;
        data[i] = (Math.sin(2 * Math.PI * frequency * t) + noise + rumble) * envelope * 0.6;
      }
    }
    
    return buffer;
  }

  private createMedkitUseSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.3;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 200 + t * 100;
        const envelope = Math.exp(-t * 4);
        data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.25;
      }
    }
    
    return buffer;
  }

  private createLevelCompleteSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 1.0;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 300 + t * 200;
        const envelope = Math.exp(-t * 1);
        const harmony = Math.sin(2 * Math.PI * frequency * t * 1.5) * 0.3;
        data[i] = (Math.sin(2 * Math.PI * frequency * t) + harmony) * envelope * 0.4;
      }
    }
    
    return buffer;
  }

  private createGameOverSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.8;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 150 - t * 100;
        const envelope = Math.exp(-t * 2);
        data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.35;
      }
    }
    
    return buffer;
  }

  private createMenuSelectSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.1;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 400 + t * 100;
        const envelope = Math.exp(-t * 15);
        data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.3;
      }
    }
    
    return buffer;
  }

  private createMenuHoverSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.05;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const frequency = 500;
        const envelope = Math.exp(-t * 20);
        data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.15;
      }
    }
    
    return buffer;
  }

  playSound(soundType: SoundType, weaponType?: WeaponType, volume: number = 1.0): void {
    const key = weaponType ? `${soundType}_${weaponType}` : soundType;
    const buffer = this.soundBuffers.get(key);
    
    if (buffer) {
      const source = this.audioContext.createBufferSource();
      source.buffer = buffer;
      
      const gainNode = this.audioContext.createGain();
      gainNode.gain.value = volume * this.masterVolume;
      
      source.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      source.start(0);
    }
  }

  playShootSound(weaponType: WeaponType): void {
    this.playSound(SoundType.SHOOT, weaponType);
  }

  playReloadSound(): void {
    this.playSound(SoundType.RELOAD, undefined, 0.8);
  }

  playHitSound(): void {
    this.playSound(SoundType.HIT, undefined, 0.6);
  }

  playEnemyHitSound(): void {
    this.playSound(SoundType.ENEMY_HIT, undefined, 0.5);
  }

  playEnemyDeathSound(): void {
    this.playSound(SoundType.ENEMY_DEATH, undefined, 0.6);
  }

  playPlayerHurtSound(): void {
    this.playSound(SoundType.PLAYER_HURT, undefined, 0.7);
  }

  playFootstepSound(): void {
    this.playSound(SoundType.FOOTSTEP, undefined, 0.2);
  }

  playJumpSound(): void {
    this.playSound(SoundType.JUMP, undefined, 0.4);
  }

  playLandSound(): void {
    this.playSound(SoundType.LAND, undefined, 0.5);
  }

  playGrenadeThrowSound(): void {
    this.playSound(SoundType.GRENADE_THROW, undefined, 0.6);
  }

  playGrenadeExplodeSound(): void {
    this.playSound(SoundType.GRENADE_EXPLODE, undefined, 0.8);
  }

  playMedkitUseSound(): void {
    this.playSound(SoundType.MEDKIT_USE, undefined, 0.5);
  }

  playLevelCompleteSound(): void {
    this.playSound(SoundType.LEVEL_COMPLETE, undefined, 0.7);
  }

  playGameOverSound(): void {
    this.playSound(SoundType.GAME_OVER, undefined, 0.7);
  }

  playMenuSelectSound(): void {
    this.playSound(SoundType.MENU_SELECT, undefined, 0.5);
  }

  playMenuHoverSound(): void {
    this.playSound(SoundType.MENU_HOVER, undefined, 0.3);
  }

  setMasterVolume(volume: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume));
  }
}

