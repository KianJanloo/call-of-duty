import * as THREE from "three";
import { Player } from "../entities/Player";
import { Enemy } from "../entities/Enemy";
import { SoundManager } from "../audio/SoundManager";
import { WeaponType } from "../weapons/WeaponTypes";
import { EquipmentType } from "../equipment/Equipment";
import { LevelManager } from "../levels/LevelManager";
import { AnimationManager } from "../animations/AnimationManager";

export class Game {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private player!: Player;
  private enemies: Enemy[] = [];
  private obstacles: THREE.Mesh[] = [];
  private grenades: Array<{ position: THREE.Vector3; timer: number; mesh: THREE.Mesh; velocity: THREE.Vector3 }> = [];
  private pickups: Array<{ position: THREE.Vector3; type: string; mesh: THREE.Mesh; rotation: number }> = [];
  private particlePools: Map<string, THREE.Mesh[]> = new Map();
  private clock: THREE.Clock;
  private score: number = 0;
  private gameOver: boolean = false;
  private enemySpawnTimer: number = 0;
  private enemySpawnInterval: number = 3;
  private isPaused: boolean = false;
  private isStarted: boolean = false;
  private soundManager: SoundManager;
  private gameStartTime: number = 0;
  private levelManager: LevelManager;
  private animationManager: AnimationManager;
  private particlesEnabled: boolean = true;

  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.renderer = new THREE.WebGLRenderer({
      canvas: document.getElementById("gameCanvas") as HTMLCanvasElement,
      antialias: true,
    });
    this.clock = new THREE.Clock();
    this.soundManager = new SoundManager();
    this.levelManager = new LevelManager();
    this.animationManager = new AnimationManager();
  }

  init(): void {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x87ceeb);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = true;

    this.setupLighting();
    this.setupEnvironment();
    this.setupPlayer();
    this.setupEventListeners();

    setTimeout(() => {
      this.setupMenu();
    }, 100);

    this.animate();
  }

    private setupLighting(): void {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.9);
        directionalLight.position.set(100, 150, 50);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 4096;
        directionalLight.shadow.mapSize.height = 4096;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 800;
        directionalLight.shadow.camera.left = -200;
        directionalLight.shadow.camera.right = 200;
        directionalLight.shadow.camera.top = 200;
        directionalLight.shadow.camera.bottom = -200;
        directionalLight.shadow.bias = -0.0001;
        directionalLight.shadow.normalBias = 0.02;
        directionalLight.shadow.radius = 10;
        this.scene.add(directionalLight);

        const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x4a5d23, 0.3);
        this.scene.add(hemisphereLight);
    }

  private setupEnvironment(): void {
    const groundGeometry = new THREE.PlaneGeometry(1000, 1000, 50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x5a6d33,
      roughness: 0.8,
      metalness: 0.1
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const vertices = groundGeometry.attributes.position.array as Float32Array;
    for (let i = 2; i < vertices.length; i += 3) {
      vertices[i] = Math.random() * 0.5;
    }
    groundGeometry.attributes.position.needsUpdate = true;
    groundGeometry.computeVertexNormals();

    const skyGeometry = new THREE.SphereGeometry(2000, 32, 32);
    const skyMaterial = new THREE.MeshBasicMaterial({
      color: 0x87CEEB,
      side: THREE.BackSide,
      fog: false
    });
    const sky = new THREE.Mesh(skyGeometry, skyMaterial);
    this.scene.add(sky);

    this.scene.fog = new THREE.Fog(0x87CEEB, 100, 600);

    for (let i = 0; i < 100; i++) {
      const boxSize = Math.random() * 4 + 1;
      const boxGeometry = new THREE.BoxGeometry(boxSize, boxSize * 2.5, boxSize);
      const colors = [0x8B4513, 0x654321, 0xA0522D, 0xCD853F, 0xD2691E];
      const boxMaterial = new THREE.MeshStandardMaterial({ 
        color: colors[Math.floor(Math.random() * colors.length)],
        roughness: 0.7,
        metalness: 0.1
      });
      const box = new THREE.Mesh(boxGeometry, boxMaterial);
      box.position.set(
        (Math.random() - 0.5) * 400,
        boxSize * 1.25,
        (Math.random() - 0.5) * 400
      );
      box.rotation.y = Math.random() * Math.PI * 2;
      box.castShadow = true;
      box.receiveShadow = true;
      this.scene.add(box);
      this.obstacles.push(box);
    }

    for (let i = 0; i < 50; i++) {
      const treeGroup = new THREE.Group();
      
      const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.4, 3, 8);
      const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x4a3728 });
      const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
      trunk.position.y = 1.5;
      treeGroup.add(trunk);

      const leavesGeometry = new THREE.ConeGeometry(2.5, 6, 8);
      const leavesMaterial = new THREE.MeshStandardMaterial({ color: 0x1a5f1a });
      const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
      leaves.position.y = 4.5;
      treeGroup.add(leaves);

      treeGroup.position.set(
        (Math.random() - 0.5) * 400,
        0,
        (Math.random() - 0.5) * 400
      );
      treeGroup.castShadow = true;
      treeGroup.receiveShadow = true;
      this.scene.add(treeGroup);
      
      const trunkCollider = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.5, 3, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      trunkCollider.position.copy(treeGroup.position);
      trunkCollider.position.y = 1.5;
      this.scene.add(trunkCollider);
      this.obstacles.push(trunkCollider);
    }

    for (let i = 0; i < 30; i++) {
      const rockSize = Math.random() * 1.5 + 0.5;
      const rockGeometry = new THREE.DodecahedronGeometry(rockSize, 0);
      const rockMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x696969,
        roughness: 0.9
      });
      const rock = new THREE.Mesh(rockGeometry, rockMaterial);
      rock.position.set(
        (Math.random() - 0.5) * 400,
        rockSize,
        (Math.random() - 0.5) * 400
      );
      rock.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      rock.castShadow = true;
      rock.receiveShadow = true;
      this.scene.add(rock);
      this.obstacles.push(rock);
    }
  }

  private setupPlayer(): void {
    this.player = new Player(this.camera, this.scene);
    this.player.init(this.soundManager, this.animationManager);
    this.player.setObstacles(this.obstacles);
    this.camera.position.set(0, 1.6, 0);
    this.camera.lookAt(0, 1.6, -1);
  }

  private setupEnemies(): void {
    this.enemies.forEach((enemy) => enemy.remove());
    this.enemies = [];
    for (let i = 0; i < 5; i++) {
      this.spawnEnemy();
    }
  }

  private spawnEnemy(): void {
    if (!this.levelManager.shouldSpawnEnemy(this.enemies.length)) {
      return;
    }

    let spawnAttempts = 0;
    let validSpawn = false;
    let x = 0;
    let z = 0;

    while (!validSpawn && spawnAttempts < 20) {
      const spawnDistance = 40 + Math.random() * 20;
      const angle = Math.random() * Math.PI * 2;
      x = Math.cos(angle) * spawnDistance;
      z = Math.sin(angle) * spawnDistance;

      let hasCollision = false;
      for (const obstacle of this.obstacles) {
        const box = new THREE.Box3().setFromObject(obstacle);
        const obstaclePos = new THREE.Vector3();
        box.getCenter(obstaclePos);
        
        const size = new THREE.Vector3();
        box.getSize(size);
        
        const distanceX = Math.abs(x - obstaclePos.x);
        const distanceZ = Math.abs(z - obstaclePos.z);
        
        const minDistanceX = 0.5 + size.x / 2;
        const minDistanceZ = 0.5 + size.z / 2;
        
        if (distanceX < minDistanceX && distanceZ < minDistanceZ) {
          hasCollision = true;
          break;
        }
      }

      if (!hasCollision) {
        validSpawn = true;
      }
      spawnAttempts++;
    }

    const enemyType = this.levelManager.getEnemyType();
    const config = this.levelManager.getCurrentConfig();
    
    const enemy = new Enemy(
      new THREE.Vector3(x, 0, z),
      this.scene,
      this.soundManager,
      enemyType,
      this.obstacles
    );

    if (config) {
      enemy.setHealthMultiplier(config.enemyHealthMultiplier);
      enemy.setSpeedMultiplier(config.enemySpeedMultiplier);
      enemy.setDamageMultiplier(config.enemyDamageMultiplier);
    }

    this.enemies.push(enemy);
  }

  private setupMenu(): void {
    console.log("Setting up menu...");
    const startButton = document.getElementById("startButton");
    const resumeButton = document.getElementById("resumeButton");
    const restartButton = document.getElementById("restartButton");
    const mainMenuButton = document.getElementById("mainMenuButton");
    const retryButton = document.getElementById("retryButton");
    const nextLevelButton = document.getElementById("nextLevelButton");
    const mainMenuFromVictory = document.getElementById("mainMenuFromVictory");
    const startMenu = document.getElementById("startMenu");
    const pauseMenu = document.getElementById("pauseMenu");

    console.log("Start button:", startButton);

    if (startButton) {
      const clickHandler = (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        console.log("Start button clicked!");
        this.startGame();
      };
      startButton.onclick = clickHandler;
      startButton.addEventListener("click", clickHandler);
      console.log("Start button event listeners attached");
    } else {
      console.error("Start button not found!");
    }

    if (resumeButton) {
      resumeButton.addEventListener("click", () => {
        this.resumeGame();
      });
    }

    if (restartButton) {
      restartButton.addEventListener("click", () => {
        this.restart();
        this.resumeGame();
      });
    }

    if (mainMenuButton) {
      mainMenuButton.addEventListener("click", () => {
        this.showMainMenu();
      });
    }

    if (retryButton) {
      retryButton.addEventListener("click", () => {
        this.hideGameOver();
        this.restart();
        this.startGame(this.levelManager.getCurrentLevel());
      });
    }

    if (nextLevelButton) {
      nextLevelButton.addEventListener("click", () => {
        const nextLevel = this.levelManager.getNextLevel();
        if (nextLevel) {
          this.hideVictory();
          this.startGame(nextLevel.id);
        }
      });
    }

    if (mainMenuFromVictory) {
      mainMenuFromVictory.addEventListener("click", () => {
        this.hideVictory();
        this.showMainMenu();
      });
    }

    const settingsButton = document.getElementById("settingsButton");
    const backFromSettingsButton = document.getElementById("backFromSettingsButton");
    const settingsMenu = document.getElementById("settingsMenu");
    const masterVolumeSlider = document.getElementById("masterVolumeSlider");
    const sensitivitySlider = document.getElementById("sensitivitySlider");
    const shadowsToggle = document.getElementById("shadowsToggle");
    const particlesToggle = document.getElementById("particlesToggle");

    if (settingsButton) {
      settingsButton.addEventListener("click", () => {
        if (settingsMenu) {
          settingsMenu.style.display = "flex";
        }
        if (pauseMenu) {
          pauseMenu.style.display = "none";
        }
      });
    }

    if (backFromSettingsButton) {
      backFromSettingsButton.addEventListener("click", () => {
        if (settingsMenu) {
          settingsMenu.style.display = "none";
        }
        if (pauseMenu) {
          pauseMenu.style.display = "flex";
        }
      });
    }

    if (masterVolumeSlider) {
      masterVolumeSlider.addEventListener("input", (e) => {
        const value = (e.target as HTMLInputElement).value;
        const volumeValue = document.getElementById("masterVolumeValue");
        if (volumeValue) {
          volumeValue.textContent = value;
        }
        if (this.soundManager) {
          this.soundManager.setMasterVolume(parseInt(value) / 100);
        }
      });
    }

    if (sensitivitySlider) {
      sensitivitySlider.addEventListener("input", (e) => {
        const value = (e.target as HTMLInputElement).value;
        const sensitivityValue = document.getElementById("sensitivityValue");
        if (sensitivityValue) {
          sensitivityValue.textContent = value;
        }
        if (this.player) {
          (this.player as any).setMouseSensitivity(parseInt(value) / 100);
        }
      });
    }

    if (shadowsToggle) {
      shadowsToggle.addEventListener("change", (e) => {
        const enabled = (e.target as HTMLInputElement).checked;
        this.renderer.shadowMap.enabled = enabled;
      });
    }

    if (particlesToggle) {
      particlesToggle.addEventListener("change", (e) => {
        const enabled = (e.target as HTMLInputElement).checked;
        (this as any).particlesEnabled = enabled;
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.code === "Escape") {
        if (this.isStarted && !this.gameOver) {
          if (this.isPaused) {
            this.resumeGame();
          } else {
            this.pauseGame();
          }
        }
      }
    });
  }

  public startGame(levelId: number = 1): void {
    console.log("Start game called");
    const startMenu = document.getElementById("startMenu");
    if (startMenu) {
      startMenu.style.display = "none";
      console.log("Start menu hidden");
    } else {
      console.error("Start menu not found!");
    }
    this.isStarted = true;
    this.gameStartTime = Date.now() / 1000;
    this.player.reset();
    this.levelManager.startLevel(levelId);
    this.setupEnemies();
    this.gameOver = false;
    this.score = 0;
    this.enemies = [];
    this.enemySpawnTimer = 0;
    if (this.soundManager) {
      this.soundManager.playMenuSelectSound();
    }
    console.log("Game started, enemies spawned");
    setTimeout(() => {
      try {
        document.body.requestPointerLock();
        console.log("Pointer lock requested");
      } catch (error) {
        console.error("Pointer lock error:", error);
      }
    }, 100);
  }

  private pauseGame(): void {
    this.isPaused = true;
    const pauseMenu = document.getElementById("pauseMenu");
    if (pauseMenu) {
      pauseMenu.style.display = "flex";
    }
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }

  private resumeGame(): void {
    this.isPaused = false;
    const pauseMenu = document.getElementById("pauseMenu");
    if (pauseMenu) {
      pauseMenu.style.display = "none";
    }
    document.body.requestPointerLock();
  }

  private showMainMenu(): void {
    this.isPaused = false;
    this.isStarted = false;
    const startMenu = document.getElementById("startMenu");
    const pauseMenu = document.getElementById("pauseMenu");
    if (startMenu) {
      startMenu.style.display = "flex";
    }
    if (pauseMenu) {
      pauseMenu.style.display = "none";
    }
    this.restart();
  }

  private setupEventListeners(): void {
    window.addEventListener("resize", () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    document.addEventListener("click", () => {
      if (this.gameOver) {
        this.restart();
        this.resumeGame();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.code === "KeyG" && this.isStarted && !this.isPaused && !this.gameOver) {
        const grenade = this.player.getEquipment(EquipmentType.GRENADE);
        if (grenade && grenade.canUse()) {
          const throwPosition = this.player.throwGrenade();
          if (grenade.use()) {
            this.throwGrenade(throwPosition);
            if (this.soundManager) {
              this.soundManager.playGrenadeThrowSound();
            }
          }
        }
      }
      
      if (e.code === "KeyE" && this.isStarted && !this.isPaused && !this.gameOver) {
        this.tryCollectNearestPickup();
      }
    });
  }

  private updateHUD(): void {
    const levelConfig = this.levelManager.getCurrentConfig();
    const remainingTime = this.levelManager.getRemainingTime();
    const currentWave = this.levelManager.getCurrentWave();
    const currentLevel = this.levelManager.getCurrentLevel();
    const healthElement = document.getElementById("healthFill");
    const ammoElement = document.getElementById("ammo");
    const weaponNameElement = document.getElementById("weaponName");
    const scoreElement = document.getElementById("score");
    const gameOverElement = document.getElementById("gameOver");
    const grenadeElement = document.getElementById("grenade");
    const medkitElement = document.getElementById("medkit");
    const levelElement = document.getElementById("levelInfo");
    const waveElement = document.getElementById("waveInfo");
    const timeElement = document.getElementById("timeInfo");

    if (healthElement) {
      const health = this.player.getHealth();
      healthElement.style.width = `${health}%`;
      if (health < 30) {
        healthElement.style.background = "linear-gradient(90deg, #ff0000, #cc0000)";
      } else if (health < 60) {
        healthElement.style.background = "linear-gradient(90deg, #ff6600, #ff3300)";
      } else {
        healthElement.style.background = "linear-gradient(90deg, #00ff00, #00cc00)";
      }
    }

    if (ammoElement) {
      const weapon = this.player.getWeapon();
      const currentAmmo = weapon.getCurrentAmmo();
      const totalAmmo = weapon.getTotalAmmo();
      ammoElement.textContent = `${currentAmmo} / ${totalAmmo}`;
      if (currentAmmo === 0) {
        ammoElement.style.color = "#ff0000";
      } else if (currentAmmo < 10) {
        ammoElement.style.color = "#ff6600";
      } else {
        ammoElement.style.color = "#ffffff";
      }
    }

    if (weaponNameElement) {
      const weapon = this.player.getWeapon();
      weaponNameElement.textContent = weapon.getWeaponName();
    }

    const crosshair = document.getElementById("crosshair");
    if (crosshair) {
      const weaponType = this.player.getCurrentWeaponType();
      crosshair.className = `crosshair-${weaponType}`;
    }

    if (scoreElement) {
      scoreElement.textContent = `Score: ${this.score}`;
    }

    if (gameOverElement) {
      gameOverElement.style.display = this.gameOver ? "block" : "none";
    }

    const grenade = this.player.getEquipment(EquipmentType.GRENADE);
    if (grenadeElement && grenade) {
      grenadeElement.textContent = `G: Grenade (${grenade.getCount()})`;
      grenadeElement.style.opacity = grenade.getCount() > 0 ? "1" : "0.5";
    }

    const medkit = this.player.getEquipment(EquipmentType.MEDKIT);
    if (medkitElement && medkit) {
      medkitElement.textContent = `H: Medkit (${medkit.getCount()})`;
      medkitElement.style.opacity = medkit.getCount() > 0 ? "1" : "0.5";
    }

    if (levelElement && levelConfig) {
      levelElement.textContent = `Level: ${currentLevel} - ${levelConfig.name}`;
    }

    if (waveElement && levelConfig) {
      waveElement.textContent = `Wave: ${currentWave + 1} / ${levelConfig.waveCount}`;
    }

    if (timeElement && levelConfig) {
      const minutes = Math.floor(remainingTime / 60);
      const seconds = Math.floor(remainingTime % 60);
      timeElement.textContent = `Time: ${minutes}:${seconds.toString().padStart(2, "0")}`;
      if (remainingTime < 30) {
        timeElement.style.color = "#ff0000";
      } else if (remainingTime < 60) {
        timeElement.style.color = "#ff6600";
      } else {
        timeElement.style.color = "#ffffff";
      }
    }

    const weaponSlots = document.querySelectorAll(".weaponSlot");
    weaponSlots.forEach((slot, index) => {
      const weaponType = this.player.getCurrentWeaponType();
      const slotNumber = index + 1;
      if (
        (slotNumber === 1 && weaponType === WeaponType.ASSAULT_RIFLE) ||
        (slotNumber === 2 && weaponType === WeaponType.SHOTGUN) ||
        (slotNumber === 3 && weaponType === WeaponType.SNIPER) ||
        (slotNumber === 4 && weaponType === WeaponType.SMG) ||
        (slotNumber === 5 && weaponType === WeaponType.PISTOL)
      ) {
        slot.classList.add("active");
      } else {
        slot.classList.remove("active");
      }
    });
  }

  private checkCollisions(): void {
    const playerPosition = this.player.getPosition();
    const weapon = this.player.getWeapon();

    this.enemies = this.enemies.filter((enemy) => {
      if (!enemy.isAlive()) {
        enemy.remove();
        return false;
      }
      return true;
    });

    if (weapon.getIsShooting()) {
      const raycaster = new THREE.Raycaster();
      const cameraDirection = new THREE.Vector3();
      this.camera.getWorldDirection(cameraDirection);
      
      const spread = this.getWeaponSpread(weapon.getWeaponType());
      const spreadX = (Math.random() - 0.5) * spread;
      const spreadY = (Math.random() - 0.5) * spread;
      
      const right = new THREE.Vector3();
      right.crossVectors(cameraDirection, new THREE.Vector3(0, 1, 0)).normalize();
      const up = new THREE.Vector3();
      up.crossVectors(right, cameraDirection).normalize();
      
      const finalDirection = cameraDirection.clone()
        .add(right.multiplyScalar(spreadX))
        .add(up.multiplyScalar(spreadY))
        .normalize();
      
      raycaster.set(this.camera.position, finalDirection);
      
      let closestEnemy: Enemy | null = null;
      let closestDistance = weapon.getRange();
      
      for (const enemy of this.enemies) {
        if (!enemy.isAlive()) continue;
        
        const enemyMesh = enemy.getMesh();
        const intersects = raycaster.intersectObject(enemyMesh, true);
        
        if (intersects.length > 0) {
          const distance = intersects[0].distance;
          if (distance < closestDistance && distance <= weapon.getRange()) {
            closestDistance = distance;
            closestEnemy = enemy;
          }
        }
      }
      
      if (closestEnemy) {
        closestEnemy.takeDamage(weapon.getDamage());
        this.createBloodEffect(closestEnemy.getPosition());
        if (this.soundManager) {
          this.soundManager.playEnemyHitSound();
        }
        if (!closestEnemy.isAlive()) {
          this.score += 10;
          this.levelManager.onEnemyKilled();
          if (this.soundManager) {
            this.soundManager.playEnemyDeathSound();
          }
          this.spawnPickup(closestEnemy.getPosition());
        }
      }
    }

    this.enemies.forEach((enemy) => {
      if (!enemy.isAlive()) return;

      const enemyPosition = enemy.getPosition();
      const distance = playerPosition.distanceTo(enemyPosition);
      const attackRange = enemy.getAttackRange();

      if (distance <= attackRange && distance > 0.1 && enemy.canAttack()) {
        const damage = enemy.getDamage();
        this.player.takeDamage(damage);
        enemy.attack();
        
        if (this.soundManager) {
          this.soundManager.playPlayerHurtSound();
        }
        
        if (this.player.getHealth() <= 0) {
          this.gameOver = true;
          this.showGameOver();
          if (this.soundManager) {
            this.soundManager.playGameOverSound();
          }
        }
      }
    });
  }

  private updateEnemies(deltaTime: number): void {
    const playerPosition = this.player.getPosition();
    this.enemies.forEach((enemy) => {
      if (enemy.isAlive()) {
        enemy.setObstacles(this.obstacles);
        enemy.update(deltaTime, playerPosition);
      }
    });
    
    this.enemies = this.enemies.filter((enemy) => {
      if (!enemy.isAlive()) {
        enemy.remove();
        return false;
      }
      return true;
    });
  }

  private animate(): void {
    requestAnimationFrame(() => this.animate());
    this.gameLoop();
  }

  private gameLoop(): void {
    if (!this.isStarted || this.isPaused || this.gameOver) {
      this.renderer.render(this.scene, this.camera);
      return;
    }

    const deltaTime = this.clock.getDelta();
    this.animationManager.update(deltaTime);
    this.updateEnemies(deltaTime);
    this.updateGrenades(deltaTime);
    this.updatePickups(deltaTime);
    this.player.update(deltaTime);
    this.checkCollisions();
    this.updateHUD();
    this.spawnEnemies(deltaTime);
    this.checkLevelProgress();
    this.renderer.render(this.scene, this.camera);
  }

  private checkLevelProgress(): void {
    if (this.levelManager.shouldStartNextWave()) {
      this.levelManager.startNextWave();
    }

    if (this.levelManager.isLevelComplete(this.score)) {
      const nextLevel = this.levelManager.getNextLevel();
      if (nextLevel) {
        if (this.soundManager) {
          this.soundManager.playLevelCompleteSound();
        }
        this.showVictory();
      } else {
        this.showVictory(true);
        if (this.soundManager) {
          this.soundManager.playLevelCompleteSound();
        }
      }
    }

    if (this.levelManager.isTimeUp()) {
      this.gameOver = true;
      this.showGameOver();
      if (this.soundManager) {
        this.soundManager.playGameOverSound();
      }
    }
  }

  private spawnEnemies(deltaTime: number): void {
    const config = this.levelManager.getCurrentConfig();
    if (!config) return;

    this.enemySpawnTimer += deltaTime;
    if (this.enemySpawnTimer >= config.enemySpawnInterval) {
      if (this.enemies.length < config.maxEnemies) {
        this.spawnEnemy();
      }
      this.enemySpawnTimer = 0;
    }
  }

  throwGrenade(position: THREE.Vector3): void {
    const direction = new THREE.Vector3();
    this.camera.getWorldDirection(direction);
    
    const grenadeGeometry = new THREE.SphereGeometry(0.1, 8, 8);
    const grenadeMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x444444,
      metalness: 0.8,
      roughness: 0.2
    });
    const grenadeMesh = new THREE.Mesh(grenadeGeometry, grenadeMaterial);
    grenadeMesh.position.copy(position);
    grenadeMesh.castShadow = true;
    this.scene.add(grenadeMesh);

    const velocity = direction.clone().multiplyScalar(15);
    velocity.y += 5; // Upward throw

    this.grenades.push({
      position: position.clone(),
      timer: 2.0,
      mesh: grenadeMesh,
      velocity: velocity
    } as any);
  }

  private updateGrenades(deltaTime: number): void {
    for (let i = this.grenades.length - 1; i >= 0; i--) {
      const grenade = this.grenades[i];
      grenade.timer -= deltaTime;

      grenade.velocity.y -= 20 * deltaTime; 
      grenade.position.add(grenade.velocity.clone().multiplyScalar(deltaTime));


      grenade.mesh.rotation.x += deltaTime * 10;
      grenade.mesh.rotation.y += deltaTime * 10;
      grenade.mesh.position.copy(grenade.position);

      if (grenade.position.y < 0.1) {
        grenade.position.y = 0.1;
        grenade.velocity.y *= -0.5; 
        grenade.velocity.x *= 0.8; 
        grenade.velocity.z *= 0.8;
      }

      if (grenade.timer <= 0 || grenade.position.y < 0) {

        this.explodeGrenade(grenade.position);
        this.scene.remove(grenade.mesh);
        grenade.mesh.geometry.dispose();
        (grenade.mesh.material as THREE.Material).dispose();
        this.grenades.splice(i, 1);
      }
    }
  }

  private explodeGrenade(position: THREE.Vector3): void {
    const explosionRadius = 10;
    const explosionDamage = 60;

    const explosionGeometry = new THREE.SphereGeometry(explosionRadius, 16, 16);
    const explosionMaterial = new THREE.MeshBasicMaterial({
      color: 0xff6600,
      transparent: true,
      opacity: 0.8
    });
    const explosion = new THREE.Mesh(explosionGeometry, explosionMaterial);
    explosion.position.copy(position);
    this.scene.add(explosion);

    const outerExplosion = new THREE.Mesh(
      new THREE.SphereGeometry(explosionRadius * 1.5, 16, 16),
      new THREE.MeshBasicMaterial({
        color: 0xffff00,
        transparent: true,
        opacity: 0.4
      })
    );
    outerExplosion.position.copy(position);
    this.scene.add(outerExplosion);

    const shockwaveGeometry = new THREE.RingGeometry(explosionRadius * 0.5, explosionRadius * 1.2, 32);
    const shockwaveMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide
    });
    const shockwave = new THREE.Mesh(shockwaveGeometry, shockwaveMaterial);
    shockwave.rotation.x = -Math.PI / 2;
    shockwave.position.copy(position);
    shockwave.position.y = 0.1;
    this.scene.add(shockwave);

    let shockwaveScale = 1;
    const animateShockwave = () => {
      shockwaveScale += 0.1;
      shockwave.scale.set(shockwaveScale, shockwaveScale, 1);
      (shockwaveMaterial as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.8 - shockwaveScale * 0.1);
      if (shockwaveScale < 3) {
        requestAnimationFrame(animateShockwave);
      } else {
        this.scene.remove(shockwave);
        shockwaveGeometry.dispose();
        shockwaveMaterial.dispose();
      }
    };
    animateShockwave();

    const particleCount = this.particlesEnabled ? 80 : 20;
    for (let i = 0; i < particleCount; i++) {
      const particleGeometry = new THREE.SphereGeometry(0.1 + Math.random() * 0.1, 4, 4);
      const colors = [0xffff00, 0xff6600, 0xff0000, 0xffffff];
      const particleMaterial = new THREE.MeshBasicMaterial({
        color: colors[Math.floor(Math.random() * colors.length)],
        transparent: true,
        opacity: 0.9
      });
      const particle = new THREE.Mesh(particleGeometry, particleMaterial);
      const angle = (i / particleCount) * Math.PI * 2;
      const distance = Math.random() * explosionRadius * 1.5;
      const velocity = new THREE.Vector3(
        Math.cos(angle) * (3 + Math.random() * 5),
        Math.random() * 4 + 2,
        Math.sin(angle) * (3 + Math.random() * 5)
      );
      particle.position.set(
        position.x + Math.cos(angle) * 0.5,
        position.y,
        position.z + Math.sin(angle) * 0.5
      );
      particle.userData.velocity = velocity;
      particle.userData.lifetime = 1.0;
      this.scene.add(particle);

      let elapsed = 0;
      const animateParticle = () => {
        elapsed += 0.016;
        if (elapsed < 1.0) {
          const vel = particle.userData.velocity as THREE.Vector3;
          particle.position.add(vel.clone().multiplyScalar(0.016));
          vel.y -= 15 * 0.016;
          (particleMaterial as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.9 - elapsed);
          requestAnimationFrame(animateParticle);
        } else {
          this.scene.remove(particle);
          particleGeometry.dispose();
          particleMaterial.dispose();
        }
      };
      animateParticle();
    }

    setTimeout(() => {
      this.scene.remove(outerExplosion);
      outerExplosion.geometry.dispose();
      (outerExplosion.material as THREE.Material).dispose();
    }, 200);

    this.enemies.forEach((enemy) => {
      if (!enemy.isAlive()) return;
      const distance = position.distanceTo(enemy.getPosition());
      if (distance < explosionRadius) {
        const damage = explosionDamage * (1 - distance / explosionRadius);
        enemy.takeDamage(damage);
        if (!enemy.isAlive()) {
          this.score += 10;
          this.levelManager.onEnemyKilled();
          if (this.soundManager) {
            this.soundManager.playEnemyDeathSound();
          }
        }
      }
    });

    const playerDistance = position.distanceTo(this.player.getPosition());
    if (playerDistance < explosionRadius) {
      const damage = explosionDamage * 0.5 * (1 - playerDistance / explosionRadius);
      this.player.takeDamage(damage);
      if (this.soundManager) {
        this.soundManager.playPlayerHurtSound();
      }
    }

    if (this.soundManager) {
      this.soundManager.playGrenadeExplodeSound();
    }

    setTimeout(() => {
      this.scene.remove(explosion);
      explosionGeometry.dispose();
      explosionMaterial.dispose();
    }, 300);
  }

  private getWeaponSpread(weaponType: WeaponType): number {
    switch (weaponType) {
      case WeaponType.SNIPER:
        return 0.01;
      case WeaponType.ASSAULT_RIFLE:
        return 0.02;
      case WeaponType.SMG:
        return 0.03;
      case WeaponType.SHOTGUN:
        return 0.05;
      case WeaponType.PISTOL:
        return 0.025;
      default:
        return 0.02;
    }
  }

  private spawnPickup(position: THREE.Vector3): void {
    const types = ["ammo", "health", "grenade", "medkit"];
    const type = types[Math.floor(Math.random() * types.length)];
    
    let geometry: THREE.BufferGeometry;
    let material: THREE.Material;
    let color: number;
    
    switch (type) {
      case "ammo":
        geometry = new THREE.BoxGeometry(0.3, 0.3, 0.1);
        color = 0xffff00;
        break;
      case "health":
        geometry = new THREE.BoxGeometry(0.3, 0.3, 0.3);
        color = 0xff0000;
        break;
      case "grenade":
        geometry = new THREE.SphereGeometry(0.2, 8, 8);
        color = 0x444444;
        break;
      case "medkit":
        geometry = new THREE.BoxGeometry(0.3, 0.2, 0.3);
        color = 0x00ff00;
        break;
      default:
        geometry = new THREE.BoxGeometry(0.3, 0.3, 0.3);
        color = 0xffffff;
    }
    
    material = new THREE.MeshStandardMaterial({ 
      color: color,
      metalness: 0.7,
      roughness: 0.3,
      emissive: color,
      emissiveIntensity: 0.3
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position);
    mesh.position.y = 0.5;
    mesh.castShadow = true;
    this.scene.add(mesh);
    
    this.pickups.push({
      position: position.clone(),
      type: type,
      mesh: mesh,
      rotation: 0
    });
  }

  private updatePickups(deltaTime: number): void {
    const playerPosition = this.player.getPosition();
    let nearestPickup: { pickup: { position: THREE.Vector3; type: string; mesh: THREE.Mesh; rotation: number }; distance: number } | null = null;
    let minDistance = 5;
    
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pickup = this.pickups[i];
      
      pickup.rotation += deltaTime * 2;
      pickup.mesh.rotation.y = pickup.rotation;
      pickup.mesh.position.y = 0.5 + Math.sin(pickup.rotation * 2) * 0.1;
      
      const distance = playerPosition.distanceTo(pickup.position);
      
      if (distance < minDistance) {
        minDistance = distance;
        nearestPickup = { pickup: pickup, distance: distance };
      }
      
      if (distance < 2.5) {
        this.collectPickup(pickup);
        this.scene.remove(pickup.mesh);
        pickup.mesh.geometry.dispose();
        (pickup.mesh.material as THREE.Material).dispose();
        this.pickups.splice(i, 1);
      } else if (distance < 5) {
        const material = pickup.mesh.material as THREE.MeshStandardMaterial;
        const glowIntensity = 0.3 + (1 - distance / 5) * 0.4;
        material.emissiveIntensity = glowIntensity;
        pickup.mesh.scale.setScalar(1 + (1 - distance / 5) * 0.2);
      }
    }
    
    const pickupHint = document.getElementById("pickupHint");
    if (pickupHint && nearestPickup && nearestPickup.distance < 5) {
      const pickupName = this.getPickupName(nearestPickup.pickup.type);
      pickupHint.textContent = `Press E to pick up ${pickupName} (${nearestPickup.distance.toFixed(1)}m)`;
      pickupHint.style.display = "block";
      pickupHint.style.opacity = (1 - nearestPickup.distance / 5).toString();
    } else if (pickupHint) {
      pickupHint.style.display = "none";
    }
  }
  
  private getPickupName(type: string): string {
    switch (type) {
      case "ammo": return "Ammo";
      case "health": return "Health";
      case "grenade": return "Grenade";
      case "medkit": return "Medkit";
      default: return "Item";
    }
  }

  private tryCollectNearestPickup(): void {
    const playerPosition = this.player.getPosition();
    let nearestPickup: { position: THREE.Vector3; type: string; mesh: THREE.Mesh; rotation: number } | null = null;
    let minDistance = 5; 
    
    for (const pickup of this.pickups) {
      const distance = playerPosition.distanceTo(pickup.position);
      if (distance < minDistance) {
        minDistance = distance;
        nearestPickup = pickup;
      }
    }
    
    if (nearestPickup) {
      this.collectPickup(nearestPickup);
      this.scene.remove(nearestPickup.mesh);
      nearestPickup.mesh.geometry.dispose();
      (nearestPickup.mesh.material as THREE.Material).dispose();
      const index = this.pickups.indexOf(nearestPickup);
      if (index > -1) {
        this.pickups.splice(index, 1);
      }
    }
  }

  private collectPickup(pickup: { type: string }): void {
    switch (pickup.type) {
      case "ammo":
        const weapon = this.player.getWeapon();
        weapon.addAmmo(30);
        break;
      case "health":
        this.player.addHealth(25);
        break;
      case "grenade":
        const grenade = this.player.getEquipment(EquipmentType.GRENADE);
        if (grenade) {
          grenade.addCount(1);
        }
        break;
      case "medkit":
        const medkit = this.player.getEquipment(EquipmentType.MEDKIT);
        if (medkit) {
          medkit.addCount(1);
        }
        break;
    }
    if (this.soundManager) {
      this.soundManager.playMenuSelectSound();
    }
  }

  private restart(): void {
    this.gameOver = false;
    this.score = 0;
    this.enemySpawnTimer = 0;
    this.enemySpawnInterval = 3;

    this.enemies.forEach((enemy) => enemy.remove());
    this.enemies = [];

    this.grenades.forEach((grenade) => {
      this.scene.remove(grenade.mesh);
      grenade.mesh.geometry.dispose();
      (grenade.mesh.material as THREE.Material).dispose();
    });
    this.grenades = [];

    this.pickups.forEach((pickup) => {
      this.scene.remove(pickup.mesh);
      pickup.mesh.geometry.dispose();
      (pickup.mesh.material as THREE.Material).dispose();
    });
    this.pickups = [];

    this.player.reset();
    this.setupEnemies();
    this.hideGameOver();
    this.hideVictory();
  }

  private showGameOver(): void {
    const gameOverElement = document.getElementById("gameOver");
    const finalScoreElement = document.getElementById("finalScore");
    if (gameOverElement) {
      gameOverElement.style.display = "block";
    }
    if (finalScoreElement) {
      finalScoreElement.textContent = `Final Score: ${this.score}`;
    }
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }

  private hideGameOver(): void {
    const gameOverElement = document.getElementById("gameOver");
    if (gameOverElement) {
      gameOverElement.style.display = "none";
    }
  }

  private showVictory(allLevelsComplete: boolean = false): void {
    const victoryElement = document.getElementById("victory");
    const victoryScoreElement = document.getElementById("victoryScore");
    const nextLevelButton = document.getElementById("nextLevelButton");
    
    if (victoryElement) {
      victoryElement.style.display = "block";
    }
    if (victoryScoreElement) {
      victoryScoreElement.textContent = `Final Score: ${this.score}`;
    }
    if (nextLevelButton) {
      nextLevelButton.style.display = allLevelsComplete ? "none" : "inline-block";
    }
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }

  private hideVictory(): void {
    const victoryElement = document.getElementById("victory");
    if (victoryElement) {
      victoryElement.style.display = "none";
    }
  }

  private createBloodEffect(position: THREE.Vector3): void {
    if (!this.particlesEnabled) return;
    const particleCount = 15;
    const particles: THREE.Mesh[] = [];
    
    const poolKey = "blood";
    if (!this.particlePools.has(poolKey)) {
      this.particlePools.set(poolKey, []);
    }

    for (let i = 0; i < particleCount; i++) {
      const particleGeometry = new THREE.SphereGeometry(0.05, 4, 4);
      const particleMaterial = new THREE.MeshBasicMaterial({
        color: 0x8b0000,
        transparent: true,
        opacity: 0.9
      });
      const particle = new THREE.Mesh(particleGeometry, particleMaterial);
      
      const angle = (i / particleCount) * Math.PI * 2;
      const speed = 2 + Math.random() * 3;
      const velocity = new THREE.Vector3(
        Math.cos(angle) * speed,
        Math.random() * 2 + 1,
        Math.sin(angle) * speed
      );
      
      particle.position.copy(position);
      particle.position.y += 1;
      particle.userData.velocity = velocity;
      particle.userData.lifetime = 0.5;
      particle.userData.maxLifetime = 0.5;
      
      this.scene.add(particle);
      particles.push(particle);
    }

    const animateParticles = () => {
      let allDead = true;
      particles.forEach((particle) => {
        if (particle.userData.lifetime > 0) {
          allDead = false;
          particle.userData.lifetime -= 0.016;
          const velocity = particle.userData.velocity as THREE.Vector3;
          particle.position.add(velocity.clone().multiplyScalar(0.016));
          velocity.y -= 20 * 0.016; // Gravity
          (particle.material as THREE.MeshBasicMaterial).opacity = 
            particle.userData.lifetime / particle.userData.maxLifetime;
        }
      });

      if (!allDead) {
        requestAnimationFrame(animateParticles);
      } else {
        particles.forEach((particle) => {
          this.scene.remove(particle);
          particle.geometry.dispose();
          (particle.material as THREE.Material).dispose();
        });
      }
    };
    
    animateParticles();
  }
}
