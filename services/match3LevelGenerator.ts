import { Match3Level, Match3GoalType, Match3TileType } from '../types';

const TILE_TYPES: Match3TileType[] = ['red', 'green', 'blue', 'yellow', 'purple', 'orange'];

export const generateLevel = (levelNumber: number): Match3Level => {
  // 1. Dynamic Scaling Logic

  // Moves: Start at 30, decrease by 1 every 4 levels, min 15.
  const moves = Math.max(15, 30 - Math.floor(levelNumber / 4));

  // Score Goal: Exponentially increasing score target.
  const targetScore = Math.floor((levelNumber * 500) + Math.pow(levelNumber, 2) * 75);

  // Candy Types: Start with 4, add one at level 10, another at level 20.
  const candyTypesCount = 4 + (levelNumber >= 10 ? 1 : 0) + (levelNumber >= 20 ? 1 : 0);

  // 2. Grid Structure Logic

  // Grid Size: Start at 5x5, increases by 1 every 8 levels, max 9x9.
  const gridSize = Math.min(9, 5 + Math.floor(levelNumber / 8));
  const rows = gridSize;
  const cols = gridSize;

  // 3. Obstacles Logic

  // Obstacles: Start appearing at level 5, increase by 1 every 5 levels.
  const obstaclesCount = levelNumber >= 5 ? Math.floor((levelNumber - 5) / 5) + 1 : 0;
  const obstacles: { position: [number, number]; type: 'block' }[] = [];
  const obstaclePositions = new Set<string>();

  for (let i = 0; i < obstaclesCount; i++) {
    let r: number, c: number, posKey: string;
    do {
      r = Math.floor(Math.random() * rows);
      c = Math.floor(Math.random() * cols);
      posKey = `${r},${c}`;
    } while (obstaclePositions.has(posKey)); // Ensure unique positions
    obstaclePositions.add(posKey);
    obstacles.push({ position: [r, c], type: 'block' });
  }

  // For now, we will use a simple score goal. This can be expanded.
  const goals = [{ type: Match3GoalType.SCORE, target: targetScore }];

  return {
    level: levelNumber,
    rows,
    cols,
    moves,
    goals,
    obstacles,
  };
};
