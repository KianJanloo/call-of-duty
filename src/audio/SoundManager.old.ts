import { WeaponType } from "./WeaponTypes";

export class SoundManager {
  private audioContext: AudioContext;
  private shootSoundBuffers: Map<WeaponType, AudioBuffer> = new Map();
  private enemyShootSoundBuffer: AudioBuffer | null = null;
  private reloadSoundBuffer: AudioBuffer | null = null;
  private hitSoundBuffer: AudioBuffer | null = null;

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.initSounds();
  }

  private initSounds(): void {
    this.shootSoundBuffers.set(WeaponType.ASSAULT_RIFLE, this.createAssaultRifleSound());
    this.shootSoundBuffers.set(WeaponType.SHOTGUN, this.createShotgunSound());
    this.shootSoundBuffers.set(WeaponType.SNIPER, this.createSniperSound());
    this.shootSoundBuffers.set(WeaponType.SMG, this.createSMGSound());
    this.shootSoundBuffers.set(WeaponType.PISTOL, this.createPistolSound());
    this.enemyShootSoundBuffer = this.createEnemyShootSound();
    this.reloadSoundBuffer = this.createReloadSound();
    this.hitSoundBuffer = this.createHitSound();
  }

  private createAssaultRifleSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.12;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const frequency = 180 + Math.random() * 80;
      const envelope = Math.exp(-t * 12);
      data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.35;
    }

    return buffer;
  }

  private createShotgunSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.2;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const frequency = 120 + Math.random() * 60;
      const envelope = Math.exp(-t * 8);
      const noise = (Math.random() - 0.5) * 0.3;
      data[i] = (Math.sin(2 * Math.PI * frequency * t) + noise) * envelope * 0.5;
    }

    return buffer;
  }

  private createSniperSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.25;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const frequency = 150 - t * 50;
      const envelope = Math.exp(-t * 6);
      data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.4;
    }

    return buffer;
  }

  private createSMGSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.08;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const frequency = 220 + Math.random() * 60;
      const envelope = Math.exp(-t * 18);
      data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.3;
    }

    return buffer;
  }

  private createPistolSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.1;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const frequency = 200 + Math.random() * 50;
      const envelope = Math.exp(-t * 14);
      data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.28;
    }

    return buffer;
  }

  private createEnemyShootSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.1;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const frequency = 150 + Math.random() * 80;
      const envelope = Math.exp(-t * 12);
      data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.25;
    }

    return buffer;
  }

  private createReloadSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.3;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const frequency = 100 + t * 50;
      const envelope = Math.exp(-t * 3);
      data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.2;
    }

    return buffer;
  }

  private createHitSound(): AudioBuffer {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.15;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const frequency = 300 - t * 200;
      const envelope = Math.exp(-t * 10);
      data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.4;
    }

    return buffer;
  }

  playShootSound(weaponType: WeaponType): void {
    const buffer = this.shootSoundBuffers.get(weaponType);
    if (buffer) {
      const source = this.audioContext.createBufferSource();
      source.buffer = buffer;
      const gainNode = this.audioContext.createGain();
      
      let volume = 0.5;
      if (weaponType === WeaponType.SHOTGUN) volume = 0.6;
      if (weaponType === WeaponType.SNIPER) volume = 0.55;
      if (weaponType === WeaponType.SMG) volume = 0.45;
      if (weaponType === WeaponType.PISTOL) volume = 0.4;
      
      gainNode.gain.value = volume;
      source.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      source.start(0);
    }
  }

  playEnemyShootSound(): void {
    if (this.enemyShootSoundBuffer) {
      const source = this.audioContext.createBufferSource();
      source.buffer = this.enemyShootSoundBuffer;
      const gainNode = this.audioContext.createGain();
      gainNode.gain.value = 0.4;
      source.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      source.start(0);
    }
  }

  playReloadSound(): void {
    if (this.reloadSoundBuffer) {
      const source = this.audioContext.createBufferSource();
      source.buffer = this.reloadSoundBuffer;
      const gainNode = this.audioContext.createGain();
      gainNode.gain.value = 0.3;
      source.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      source.start(0);
    }
  }

  playHitSound(): void {
    if (this.hitSoundBuffer) {
      const source = this.audioContext.createBufferSource();
      source.buffer = this.hitSoundBuffer;
      const gainNode = this.audioContext.createGain();
      gainNode.gain.value = 0.3;
      source.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      source.start(0);
    }
  }
}

