import * as THREE from "three";

export class AnimationManager {
  private animations: Map<string, (deltaTime: number) => void> = new Map();
  private activeAnimations: Set<string> = new Set();

  addAnimation(
    id: string,
    duration: number,
    updateFn: (progress: number) => void,
    onComplete?: () => void
  ): void {
    let elapsed = 0;

    const animation = (deltaTime: number) => {
      elapsed += deltaTime;
      const progress = Math.min(elapsed / duration, 1);
      
      updateFn(progress);
      
      if (progress >= 1) {
        this.removeAnimation(id);
        if (onComplete) {
          onComplete();
        }
      }
    };

    this.animations.set(id, animation);
    this.activeAnimations.add(id);
  }

  removeAnimation(id: string): void {
    this.animations.delete(id);
    this.activeAnimations.delete(id);
  }

  update(deltaTime: number): void {
    this.animations.forEach((animation) => {
      animation(deltaTime);
    });
  }

  clear(): void {
    this.animations.clear();
    this.activeAnimations.clear();
  }
}

