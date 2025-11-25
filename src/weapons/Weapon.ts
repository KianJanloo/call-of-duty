import * as THREE from "three";
import { SoundManager } from "../audio/SoundManager";
import { WeaponType, WEAPON_CONFIGS } from "./WeaponTypes";
import { AnimationManager } from "../animations/AnimationManager";
import { WeaponAnimations } from "../animations/WeaponAnimations";

export class Weapon {
  private camera: THREE.PerspectiveCamera;
  private scene: THREE.Scene;
  private weaponType: WeaponType;
  private config: typeof WEAPON_CONFIGS[WeaponType];
  private damage: number;
  private fireRate: number;
  private lastShotFrame: number;
  private range: number;
  private currentAmmo: number;
  private maxAmmo: number;
  private totalAmmo: number;
  private reloadTime: number;
  private lastShotTime: number;
  private isShooting: boolean;
  private isReloading: boolean;
  private reloadStartTime: number;
  private weaponMesh!: THREE.Group;
  private soundManager: SoundManager | null = null;
  private isScoped: boolean = false;
  private defaultFOV: number = 75;
  private animationManager: AnimationManager;
  private weaponAnimations: WeaponAnimations | null = null;

  constructor(
    camera: THREE.PerspectiveCamera,
    scene: THREE.Scene,
    weaponType: WeaponType = WeaponType.ASSAULT_RIFLE,
    soundManager?: SoundManager,
    animationManager?: AnimationManager
  ) {
    this.camera = camera;
    this.scene = scene;
    this.weaponType = weaponType;
    this.config = WEAPON_CONFIGS[weaponType];
    this.damage = this.config.damage;
    this.fireRate = this.config.fireRate;
    this.range = this.config.range;
    this.maxAmmo = this.config.maxAmmo;
    this.currentAmmo = this.maxAmmo;
    this.totalAmmo = this.config.totalAmmo;
    this.reloadTime = this.config.reloadTime;
    this.lastShotTime = 0;
    this.lastShotFrame = 0;
    this.isShooting = false;
    this.isReloading = false;
    this.reloadStartTime = 0;
    this.soundManager = soundManager || null;
    this.animationManager = animationManager || new AnimationManager();
    this.defaultFOV = camera.fov;
    this.createWeaponModel();
    this.weaponAnimations = new WeaponAnimations(this.weaponMesh, this.camera, this.animationManager);
  }

  private createWeaponModel(): void {
    if (this.weaponMesh) {
      this.camera.remove(this.weaponMesh);
      this.weaponMesh.traverse((child: THREE.Object3D) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((mat: THREE.Material) => mat.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
    }

    this.weaponMesh = new THREE.Group();

    const handGeometry = new THREE.BoxGeometry(0.2, 0.4, 0.25);
    const handMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xffdbac, 
      roughness: 0.8,
      emissive: 0x000000,
      emissiveIntensity: 0
    });
    const hand = new THREE.Mesh(handGeometry, handMaterial);
    hand.position.set(0.5, -0.5, -0.7);
    hand.rotation.z = 0.1;
    hand.castShadow = true;
    this.weaponMesh.add(hand);
    
    const leftHandGeometry = new THREE.BoxGeometry(0.15, 0.3, 0.2);
    const leftHand = new THREE.Mesh(leftHandGeometry, handMaterial);
    leftHand.position.set(0.3, -0.4, -0.6);
    leftHand.rotation.z = -0.1;
    leftHand.castShadow = true;
    this.weaponMesh.add(leftHand);

    const gunMaterial = new THREE.MeshStandardMaterial({
      color: this.config.color,
      metalness: 0.9,
      roughness: 0.1
    });

    const gunBody = new THREE.BoxGeometry(
      this.config.size.x * 1.2,
      this.config.size.y * 1.2,
      this.config.size.z * 1.2
    );
    const gun = new THREE.Mesh(gunBody, gunMaterial);
    gun.position.set(0.5, -0.4, -0.75);
    gun.castShadow = true;
    this.weaponMesh.add(gun);

    const magazineGeometry = new THREE.BoxGeometry(0.15, 0.3, 0.2);
    const magazine = new THREE.Mesh(magazineGeometry, gunMaterial);
    magazine.position.set(0.5, -0.6, -0.7);
    magazine.castShadow = true;
    this.weaponMesh.add(magazine);

    const triggerGuardGeometry = new THREE.TorusGeometry(0.08, 0.02, 8, 16);
    const triggerGuard = new THREE.Mesh(triggerGuardGeometry, gunMaterial);
    triggerGuard.position.set(0.5, -0.55, -0.6);
    triggerGuard.rotation.x = Math.PI / 2;
    triggerGuard.castShadow = true;
    this.weaponMesh.add(triggerGuard);

    const barrelLength = this.config.size.z * 0.9;
    const barrel = new THREE.CylinderGeometry(0.06, 0.06, barrelLength, 16);
    const barrelMesh = new THREE.Mesh(barrel, gunMaterial);
    barrelMesh.rotation.x = Math.PI / 2;
    barrelMesh.position.set(0.5, -0.4, 0.1);
    barrelMesh.castShadow = true;
    this.weaponMesh.add(barrelMesh);

    if (this.weaponType !== WeaponType.PISTOL) {
      const stock = new THREE.BoxGeometry(0.4, 0.3, this.config.size.z * 0.5);
      const stockMesh = new THREE.Mesh(stock, gunMaterial);
      stockMesh.position.set(0.5, -0.4, -1.1);
      stockMesh.castShadow = true;
      this.weaponMesh.add(stockMesh);
    }

    const grip = new THREE.BoxGeometry(0.22, 0.6, 0.3);
    const gripMesh = new THREE.Mesh(grip, gunMaterial);
    gripMesh.position.set(0.5, -0.75, -0.65);
    gripMesh.castShadow = true;
    this.weaponMesh.add(gripMesh);

    if (this.config.hasScope) {
      const scope = new THREE.BoxGeometry(0.12, 0.12, 0.4);
      const scopeMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x1a1a1a, 
        metalness: 0.8,
        roughness: 0.2
      });
      const scopeMesh = new THREE.Mesh(scope, scopeMaterial);
      scopeMesh.position.set(0.5, -0.3, -0.3);
      scopeMesh.castShadow = true;
      this.weaponMesh.add(scopeMesh);
      
      const scopeLens = new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16);
      const lensMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x0000ff, 
        transparent: true,
        opacity: 0.3,
        metalness: 0.9,
        roughness: 0.1
      });
      const lensMesh = new THREE.Mesh(scopeLens, lensMaterial);
      lensMesh.rotation.x = Math.PI / 2;
      lensMesh.position.set(0.5, -0.3, -0.1);
      this.weaponMesh.add(lensMesh);
    }

    if (this.weaponType === WeaponType.SHOTGUN) {
      const pump = new THREE.BoxGeometry(0.1, 0.15, 0.4);
      const pumpMesh = new THREE.Mesh(pump, gunMaterial);
      pumpMesh.position.set(0.5, -0.5, -0.3);
      this.weaponMesh.add(pumpMesh);
    }

    this.weaponMesh.position.set(0.7, -0.3, -0.9);
    this.weaponMesh.scale.set(2.0, 2.0, 2.0);
    this.camera.add(this.weaponMesh);
  }

  changeWeapon(weaponType: WeaponType): void {
    if (this.isScoped) {
      this.toggleScope();
    }
    this.weaponType = weaponType;
    this.config = WEAPON_CONFIGS[weaponType];
    this.damage = this.config.damage;
    this.fireRate = this.config.fireRate;
    this.range = this.config.range;
    this.maxAmmo = this.config.maxAmmo;
    this.totalAmmo = this.config.totalAmmo;
    this.reloadTime = this.config.reloadTime;
    this.currentAmmo = Math.min(this.currentAmmo, this.maxAmmo);
    this.createWeaponModel();
    if (this.weaponMesh) {
      this.weaponAnimations = new WeaponAnimations(this.weaponMesh, this.camera, this.animationManager);
    }
  }

  toggleScope(): void {
    if (!this.config.hasScope) return;
    
    this.isScoped = !this.isScoped;
    
    if (this.isScoped) {
      this.camera.fov = this.defaultFOV / this.config.scopeZoom;
      this.weaponMesh.visible = false;
    } else {
      this.camera.fov = this.defaultFOV;
      this.weaponMesh.visible = true;
    }
    
    this.camera.updateProjectionMatrix();
    
    const scopeOverlay = document.getElementById("scopeOverlay");
    if (scopeOverlay) {
      scopeOverlay.style.display = this.isScoped ? "block" : "none";
    }
    
    const crosshair = document.getElementById("crosshair");
    if (crosshair) {
      crosshair.style.display = this.isScoped ? "none" : "block";
    }
  }

  isScopedIn(): boolean {
    return this.isScoped;
  }

  getWeaponType(): WeaponType {
    return this.weaponType;
  }

  getWeaponName(): string {
    return this.config.name;
  }

  shoot(): void {
    const currentTime = Date.now() / 1000;

    if (this.isReloading) return;
    if (this.currentAmmo <= 0) {
      this.reload();
      return;
    }
    if (currentTime - this.lastShotTime < this.fireRate) return;

    this.currentAmmo--;
    this.lastShotTime = currentTime;
    this.isShooting = true;

    setTimeout(() => {
      this.isShooting = false;
    }, 100);

    this.createMuzzleFlash();
    
    if (this.soundManager) {
      this.soundManager.playShootSound(this.weaponType);
    }
    
    if (this.weaponAnimations) {
      const recoil = this.config.recoil;
      const verticalRecoil = recoil.vertical * (0.8 + Math.random() * 0.4);
      const horizontalRecoil = (Math.random() - 0.5) * recoil.horizontal;
      const cameraKick = recoil.cameraKick * (0.8 + Math.random() * 0.4);
      this.weaponAnimations.playShootAnimation(cameraKick, verticalRecoil, horizontalRecoil);
    } else {
      this.applyRecoil();
    }
  }

  private applyRecoil(): void {
    const recoil = this.config.recoil;
    const verticalRecoil = recoil.vertical * (0.8 + Math.random() * 0.4);
    const horizontalRecoil = (Math.random() - 0.5) * recoil.horizontal;
    const cameraKick = recoil.cameraKick * (0.8 + Math.random() * 0.4);

    this.weaponMesh.rotation.x = -cameraKick;
    this.weaponMesh.position.z -= cameraKick * 0.5;
    
    this.camera.rotation.x -= verticalRecoil * 0.01;
    this.camera.rotation.y += horizontalRecoil * 0.01;
    
    setTimeout(() => {
      this.weaponMesh.rotation.x = 0;
      this.weaponMesh.position.z = -0.8;
    }, 150);
  }

  private createMuzzleFlash(): void {
    const flashGroup = new THREE.Group();
    
    const direction = new THREE.Vector3();
    this.camera.getWorldDirection(direction);
    
    const right = new THREE.Vector3();
    right.setFromMatrixColumn(this.camera.matrixWorld, 0);
    right.normalize();
    
    const up = new THREE.Vector3();
    up.setFromMatrixColumn(this.camera.matrixWorld, 1);
    up.normalize();
    
    const flashPosition = new THREE.Vector3()
      .copy(this.camera.position)
      .add(direction.multiplyScalar(0.5))
      .add(right.multiplyScalar(0.3))
      .add(up.multiplyScalar(-0.2));

    const mainFlash = new THREE.SphereGeometry(0.3, 16, 16);
    const flashMaterial = new THREE.MeshBasicMaterial({
      color: 0xffff00,
      transparent: true,
      opacity: 1.0,
    });
    const flash = new THREE.Mesh(mainFlash, flashMaterial);
    flash.position.copy(flashPosition);
    flashGroup.add(flash);

    const outerFlash = new THREE.SphereGeometry(0.5, 16, 16);
    const outerMaterial = new THREE.MeshBasicMaterial({
      color: 0xff6600,
      transparent: true,
      opacity: 0.6,
    });
    const outer = new THREE.Mesh(outerFlash, outerMaterial);
    outer.position.copy(flashPosition);
    flashGroup.add(outer);

    const sparkGeometry = new THREE.ConeGeometry(0.1, 0.4, 8);
    const sparkMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
    });
    
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const spark = new THREE.Mesh(sparkGeometry, sparkMaterial);
      spark.position.copy(flashPosition);
      const sparkOffset = direction.clone().multiplyScalar(0.3);
      sparkOffset.add(right.clone().multiplyScalar(Math.cos(angle) * 0.2));
      sparkOffset.add(up.clone().multiplyScalar(Math.sin(angle) * 0.1));
      spark.position.add(sparkOffset);
      spark.lookAt(flashPosition.clone().add(direction.multiplyScalar(2)));
      flashGroup.add(spark);
    }

    this.scene.add(flashGroup);

    const animateFlash = () => {
      const scale = 0.5;
      flashGroup.scale.set(scale, scale, scale);
      flashMaterial.opacity = scale;
      outerMaterial.opacity = scale * 0.6;
    };

    let elapsed = 0;
    const duration = 0.1;
    const animate = () => {
      elapsed += 0.016;
      if (elapsed < duration) {
        const progress = elapsed / duration;
        const scale = 1 - progress;
        flashGroup.scale.set(scale, scale, scale);
        flashMaterial.opacity = scale;
        outerMaterial.opacity = scale * 0.6;
        requestAnimationFrame(animate);
      } else {
        this.scene.remove(flashGroup);
        flashGroup.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry.dispose();
            if (child.material instanceof THREE.Material) {
              child.material.dispose();
            }
          }
        });
      }
    };
    animate();

    this.createBulletTracer(flashPosition, direction);
  }

  private createBulletTracer(start: THREE.Vector3, direction: THREE.Vector3): void {
    const normalizedDirection = direction.clone().normalize();
    const tracerLength = 50;
    const end = start.clone().add(normalizedDirection.multiplyScalar(tracerLength));
    
    const tracerGeometry = new THREE.BufferGeometry().setFromPoints([start, end]);
    const tracerMaterial = new THREE.LineBasicMaterial({
      color: 0xffff00,
      linewidth: 2,
      transparent: true,
      opacity: 0.8
    });
    const tracer = new THREE.Line(tracerGeometry, tracerMaterial);
    this.scene.add(tracer);

    setTimeout(() => {
      this.scene.remove(tracer);
      tracerGeometry.dispose();
      tracerMaterial.dispose();
    }, 50);
  }

  reload(): void {
    if (this.isReloading) return;
    if (this.currentAmmo >= this.maxAmmo) return;
    if (this.totalAmmo <= 0) return;

    this.isReloading = true;
    this.reloadStartTime = Date.now() / 1000;

    if (this.soundManager) {
      this.soundManager.playReloadSound();
    }

    if (this.weaponAnimations) {
      this.weaponAnimations.playReloadAnimation();
    }

    setTimeout(() => {
      const ammoNeeded = this.maxAmmo - this.currentAmmo;
      const ammoToReload = Math.min(ammoNeeded, this.totalAmmo);
      this.currentAmmo += ammoToReload;
      this.totalAmmo -= ammoToReload;
      this.isReloading = false;
    }, this.reloadTime * 1000);
  }

  update(deltaTime: number, isMoving: boolean = false, isRunning: boolean = false): void {
    this.animationManager.update(deltaTime);
    
    if (this.isReloading) {
      const currentTime = Date.now() / 1000;
      if (currentTime - this.reloadStartTime >= this.reloadTime) {
        this.isReloading = false;
      }
    }

    if (this.weaponAnimations && !this.isScoped) {
      if (isMoving) {
        this.weaponAnimations.playSwayAnimation(deltaTime, isMoving, isRunning);
      } else {
        this.weaponAnimations.playBreatheAnimation(deltaTime);
      }
    }
  }

  getDamage(): number {
    return this.damage;
  }

  getRange(): number {
    return this.range;
  }

  getCurrentAmmo(): number {
    return this.currentAmmo;
  }

  getTotalAmmo(): number {
    return this.totalAmmo;
  }

  getIsShooting(): boolean {
    return this.isShooting;
  }

  addAmmo(amount: number): void {
    this.totalAmmo += amount;
  }

  reset(): void {
    this.currentAmmo = this.maxAmmo;
    this.totalAmmo = this.config.totalAmmo;
    this.isReloading = false;
    this.isShooting = false;
  }
}
