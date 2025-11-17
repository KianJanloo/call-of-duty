export interface GameConfig {
  playerSpeed: number;
  mouseSensitivity: number;
  gravity: number;
  jumpForce: number;
  defaultFOV: number;
}

export const DEFAULT_GAME_CONFIG: GameConfig = {
  playerSpeed: 5,
  mouseSensitivity: 0.002,
  gravity: 9.8,
  jumpForce: 8,
  defaultFOV: 75
};

