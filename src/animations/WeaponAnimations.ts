import * as THREE from "three";
import { AnimationManager } from "./AnimationManager";

export class WeaponAnimations {
  private animationManager: AnimationManager;
  private weaponMesh: THREE.Group;
  private camera: THREE.PerspectiveCamera;
  private basePosition: THREE.Vector3;
  private baseRotation: THREE.Euler;

  constructor(
    weaponMesh: THREE.Group,
    camera: THREE.PerspectiveCamera,
    animationManager: AnimationManager
  ) {
    this.weaponMesh = weaponMesh;
    this.camera = camera;
    this.animationManager = animationManager;
    this.basePosition = weaponMesh.position.clone();
    this.baseRotation = new THREE.Euler().setFromQuaternion(weaponMesh.quaternion);
  }

  playShootAnimation(recoilAmount: number, verticalRecoil: number, horizontalRecoil: number): void {
    const originalX = this.weaponMesh.rotation.x;
    const originalZ = this.weaponMesh.position.z;
    const originalCameraX = this.camera.rotation.x;
    const originalCameraY = this.camera.rotation.y;

    this.animationManager.addAnimation(
      "shoot",
      0.15,
      (progress) => {
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const kickAmount = recoilAmount * (1 - easeOut);
        const vertAmount = verticalRecoil * (1 - easeOut);
        const horizAmount = horizontalRecoil * (1 - easeOut);
        
        this.weaponMesh.rotation.x = originalX - kickAmount;
        this.weaponMesh.position.z = originalZ - kickAmount * 0.5;
        this.camera.rotation.x = originalCameraX - vertAmount * 0.01;
        this.camera.rotation.y = originalCameraY + horizAmount * 0.01;
      },
      () => {
        this.animationManager.addAnimation(
          "shootReturn",
          0.1,
          (progress) => {
            const easeIn = Math.pow(progress, 2);
            const kickAmount = recoilAmount * (1 - easeIn);
            const vertAmount = verticalRecoil * (1 - easeIn);
            const horizAmount = horizontalRecoil * (1 - easeIn);
            
            this.weaponMesh.rotation.x = originalX - kickAmount;
            this.weaponMesh.position.z = originalZ - kickAmount * 0.5;
            this.camera.rotation.x = originalCameraX - vertAmount * 0.01;
            this.camera.rotation.y = originalCameraY + horizAmount * 0.01;
          }
        );
      }
    );
  }

  playReloadAnimation(): void {
    const originalY = this.weaponMesh.position.y;
    const originalRotationZ = this.weaponMesh.rotation.z;

    this.animationManager.addAnimation(
      "reloadStart",
      0.2,
      (progress) => {
        this.weaponMesh.position.y = originalY - 0.2 * progress;
        this.weaponMesh.rotation.z = originalRotationZ + 0.3 * progress;
      },
      () => {
        this.animationManager.addAnimation(
          "reloadEnd",
          0.2,
          (progress) => {
            this.weaponMesh.position.y = originalY - 0.2 * (1 - progress);
            this.weaponMesh.rotation.z = originalRotationZ + 0.3 * (1 - progress);
          }
        );
      }
    );
  }

  playSwayAnimation(deltaTime: number, isMoving: boolean, isRunning: boolean): void {
    const swaySpeed = isRunning ? 8 : 4;
    const swayAmount = isMoving ? (isRunning ? 0.02 : 0.01) : 0.005;
    
    const time = Date.now() * 0.001;
    this.weaponMesh.position.x = this.basePosition.x + Math.sin(time * swaySpeed) * swayAmount;
    this.weaponMesh.position.y = this.basePosition.y + Math.cos(time * swaySpeed * 0.7) * swayAmount;
    this.weaponMesh.rotation.z = Math.sin(time * swaySpeed * 0.5) * swayAmount * 2;
  }

  playBreatheAnimation(deltaTime: number): void {
    const time = Date.now() * 0.001;
    const breatheAmount = 0.003;
    this.weaponMesh.position.y = this.basePosition.y + Math.sin(time * 2) * breatheAmount;
  }
}

