import { Match3BoardState, Match3Level, Match3Tile, Match3TileType } from '../types';

const TILE_TYPES: Match3TileType[] = ['red', 'green', 'blue', 'yellow', 'purple', 'orange'];
let tileIdCounter = 0;

const getRandomTileType = (): Match3TileType => {
  return TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)];
};

export const createBoard = (level: Match3Level): Match3BoardState => {
  const { rows, cols } = level;
  const board: Match3BoardState = Array(rows).fill(null).map(() => Array(cols).fill(null));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let tileType = getRandomTileType();
      // Ensure no matches on creation
      while (
        (c >= 2 && board[r][c - 1]?.type === tileType && board[r][c - 2]?.type === tileType) ||
        (r >= 2 && board[r - 1][c]?.type === tileType && board[r - 2][c]?.type === tileType)
      ) {
        tileType = getRandomTileType();
      }
      board[r][c] = { id: tileIdCounter++, type: tileType };
    }
  }
  return board;
};

export const findMatches = (board: Match3BoardState): { r: number; c: number }[] => {
  const matches = new Set<string>();
  const rows = board.length;
  const cols = board[0].length;

  // Horizontal matches
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols - 2; c++) {
      if (board[r][c] && board[r][c + 1] && board[r][c + 2]) {
        if (board[r][c]!.type === board[r][c + 1]!.type && board[r][c + 1]!.type === board[r][c + 2]!.type) {
          matches.add(`${r},${c}`);
          matches.add(`${r},${c + 1}`);
          matches.add(`${r},${c + 2}`);
        }
      }
    }
  }

  // Vertical matches
  for (let r = 0; r < rows - 2; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c] && board[r + 1][c] && board[r + 2][c]) {
        if (board[r][c]!.type === board[r + 1][c]!.type && board[r + 1][c]!.type === board[r + 2][c]!.type) {
          matches.add(`${r},${c}`);
          matches.add(`${r + 1},${c}`);
          matches.add(`${r + 2},${c}`);
        }
      }
    }
  }

  return Array.from(matches).map(s => ({ r: parseInt(s.split(',')[0]), c: parseInt(s.split(',')[1]) }));
};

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

    // Remove matched tiles
    matches.forEach(pos => {
        newBoard[pos.r][pos.c] = null;
    });

    // Gravity: drop tiles down
    const { board: boardAfterGravity, movedTiles } = applyGravity(newBoard);

    // Refill empty spaces
    const { board: finalBoard, newTiles } = fillEmptyTiles(boardAfterGravity);

    return { finalBoard, matches, movedTiles, newTiles };
};

const applyGravity = (board: Match3BoardState) => {
    const rows = board.length;
    const cols = board[0].length;
    const newBoard = JSON.parse(JSON.stringify(board));
    const movedTiles: { from: {r: number, c: number}, to: {r: number, c: number}, tile: Match3Tile }[] = [];

    for (let c = 0; c < cols; c++) {
        let emptyRow = rows - 1;
        for (let r = rows - 1; r >= 0; r--) {
            if (newBoard[r][c]) {
                if (emptyRow !== r) {
                    movedTiles.push({ from: {r, c}, to: {r: emptyRow, c}, tile: newBoard[r][c]! });
                    newBoard[emptyRow][c] = newBoard[r][c];
                    newBoard[r][c] = null;
                }
                emptyRow--;
            }
        }
    }
    return { board: newBoard, movedTiles };
};

const fillEmptyTiles = (board: Match3BoardState) => {
    const rows = board.length;
    const newBoard = JSON.parse(JSON.stringify(board));
    const newTiles: { pos: {r: number, c: number}, tile: Match3Tile }[] = [];

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < newBoard[r].length; c++) {
            if (newBoard[r][c] === null) {
                const tile = { id: tileIdCounter++, type: getRandomTileType() };
                newBoard[r][c] = tile;
                newTiles.push({ pos: {r, c}, tile });
            }
        }
    }
    return { board: newBoard, newTiles };
};
