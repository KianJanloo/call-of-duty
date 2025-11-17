import { Game } from "./Game";

let gameInstance: Game | null = null;

(window as any).startGame = () => {
  if (gameInstance) {
    (gameInstance as any).startGame();
  } else {
    console.error("Game instance not initialized yet");
  }
};

window.addEventListener("DOMContentLoaded", () => {
  gameInstance = new Game();
  gameInstance.init();
  console.log("Game initialized, startGame function available");
});
