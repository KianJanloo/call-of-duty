# Call of Duty - 3D Battlefield Game

A modern 3D first-person shooter game built with TypeScript and Three.js. Experience intense combat with multiple weapons, enemy AI, level progression, and immersive gameplay mechanics.

![Game Preview](https://img.shields.io/badge/Status-Active-success) ![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue) ![Three.js](https://img.shields.io/badge/Three.js-0.160-green) ![License](https://img.shields.io/badge/License-MIT-yellow)

## Features

### Core Gameplay
- **First-Person Shooter Mechanics**: Smooth FPS controls with mouse look and keyboard movement
- **Multiple Weapon Types**: 5 unique weapons with distinct characteristics
  - Assault Rifle (balanced damage and fire rate)
  - Shotgun (high damage, close range)
  - Sniper Rifle (high damage, long range with scope)
  - SMG (high fire rate, medium range)
  - Pistol (reliable sidearm)
- **Weapon System**: Realistic weapon mechanics including:
  - Ammo management and reloading
  - Weapon spread and recoil
  - Scope zoom for sniper rifles
  - Weapon switching (1-5 keys)

### Combat and Enemies
- **Intelligent Enemy AI**: Enemies that pursue and attack the player
- **Dynamic Enemy Spawning**: Wave-based enemy spawning system
- **Enemy Variety**: Different enemy types with varying health, speed, and damage
- **Combat Feedback**: Visual and audio feedback for hits and kills

### Equipment and Items
- **Grenades**: Throwable explosives with area damage
- **Medkits**: Health restoration items
- **Pickup System**: Collect ammo, health, grenades, and medkits from defeated enemies
- **Auto & Manual Collection**: Items auto-collect when close or manually with E key

### Level System
- **Progressive Levels**: Multiple levels with increasing difficulty
- **Wave-Based Combat**: Each level consists of multiple waves
- **Time Limits**: Complete objectives within the time limit
- **Level Progression**: Unlock new levels as you progress

### Visual and Audio
- **3D Graphics**: Immersive 3D environment with Three.js
- **Dynamic Lighting**: Realistic shadows and lighting system
- **Particle Effects**: Explosion effects and visual feedback
- **Sound System**: Audio feedback for actions, combat, and events
- **HUD**: Comprehensive heads-up display showing:
  - Health bar
  - Ammo counter
  - Weapon name
  - Score
  - Level and wave information
  - Time remaining
  - Equipment status

### Procedural Terrain
- **Procedural Terrain**: Varied terrain with height variation
- **Obstacles**: Trees, rocks, and boxes for tactical gameplay
- **Fog System**: Atmospheric fog for depth perception
- **Sky System**: Dynamic sky rendering

## Technologies Used

- **TypeScript**: Type-safe JavaScript for better code quality
- **Three.js**: 3D graphics library for rendering
- **Vite**: Fast build tool and development server
- **HTML5 Canvas**: WebGL rendering surface

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd call-of-duty
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   - Navigate to `http://localhost:8080`
   - Click "Start Game" to begin

## How to Play

1. **Start the Game**: Click the "Start Game" button on the main menu
2. **Survive Waves**: Defeat all enemies in each wave
3. **Collect Items**: Pick up ammo, health, and equipment from defeated enemies
4. **Progress**: Complete levels to unlock new challenges
5. **Score Points**: Eliminate enemies to increase your score

## Controls

### Movement
- **W, A, S, D**: Move forward, left, backward, right
- **Space**: Jump
- **Mouse**: Look around / Aim
- **Shift**: Sprint (if implemented)

### Combat
- **Left Click**: Shoot
- **R**: Reload weapon
- **1-5**: Switch weapons
  - `1`: Assault Rifle
  - `2`: Shotgun
  - `3`: Sniper Rifle
  - `4`: SMG
  - `5`: Pistol

### Equipment
- **G**: Throw grenade
- **H**: Use medkit
- **E**: Manual pickup collection

### Game Controls
- **ESC**: Pause/Resume game
- **Mouse Lock**: Automatically enabled for FPS controls

## Project Structure

```
call-of-duty/
├── src/
│   ├── animations/          # Animation management
│   │   ├── AnimationManager.ts
│   │   └── WeaponAnimations.ts
│   ├── audio/                # Sound system
│   │   └── SoundManager.ts
│   ├── config/               # Game configuration
│   │   ├── GameConfig.ts
│   │   └── LevelConfig.ts
│   ├── core/                 # Core game logic
│   │   ├── Game.ts
│   │   └── main.ts
│   ├── entities/             # Game entities
│   │   ├── Enemy.ts
│   │   └── Player.ts
│   ├── equipment/            # Equipment system
│   │   └── Equipment.ts
│   ├── levels/               # Level management
│   │   └── LevelManager.ts
│   ├── utils/                # Utility types
│   │   └── types.ts
│   └── weapons/              # Weapon system
│       ├── Weapon.ts
│       └── WeaponTypes.ts
├── dist/                     # Build output
├── index.html               # Main HTML file
├── styles.css               # Game styles
├── package.json             # Dependencies
├── tsconfig.json            # TypeScript config
└── vite.config.ts           # Vite configuration
```

## Development

### Available Scripts

- `npm run dev`: Start development server with hot reload
- `npm run build`: Build the project for production
- `npm start`: Preview the production build

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory, ready for deployment.

## Customization

### Adjusting Game Settings

Edit `src/config/GameConfig.ts` to modify:
- Player movement speed
- Mouse sensitivity
- Gravity and jump force
- Field of view

### Modifying Weapons

Edit `src/weapons/WeaponTypes.ts` to customize:
- Weapon damage, fire rate, and range
- Ammo capacity
- Reload times
- Recoil patterns

### Level Configuration

Modify `src/config/LevelConfig.ts` to adjust:
- Level difficulty
- Enemy spawn rates
- Wave configurations
- Time limits

## Troubleshooting

### Common Issues

**Game doesn't start**
- Ensure all dependencies are installed: `npm install`
- Check browser console for errors
- Verify Node.js version is 16+

**Performance issues**
- Lower the number of obstacles/enemies in the code
- Reduce shadow map resolution in `Game.ts`
- Disable antialiasing if needed

**Controls not working**
- Click on the game canvas to enable pointer lock
- Check browser permissions for pointer lock
- Ensure the game is not paused (ESC key)

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Author

**Kian Jnaloo**

## Acknowledgments

- Three.js community for excellent 3D graphics library
- TypeScript team for powerful type system
- Vite team for fast build tooling

## Future Enhancements

- [ ] Multiplayer support
- [ ] More weapon types
- [ ] Additional levels and environments
- [ ] Character customization
- [ ] Achievement system
- [ ] Leaderboard
- [ ] Mobile controls support

**Enjoy the game!**
