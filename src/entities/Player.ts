import * as THREE from "three";
import { Weapon } from "../weapons/Weapon";
import { SoundManager } from "../audio/SoundManager";
import { WeaponType } from "../weapons/WeaponTypes";
import { Equipment, EquipmentType } from "../equipment/Equipment";
import { AnimationManager } from "../animations/AnimationManager";

export class Player {
  private camera: THREE.PerspectiveCamera;
  private scene: THREE.Scene;
  private velocity: THREE.Vector3;
  private direction: THREE.Vector3;
  private canJump: boolean;
  private health: number;
  private maxHealth: number;
  private weapon!: Weapon;
  private weapons: Map<WeaponType, Weapon> = new Map();
  private currentWeaponType: WeaponType = WeaponType.ASSAULT_RIFLE;
  private equipment: Map<EquipmentType, Equipment> = new Map();
  private keys: { [key: string]: boolean } = {};
  private mouseMovement: { x: number; y: number } = { x: 0, y: 0 };
  private euler: THREE.Euler;
  private speed: number;
  private runSpeed: number;
  private walkSpeed: number;
  private isRunning: boolean;
  private obstacles: THREE.Mesh[] = [];
  private playerRadius: number = 0.5;
  private gravity: number = 20;
  private jumpForce: number = 6;
  private coyoteTime: number = 0;
  private coyoteTimeMax: number = 0.15;
  private jumpBufferTime: number = 0;
  private jumpBufferMax: number = 0.1;
  private wasGrounded: boolean = true;
  private soundManager?: SoundManager;
  private footstepTimer: number = 0;
  private footstepInterval: number = 0.6;
  private lastFootstepTime: number = 0;

  constructor(camera: THREE.PerspectiveCamera, scene: THREE.Scene) {
    this.camera = camera;
    this.scene = scene;
    this.velocity = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.canJump = false;
    this.health = 100;
    this.maxHealth = 100;
    this.euler = new THREE.Euler(0, 0, 0, "YXZ");
    this.walkSpeed = 5;
    this.runSpeed = 10;
    this.speed = this.walkSpeed;
    this.isRunning = false;
    this.wasGrounded = true;
  }

  init(soundManager?: SoundManager, animationManager?: AnimationManager): void {
    this.soundManager = soundManager;
    this.camera.position.set(0, 1.6, 0);
    
    this.weapons.set(WeaponType.ASSAULT_RIFLE, new Weapon(this.camera, this.scene, WeaponType.ASSAULT_RIFLE, soundManager, animationManager));
    this.weapons.set(WeaponType.SHOTGUN, new Weapon(this.camera, this.scene, WeaponType.SHOTGUN, soundManager, animationManager));
    this.weapons.set(WeaponType.SNIPER, new Weapon(this.camera, this.scene, WeaponType.SNIPER, soundManager, animationManager));
    this.weapons.set(WeaponType.SMG, new Weapon(this.camera, this.scene, WeaponType.SMG, soundManager, animationManager));
    this.weapons.set(WeaponType.PISTOL, new Weapon(this.camera, this.scene, WeaponType.PISTOL, soundManager, animationManager));
    
    this.weapon = this.weapons.get(this.currentWeaponType)!;
    
    this.equipment.set(EquipmentType.GRENADE, new Equipment(EquipmentType.GRENADE, 3, soundManager));
    this.equipment.set(EquipmentType.SHIELD, new Equipment(EquipmentType.SHIELD, 2, soundManager));
    this.equipment.set(EquipmentType.MEDKIT, new Equipment(EquipmentType.MEDKIT, 2, soundManager));
    
    this.setupControls();
  }

  private setupControls(): void {
    document.addEventListener("keydown", (e) => {
      this.keys[e.code] = true;
      if (e.code === "Space") {
        this.jump();
      }
    });

    document.addEventListener("keyup", (e) => {
      this.keys[e.code] = false;
    });

    document.addEventListener("mousemove", (e) => {
      if (document.pointerLockElement) {
        this.mouseMovement.x += e.movementX * 0.002;
        this.mouseMovement.y += e.movementY * 0.002;
        this.mouseMovement.y = Math.max(
          -Math.PI / 2,
          Math.min(Math.PI / 2, this.mouseMovement.y)
        );
      }
    });

    document.addEventListener("click", () => {
      if (!document.pointerLockElement) {
        document.body.requestPointerLock();
      }
    });

    let isMouseDown = false;
    let lastShotTime = 0;

    document.addEventListener("mousedown", (e) => {
      if (e.button === 0 && document.pointerLockElement) {
        isMouseDown = true;
        this.weapon.shoot();
        lastShotTime = Date.now();
      }
    });

    document.addEventListener("mouseup", (e) => {
      if (e.button === 0) {
        isMouseDown = false;
      }
    });

    const shootInterval = setInterval(() => {
      if (isMouseDown && document.pointerLockElement) {
        const now = Date.now();
        if (now - lastShotTime >= 100) {
          this.weapon.shoot();
          lastShotTime = now;
        }
      }
    }, 100);

    document.addEventListener("keydown", (e) => {
      if (e.code === "KeyR") {
        this.weapon.reload();
      }
      
      if (e.code === "Digit1") {
        this.switchWeapon(WeaponType.ASSAULT_RIFLE);
      }
      if (e.code === "Digit2") {
        this.switchWeapon(WeaponType.SHOTGUN);
      }
      if (e.code === "Digit3") {
        this.switchWeapon(WeaponType.SNIPER);
      }
      if (e.code === "Digit4") {
        this.switchWeapon(WeaponType.SMG);
      }
      if (e.code === "Digit5") {
        this.switchWeapon(WeaponType.PISTOL);
      }
      
      if (e.code === "KeyH") {
        this.useEquipment(EquipmentType.MEDKIT);
      }
    });

    document.addEventListener("mousedown", (e) => {
      if (e.button === 2 && document.pointerLockElement) {
        e.preventDefault();
        this.weapon.toggleScope();
      }
    });

    document.addEventListener("contextmenu", (e) => {
      e.preventDefault();
    });
  }

  private switchWeapon(weaponType: WeaponType): void {
    if (this.currentWeaponType === weaponType) return;
    if (!this.weapons.has(weaponType)) return;
    
    this.weapon.changeWeapon(weaponType);
    this.currentWeaponType = weaponType;
  }

  private useEquipment(type: EquipmentType): void {
    const equipment = this.equipment.get(type);
    if (!equipment) return;
    
    if (type === EquipmentType.MEDKIT) {
      if (equipment.use()) {
        this.health = Math.min(this.maxHealth, this.health + 50);
        if (this.soundManager) {
          this.soundManager.playMedkitUseSound();
        }
      }
    } else if (type === EquipmentType.GRENADE) {
      if (equipment.use()) {
        if (this.soundManager) {
          this.soundManager.playGrenadeThrowSound();
        }
      }
    } else if (type === EquipmentType.SHIELD) {
      if (equipment.use()) {
        if (this.soundManager) {
          this.soundManager.playReloadSound();
        }
      }
    }
  }

  throwGrenade(): THREE.Vector3 {
    const direction = new THREE.Vector3();
    this.camera.getWorldDirection(direction);
    const throwPosition = this.camera.position.clone();
    throwPosition.add(direction.multiplyScalar(2));
    throwPosition.y -= 0.5;
    return throwPosition;
  }

  getCurrentWeaponType(): WeaponType {
    return this.currentWeaponType;
  }

  getEquipment(type: EquipmentType): Equipment | undefined {
    return this.equipment.get(type);
  }

  private jump(): void {
    if (this.canJump || this.coyoteTime > 0) {
      this.velocity.y = this.jumpForce;
      this.canJump = false;
      this.coyoteTime = 0;
      this.jumpBufferTime = 0;
      if (this.soundManager) {
        this.soundManager.playJumpSound();
      }
    } else {
      this.jumpBufferTime = this.jumpBufferMax;
    }
  }

    update(deltaTime: number): void {
        this.isRunning = this.keys["ShiftLeft"] || this.keys["ShiftRight"];
        this.speed = this.isRunning ? this.runSpeed : this.walkSpeed;

        this.euler.setFromQuaternion(this.camera.quaternion);
        this.euler.y -= this.mouseMovement.x;
        this.euler.x -= this.mouseMovement.y;
        this.euler.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.euler.x));
        this.camera.quaternion.setFromEuler(this.euler);
        this.mouseMovement.x = 0;
        this.mouseMovement.y = 0;

        const friction = 0.85;
        this.velocity.x *= friction;
        this.velocity.z *= friction;
        this.velocity.y -= this.gravity * deltaTime;

        const forward = new THREE.Vector3();
        this.camera.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();

        const right = new THREE.Vector3();
        right.crossVectors(forward, new THREE.Vector3(0, 1, 0));
        right.normalize();

        const moveDirection = new THREE.Vector3();

        if (this.keys["KeyW"]) {
            moveDirection.add(forward);
        }
        if (this.keys["KeyS"]) {
            moveDirection.sub(forward);
        }
        if (this.keys["KeyA"]) {
            moveDirection.sub(right);
        }
        if (this.keys["KeyD"]) {
            moveDirection.add(right);
        }

        if (moveDirection.length() > 0) {
            moveDirection.normalize();
            const acceleration = this.speed * 15;
            this.velocity.x += moveDirection.x * acceleration * deltaTime;
            this.velocity.z += moveDirection.z * acceleration * deltaTime;
        }

        const maxSpeed = this.speed * 1.5;
        const currentSpeed = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.z * this.velocity.z);
        if (currentSpeed > maxSpeed) {
            const scale = maxSpeed / currentSpeed;
            this.velocity.x *= scale;
            this.velocity.z *= scale;
        }

        const newX = this.camera.position.x + this.velocity.x * deltaTime;
        const newZ = this.camera.position.z + this.velocity.z * deltaTime;
        const newY = this.camera.position.y + this.velocity.y * deltaTime;

        if (this.checkCollision(newX, this.camera.position.z, this.camera.position.y)) {
            this.velocity.x = 0;
        } else {
            this.camera.position.x = newX;
        }

        if (this.checkCollision(this.camera.position.x, newZ, this.camera.position.y)) {
            this.velocity.z = 0;
        } else {
            this.camera.position.z = newZ;
        }

        this.camera.position.y = newY;

        const isGrounded = this.camera.position.y <= 1.6;
        
        if (isGrounded) {
            if (this.velocity.y < 0) {
                if (this.soundManager && !this.wasGrounded) {
                    this.soundManager.playLandSound();
                }
                this.velocity.y = 0;
            }
            this.camera.position.y = 1.6;
            
            if (this.wasGrounded) {
                this.canJump = true;
                this.coyoteTime = this.coyoteTimeMax;
            } else {
                this.canJump = true;
                this.coyoteTime = this.coyoteTimeMax;
            }
            
            if (this.jumpBufferTime > 0) {
                this.velocity.y = this.jumpForce;
                this.canJump = false;
                this.coyoteTime = 0;
                this.jumpBufferTime = 0;
                if (this.soundManager) {
                    this.soundManager.playJumpSound();
                }
            }
        } else {
            if (this.wasGrounded) {
                this.coyoteTime = this.coyoteTimeMax;
            }
            this.coyoteTime -= deltaTime;
            this.canJump = false;
        }
        
        if (this.jumpBufferTime > 0) {
            this.jumpBufferTime -= deltaTime;
        }
        
        this.wasGrounded = isGrounded;

        const isMoving = this.velocity.x !== 0 || this.velocity.z !== 0;
        this.weapon.update(deltaTime, isMoving, this.isRunning);
        
        if (isMoving && isGrounded) {
          const currentTime = Date.now() / 1000;
          const interval = this.isRunning ? this.footstepInterval * 0.4 : this.footstepInterval;
          
          if (currentTime - this.lastFootstepTime >= interval) {
            this.lastFootstepTime = currentTime;
            if (this.soundManager) {
              this.soundManager.playFootstepSound();
            }
          }
        } else {
          this.lastFootstepTime = 0;
        }
    }

  getPosition(): THREE.Vector3 {
    return this.camera.position.clone();
  }

  getHealth(): number {
    return (this.health / this.maxHealth) * 100;
  }

  takeDamage(amount: number): void {
    this.health -= amount;
    if (this.health < 0) {
      this.health = 0;
    }
  }

  addHealth(amount: number): void {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }

  getWeapon(): Weapon {
    return this.weapon;
  }

    setObstacles(obstacles: THREE.Mesh[]): void {
        this.obstacles = obstacles;
    }

    private checkCollision(x: number, z: number, y: number): boolean {
        const playerPos = new THREE.Vector3(x, y, z);
        
        for (const obstacle of this.obstacles) {
            const box = new THREE.Box3().setFromObject(obstacle);
            const obstaclePos = new THREE.Vector3();
            box.getCenter(obstaclePos);
            
            const size = new THREE.Vector3();
            box.getSize(size);
            
            const distanceX = Math.abs(playerPos.x - obstaclePos.x);
            const distanceZ = Math.abs(playerPos.z - obstaclePos.z);
            const distanceY = Math.abs(playerPos.y - obstaclePos.y);
            
            const minDistanceX = this.playerRadius + size.x / 2;
            const minDistanceZ = this.playerRadius + size.z / 2;
            const minDistanceY = 1.6 + size.y / 2;
            
            if (distanceX < minDistanceX && distanceZ < minDistanceZ && distanceY < minDistanceY) {
                return true;
            }
        }
        
        return false;
    }

    reset(): void {
        this.health = this.maxHealth;
        this.camera.position.set(0, 1.6, 0);
        this.velocity.set(0, 0, 0);
        this.weapon.reset();
        this.footstepTimer = 0;
    }

    setMouseSensitivity(sensitivity: number): void {
    }
}
