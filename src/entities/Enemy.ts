import * as THREE from "three";
import { SoundManager } from "../audio/SoundManager";

export enum EnemyType {
  NORMAL = "normal",
  FAST = "fast",
  TANK = "tank",
  STEALTH = "stealth",
  BOSS = "boss"
}

export enum EnemyAbility {
  NONE = "none",
  CHARGE = "charge",
  TELEPORT = "teleport",
  SHIELD = "shield",
  REGENERATE = "regenerate"
}

export class Enemy {
  private position: THREE.Vector3;
  private scene: THREE.Scene;
  private mesh!: THREE.Group;
  private knifeMesh!: THREE.Group;
  private health: number;
  private maxHealth: number;
  private speed: number;
  private damage: number;
  private attackRange: number;
  private attackCooldown: number;
  private lastAttackTime: number;
  private healthMultiplier: number = 1.0;
  private speedMultiplier: number = 1.0;
  private damageMultiplier: number = 1.0;
  private alive: boolean;
  private soundManager: SoundManager | null = null;
  private enemyType: EnemyType;
  private obstacles: THREE.Mesh[] = [];
  private rightArm!: THREE.Mesh;
  private knifeAnimation: number = 0;
  private stuckTime: number = 0;
  private lastPosition: THREE.Vector3 = new THREE.Vector3();
  private stuckThreshold: number = 0.05;
  private stuckMaxTime: number = 1.5;
  private lastMoveDistance: number = 0;
  private ability: EnemyAbility = EnemyAbility.NONE;
  private abilityCooldown: number = 0;
  private abilityTimer: number = 0;
  private isCharging: boolean = false;
  private chargeDirection: THREE.Vector3 = new THREE.Vector3();
  private hasShield: boolean = false;
  private pathfindingNodes: THREE.Vector3[] = [];
  private currentPathIndex: number = 0;

  constructor(
    position: THREE.Vector3,
    scene: THREE.Scene,
    soundManager?: SoundManager,
    enemyType: EnemyType = EnemyType.NORMAL,
    obstacles: THREE.Mesh[] = []
  ) {
    this.position = position.clone();
    this.scene = scene;
    this.enemyType = enemyType;
    this.obstacles = obstacles;

    switch (enemyType) {
      case EnemyType.FAST:
        this.maxHealth = 30;
        this.speed = 4.0;
        this.damage = 8;
        this.attackRange = 1.5;
        this.attackCooldown = 1.0;
        this.ability = EnemyAbility.CHARGE;
        this.abilityCooldown = 5.0;
        break;
      case EnemyType.TANK:
        this.maxHealth = 100;
        this.speed = 2.0;
        this.damage = 20;
        this.attackRange = 2.5;
        this.attackCooldown = 2.0;
        this.ability = EnemyAbility.SHIELD;
        this.abilityCooldown = 8.0;
        break;
      case EnemyType.STEALTH:
        this.maxHealth = 40;
        this.speed = 3.0;
        this.damage = 12;
        this.attackRange = 2;
        this.attackCooldown = 1.2;
        this.ability = EnemyAbility.TELEPORT;
        this.abilityCooldown = 6.0;
        break;
      case EnemyType.BOSS:
        this.maxHealth = 300;
        this.speed = 2.5;
        this.damage = 25;
        this.attackRange = 3.0;
        this.attackCooldown = 1.5;
        this.ability = EnemyAbility.REGENERATE;
        this.abilityCooldown = 10.0;
        break;
      default:
        this.maxHealth = 50;
        this.speed = 2.5;
        this.damage = 10;
        this.attackRange = 2;
        this.attackCooldown = 1.5;
        this.ability = EnemyAbility.NONE;
        this.abilityCooldown = 0;
    }

    this.health = this.maxHealth * this.healthMultiplier;
    this.maxHealth *= this.healthMultiplier;
    this.speed *= this.speedMultiplier;
    this.damage *= this.damageMultiplier;
    this.lastAttackTime = 0;
    this.alive = true;
    this.soundManager = soundManager || null;
    this.createMesh();
  }

  private createMesh(): void {
    this.mesh = new THREE.Group();

    const bodyColor = this.getBodyColor();
    const bodyMaterial = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.7 });

    const torsoGeometry = new THREE.BoxGeometry(0.4, 0.8, 0.3);
    const torso = new THREE.Mesh(torsoGeometry, bodyMaterial);
    torso.position.y = 1.2;
    torso.castShadow = true;
    this.mesh.add(torso);

    if (this.enemyType === EnemyType.NORMAL || this.enemyType === EnemyType.FAST) {
      const chestGeometry = new THREE.BoxGeometry(0.35, 0.4, 0.25);
      const chestMaterial = new THREE.MeshStandardMaterial({ 
        color: bodyColor * 0.7, 
        roughness: 0.5,
        metalness: 0.3
      });
      const chest = new THREE.Mesh(chestGeometry, chestMaterial);
      chest.position.set(0, 1.3, 0.15);
      this.mesh.add(chest);
    }

    const headGeometry = new THREE.SphereGeometry(0.18, 16, 16);
    const headMaterial = new THREE.MeshStandardMaterial({ color: 0xffdbac, roughness: 0.8 });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 1.8;
    head.castShadow = true;
    this.mesh.add(head);

    const leftArmGeometry = new THREE.CapsuleGeometry(0.08, 0.5, 8, 8);
    const leftArm = new THREE.Mesh(leftArmGeometry, bodyMaterial);
    leftArm.position.set(-0.3, 1.2, 0);
    leftArm.castShadow = true;
    this.mesh.add(leftArm);

    this.rightArm = new THREE.Mesh(leftArmGeometry, bodyMaterial);
    this.rightArm.position.set(0.3, 1.2, 0);
    this.rightArm.castShadow = true;
    this.mesh.add(this.rightArm);

    const leftLegGeometry = new THREE.CapsuleGeometry(0.1, 0.6, 8, 8);
    const leftLeg = new THREE.Mesh(leftLegGeometry, bodyMaterial);
    leftLeg.position.set(-0.15, 0.5, 0);
    leftLeg.castShadow = true;
    this.mesh.add(leftLeg);

    const rightLegGeometry = new THREE.CapsuleGeometry(0.1, 0.6, 8, 8);
    const rightLeg = new THREE.Mesh(rightLegGeometry, bodyMaterial);
    rightLeg.position.set(0.15, 0.5, 0);
    rightLeg.castShadow = true;
    this.mesh.add(rightLeg);

    this.knifeMesh = new THREE.Group();
    const knifeBladeGeometry = new THREE.BoxGeometry(0.15, 0.02, 0.3);
    const knifeBladeMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x888888, 
      metalness: 0.9, 
      roughness: 0.2 
    });
    const knifeBlade = new THREE.Mesh(knifeBladeGeometry, knifeBladeMaterial);
    knifeBlade.position.set(0, 0, 0.15);
    this.knifeMesh.add(knifeBlade);

    const knifeHandleGeometry = new THREE.BoxGeometry(0.08, 0.02, 0.1);
    const knifeHandleMaterial = new THREE.MeshStandardMaterial({ color: 0x4a3728 });
    const knifeHandle = new THREE.Mesh(knifeHandleGeometry, knifeHandleMaterial);
    knifeHandle.position.set(0, 0, -0.05);
    this.knifeMesh.add(knifeHandle);

    this.knifeMesh.position.set(0.25, 0.2, 0.1);
    this.knifeMesh.rotation.z = Math.PI / 4;
    this.knifeMesh.rotation.x = -Math.PI / 6;
    this.rightArm.add(this.knifeMesh);

    if (this.enemyType === EnemyType.STEALTH) {
      const hoodGeometry = new THREE.ConeGeometry(0.2, 0.3, 8);
      const hoodMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });
      const hood = new THREE.Mesh(hoodGeometry, hoodMaterial);
      hood.position.y = 0.15;
      hood.rotation.x = Math.PI;
      head.add(hood);
    }

    if (this.enemyType === EnemyType.TANK) {
      const armorGeometry = new THREE.BoxGeometry(0.5, 0.9, 0.35);
      const armorMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x444444, 
        metalness: 0.8 
      });
      const armor = new THREE.Mesh(armorGeometry, armorMaterial);
      armor.position.y = 1.2;
      this.mesh.add(armor);
    }

    if (this.enemyType === EnemyType.BOSS) {
      this.mesh.scale.set(1.5, 1.5, 1.5);
      
      const crownGeometry = new THREE.ConeGeometry(0.3, 0.4, 8);
      const crownMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xffd700,
        metalness: 0.9,
        roughness: 0.1
      });
      const crown = new THREE.Mesh(crownGeometry, crownMaterial);
      crown.position.y = 2.2;
      this.mesh.add(crown);
      
      const glowGeometry = new THREE.SphereGeometry(0.25, 16, 16);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0xff0000,
        transparent: true,
        opacity: 0.5
      });
      const glow = new THREE.Mesh(glowGeometry, glowMaterial);
      glow.position.y = 1.8;
      this.mesh.add(glow);
    }

    this.mesh.position.copy(this.position);
    this.mesh.userData.enemy = this;
    this.scene.add(this.mesh);
  }

  private getBodyColor(): number {
    switch (this.enemyType) {
      case EnemyType.FAST:
        return 0xff6600;
      case EnemyType.TANK:
        return 0x666666;
      case EnemyType.STEALTH:
        return 0x333333;
      case EnemyType.BOSS:
        return 0x8b0000;
      default:
        return 0xff0000;
    }
  }

  private checkObstacleCollision(newX: number, newZ: number): boolean {
    const testPos = new THREE.Vector3(newX, this.position.y, newZ);
    const enemyRadius = 0.35;

    for (const obstacle of this.obstacles) {
      const box = new THREE.Box3().setFromObject(obstacle);
      const obstaclePos = new THREE.Vector3();
      box.getCenter(obstaclePos);

      const size = new THREE.Vector3();
      box.getSize(size);

      const distanceX = Math.abs(testPos.x - obstaclePos.x);
      const distanceZ = Math.abs(testPos.z - obstaclePos.z);

      const minDistanceX = enemyRadius + size.x / 2;
      const minDistanceZ = enemyRadius + size.z / 2;

      if (distanceX < minDistanceX && distanceZ < minDistanceZ) {
        return true;
      }
    }

    return false;
  }

  update(deltaTime: number, targetPosition: THREE.Vector3): void {
    if (!this.alive) return;

    this.abilityTimer += deltaTime;
    
    if (this.abilityTimer >= this.abilityCooldown && this.ability !== EnemyAbility.NONE) {
      this.useAbility(targetPosition);
      this.abilityTimer = 0;
    }

    if (this.ability === EnemyAbility.REGENERATE && this.health < this.maxHealth) {
      this.health = Math.min(this.maxHealth, this.health + deltaTime * 5);
    }

    const direction = new THREE.Vector3().subVectors(
      targetPosition,
      this.position
    );
    direction.y = 0;
    const distance = direction.length();

    if (distance > this.attackRange) {
      direction.normalize();
      
      let movementSpeed = this.speed;
      let newX: number;
      let newZ: number;
      
      if (this.isCharging) {
        movementSpeed = this.speed * 3;
        newX = this.position.x + this.chargeDirection.x * movementSpeed * deltaTime;
        newZ = this.position.z + this.chargeDirection.z * movementSpeed * deltaTime;
        if (this.checkObstacleCollision(newX, newZ) || distance < 3) {
          this.isCharging = false;
          movementSpeed = this.speed;
          const baseMovementDistance = movementSpeed * deltaTime;
          const movementDistance = Math.max(baseMovementDistance, 0.02);
          newX = this.position.x + direction.x * movementDistance;
          newZ = this.position.z + direction.z * movementDistance;
        }
      } else {
        const baseMovementDistance = movementSpeed * deltaTime;
        const movementDistance = Math.max(baseMovementDistance, 0.02);
        newX = this.position.x + direction.x * movementDistance;
        newZ = this.position.z + direction.z * movementDistance;
      }

      if (this.checkObstacleCollision(newX, newZ)) {
        const right = new THREE.Vector3(-direction.z, 0, direction.x);
        const left = new THREE.Vector3(direction.z, 0, -direction.x);
        
        let foundPath = false;
        const movementDistance = movementSpeed * deltaTime;
        
        const testAngles = [
          0, Math.PI / 4, -Math.PI / 4, Math.PI / 2, -Math.PI / 2,
          Math.PI * 3 / 4, -Math.PI * 3 / 4, Math.PI
        ];
        
        for (const sideDir of [right, left]) {
          for (let dist = 1; dist <= 3; dist++) {
            const sideX = this.position.x + sideDir.x * movementDistance * dist;
            const sideZ = this.position.z + sideDir.z * movementDistance * dist;
            if (!this.checkObstacleCollision(sideX, sideZ)) {
              const newDist = new THREE.Vector3(sideX, 0, sideZ).distanceTo(targetPosition);
              if (newDist < distance) {
                newX = sideX;
                newZ = sideZ;
                foundPath = true;
                break;
              }
            }
          }
          if (foundPath) break;
        }
        
        if (!foundPath) {
          for (const angle of testAngles) {
            const testX = this.position.x + Math.cos(angle) * movementDistance;
            const testZ = this.position.z + Math.sin(angle) * movementDistance;
            if (!this.checkObstacleCollision(testX, testZ)) {
              const newDist = new THREE.Vector3(testX, 0, testZ).distanceTo(targetPosition);
              if (newDist < distance * 1.5){
                newX = testX;
                newZ = testZ;
                foundPath = true;
                break;
              }
            }
          }
        }
        
        if (!foundPath) {
          const backX = this.position.x - direction.x * movementDistance * 0.5;
          const backZ = this.position.z - direction.z * movementDistance * 0.5;
          if (!this.checkObstacleCollision(backX, backZ)) {
            newX = backX;
            newZ = backZ;
          }
        }
      }

      const movedDistance = Math.sqrt(
        Math.pow(newX - this.position.x, 2) + 
        Math.pow(newZ - this.position.z, 2)
      );

      if (movedDistance < this.stuckThreshold) {
        this.stuckTime += deltaTime;
        if (this.stuckTime > this.stuckMaxTime) {
          const angles = [0, Math.PI / 4, Math.PI / 2, Math.PI * 3 / 4, Math.PI, Math.PI * 5 / 4, Math.PI * 3 / 2, Math.PI * 7 / 4];
          let foundEscape = false;
          for (const angle of angles) {
            for (let dist = 1; dist <= 2; dist += 0.5) {
              const testX = this.position.x + Math.cos(angle) * dist;
              const testZ = this.position.z + Math.sin(angle) * dist;
              if (!this.checkObstacleCollision(testX, testZ)) {
                const movementDistance = movementSpeed * deltaTime;
                newX = this.position.x + Math.cos(angle) * movementDistance;
                newZ = this.position.z + Math.sin(angle) * movementDistance;
                this.stuckTime = 0;
                foundEscape = true;
                break;
              }
            }
            if (foundEscape) break;
          }
        } else {
          const randomAngle = Math.random() * Math.PI * 2;
          const movementDistance = movementSpeed * deltaTime;
          const smallMove = movementDistance * 0.5;
          const testX = this.position.x + Math.cos(randomAngle) * smallMove;
          const testZ = this.position.z + Math.sin(randomAngle) * smallMove;
          if (!this.checkObstacleCollision(testX, testZ)) {
            newX = testX;
            newZ = testZ;
          }
        }
      } else {
        this.stuckTime = 0;
      }

      this.lastMoveDistance = movedDistance;
      this.position.x = newX;
      this.position.z = newZ;
    }

    const lookAtTarget = targetPosition.clone();
    lookAtTarget.y = this.position.y + 1;
    this.mesh.lookAt(lookAtTarget);

    const bobAmount = Math.sin(Date.now() * 0.005 + this.position.x * 0.1) * 0.05;
    this.mesh.position.set(
      this.position.x,
      this.position.y + bobAmount,
      this.position.z
    );
    
    if (this.position.y !== 0) {
      this.position.y = 0;
    }

    this.knifeAnimation += deltaTime * 5;
    if (distance <= this.attackRange) {
      const attackProgress = Math.min(1, (Date.now() / 1000 - this.lastAttackTime) / 0.3);
      if (attackProgress < 1) {
        const swingAmount = Math.sin(attackProgress * Math.PI) * 0.5;
        this.knifeMesh.rotation.z = Math.PI / 4 + swingAmount;
        this.rightArm.rotation.x = swingAmount;
      } else {
        this.knifeMesh.rotation.z = Math.PI / 4;
        this.rightArm.rotation.x = 0;
      }
    } else {
      this.knifeMesh.rotation.z = Math.PI / 4;
      this.rightArm.rotation.x = 0;
    }
  }

  takeDamage(amount: number): void {
    if (!this.alive) return;
    if (this.hasShield) {
      amount *= 0.3;
    }
    this.health -= amount;
    if (this.health <= 0) {
      this.alive = false;
      this.mesh.visible = false;
      this.mesh.position.set(0, -1000, 0);
    }
  }

  private useAbility(targetPosition: THREE.Vector3): void {
    switch (this.ability) {
      case EnemyAbility.CHARGE:
        if (this.position.distanceTo(targetPosition) > 5 && this.position.distanceTo(targetPosition) < 15) {
          this.isCharging = true;
          this.chargeDirection = new THREE.Vector3().subVectors(targetPosition, this.position);
          this.chargeDirection.y = 0;
          this.chargeDirection.normalize();
        }
        break;
      case EnemyAbility.TELEPORT:
        if (this.position.distanceTo(targetPosition) > 10) {
          const angle = Math.random() * Math.PI * 2;
          const distance = 5 + Math.random() * 5;
          const newPos = targetPosition.clone();
          newPos.x += Math.cos(angle) * distance;
          newPos.z += Math.sin(angle) * distance;
          newPos.y = 0;
          if (!this.checkObstacleCollision(newPos.x, newPos.z)) {
            this.position.copy(newPos);
            this.mesh.position.copy(newPos);
          }
        }
        break;
      case EnemyAbility.SHIELD:
        this.hasShield = true;
        setTimeout(() => {
          this.hasShield = false;
        }, 5000);
        break;
    }
  }

  getPosition(): THREE.Vector3 {
    return this.position.clone();
  }

  getMesh(): THREE.Group {
    return this.mesh;
  }

  getDamage(): number {
    return this.damage;
  }

  getAttackRange(): number {
    return this.attackRange;
  }

  setHealthMultiplier(multiplier: number): void {
    this.healthMultiplier = multiplier;
  }

  setSpeedMultiplier(multiplier: number): void {
    this.speedMultiplier = multiplier;
  }

  setDamageMultiplier(multiplier: number): void {
    this.damageMultiplier = multiplier;
  }

  canAttack(): boolean {
    if (!this.alive) return false;
    const currentTime = Date.now() / 1000;
    const timeSinceLastAttack = currentTime - this.lastAttackTime;
    return timeSinceLastAttack >= this.attackCooldown;
  }

  attack(): void {
    if (!this.alive) return;
    const currentTime = Date.now() / 1000;
    if (currentTime - this.lastAttackTime >= this.attackCooldown) {
      this.lastAttackTime = currentTime;
      this.knifeAnimation = 0;
    }
  }

  isAlive(): boolean {
    return this.alive;
  }

  getEnemyType(): EnemyType {
    return this.enemyType;
  }

  setObstacles(obstacles: THREE.Mesh[]): void {
    this.obstacles = obstacles;
  }

  remove(): void {
    this.scene.remove(this.mesh);
    this.mesh.traverse((child: THREE.Object3D) => {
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
}
