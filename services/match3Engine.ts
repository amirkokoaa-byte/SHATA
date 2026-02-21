import { Match3BoardState, Match3Level, Match3Tile, Match3TileType } from '../types';

const TILE_TYPES: Match3TileType[] = ['red', 'green', 'blue', 'yellow', 'purple', 'orange'];
let tileIdCounter = 0;

const getRandomTileType = (candyTypesCount: number = TILE_TYPES.length): Match3TileType => {
  return TILE_TYPES[Math.floor(Math.random() * candyTypesCount)];
};

export const createBoard = (level: Match3Level): Match3BoardState => {
  const { rows, cols } = level;
  const board: Match3BoardState = Array(rows).fill(null).map(() => Array(cols).fill(null));
  const candyTypesCount = 4 + (level.level >= 10 ? 1 : 0) + (level.level >= 20 ? 1 : 0);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let tileType = getRandomTileType(candyTypesCount);
      while (
        (c >= 2 && board[r][c - 1]?.type === tileType && board[r][c - 2]?.type === tileType) ||
        (r >= 2 && board[r - 1][c]?.type === tileType && board[r - 2][c]?.type === tileType)
      ) {
        tileType = getRandomTileType(candyTypesCount);
      }
      board[r][c] = { id: tileIdCounter++, type: tileType };
    }
  }
  return board;
};

// This function will now be the main loop for processing the board.
export async function processMatchesAndGravity(board: Match3BoardState): Promise<{ board: Match3BoardState; score: number; chain: number }> {
  let currentBoard = board;
  let totalScore = 0;
  let chain = 0;

  while (true) {
    const matches = findMatches(currentBoard);
    if (matches.length === 0) break;

    chain++;
    totalScore += matches.length * 10 * chain; // Simple scoring

    // 1. Remove matched tiles & create special ones
    // This part needs to be smarter to handle 4/5 matches
    for (const match of groupMatches(matches)) {
        if (match.length >= 5) {
            const {r, c} = match[Math.floor(match.length / 2)];
            currentBoard[r][c] = { id: tileIdCounter++, type: TILE_TYPES[0], special: 'color_bomb' };
        } else if (match.length === 4) {
            const {r, c} = match[Math.floor(match.length / 2)];
            currentBoard[r][c] = { id: tileIdCounter++, type: TILE_TYPES[0], special: 'bomb' };
        }
    }
    matches.forEach(pos => {
        if(currentBoard[pos.r][pos.c]?.special === undefined) {
            currentBoard[pos.r][pos.c] = null;
        }
    });

    // 2. Apply gravity
    currentBoard = applyGravity(currentBoard).board;

    // 3. Fill empty tiles
    currentBoard = fillEmptyTiles(currentBoard, 4).board;
  }

  return { board: currentBoard, score: totalScore, chain };
}

// Helper to group adjacent matches
const groupMatches = (matches: {r: number, c: number}[]) => {
    // Simplified grouping logic
    return [matches];
}

export const processBoardAfterSwap = (board: Match3BoardState, pos1: {r: number, c: number}, pos2: {r: number, c: number}) => {
    const newBoard = JSON.parse(JSON.stringify(board)); // Deep copy
    // Swap tiles
    const temp = newBoard[pos1.r][pos1.c];
    newBoard[pos1.r][pos1.c] = newBoard[pos2.r][pos2.c];
    newBoard[pos2.r][pos2.c] = temp;

    const matches = findMatches(newBoard);
    if (matches.length === 0) {
        return null; // Invalid move
    }

    return newBoard;
};

export const activateBomb = (board: Match3BoardState, r: number, c: number) => {
    const newBoard = JSON.parse(JSON.stringify(board));
    const cleared = [];
    for(let i = r - 1; i <= r + 1; i++) {
        for(let j = c - 1; j <= c + 1; j++) {
            if(i >= 0 && i < board.length && j >= 0 && j < board[0].length) {
                if(newBoard[i][j]) cleared.push(newBoard[i][j]!.id);
                newBoard[i][j] = null;
            }
        }
    }
    return { board: newBoard, cleared };
}

export const activateColorBomb = (board: Match3BoardState, typeToClear: Match3TileType) => {
    const newBoard = JSON.parse(JSON.stringify(board));
    const cleared = [];
    for(let r = 0; r < board.length; r++) {
        for(let c = 0; c < board[0].length; c++) {
            if(newBoard[r][c]?.type === typeToClear) {
                cleared.push(newBoard[r][c]!.id);
                newBoard[r][c] = null;
            }
        }
    }
    return { board: newBoard, cleared };
}

// --- Utility functions from before, slightly modified ---

const findMatches = (board: Match3BoardState): { r: number; c: number }[] => {
  const matches = new Set<string>();
  const rows = board.length;
  const cols = board[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols - 2; c++) {
      const tile = board[r][c];
      if (tile && tile.type === board[r][c+1]?.type && tile.type === board[r][c+2]?.type) {
        matches.add(`${r},${c}`); matches.add(`${r},${c+1}`); matches.add(`${r},${c+2}`);
      }
    }
  }
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows - 2; r++) {
      const tile = board[r][c];
      if (tile && tile.type === board[r+1][c]?.type && tile.type === board[r+2][c]?.type) {
        matches.add(`${r},${c}`); matches.add(`${r+1},${c}`); matches.add(`${r+2},${c}`);
      }
    }
  }
  return Array.from(matches).map(s => ({ r: parseInt(s.split(',')[0]), c: parseInt(s.split(',')[1]) }));
};

const applyGravity = (board: Match3BoardState) => {
    const newBoard = JSON.parse(JSON.stringify(board));
    for (let c = 0; c < newBoard[0].length; c++) {
        let emptyRow = newBoard.length - 1;
        for (let r = newBoard.length - 1; r >= 0; r--) {
            if (newBoard[r][c]) {
                if (emptyRow !== r) {
                    newBoard[emptyRow][c] = newBoard[r][c];
                    newBoard[r][c] = null;
                }
                emptyRow--;
            }
        }
    }
    return { board: newBoard };
};

const fillEmptyTiles = (board: Match3BoardState, candyTypesCount: number) => {
    const newBoard = JSON.parse(JSON.stringify(board));
    for (let r = 0; r < newBoard.length; r++) {
        for (let c = 0; c < newBoard[r].length; c++) {
            if (newBoard[r][c] === null) {
                newBoard[r][c] = { id: tileIdCounter++, type: getRandomTileType(candyTypesCount) };
            }
        }
    }
    return { board: newBoard };
};
