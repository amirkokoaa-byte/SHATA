// --- General ---
export enum GameType {
  NONE = 'NONE',
  CHESS = 'CHESS',
  DOMINOES = 'DOMINOES',
  MATCH3 = 'MATCH3'
}

export interface Player {
  id: string;
  name: string;
}

// --- Chess ---
export type ChessPieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type ChessColor = 'w' | 'b';

export interface ChessPiece {
  type: ChessPieceType;
  color: ChessColor;
}

export type ChessBoardState = (ChessPiece | null)[][];

export interface ChessMove {
  from: { r: number; c: number };
  to: { r: number; c: number };
  promotion?: ChessPieceType;
}

export interface ChessGameState {
  board: ChessBoardState;
  turn: ChessColor;
  castling: {
    w: { k: boolean; q: boolean };
    b: { k: boolean; q: boolean };
  };
  enPassantTarget: { r: number; c: number } | null;
  halfMoveClock: number;
  fullMoveNumber: number;
  history: ChessMove[];
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  winner: ChessColor | null;
}

// --- Dominoes ---
export type DominoTile = [number, number];

export interface DominoPlayer {
  id: number;
  name: string;
  hand: DominoTile[];
  isAI: boolean;
  score: number;
}

export interface DominoGameState {
  board: { tile: DominoTile; connection: 'left' | 'right' | 'start' }[];
  players: DominoPlayer[];
  boneyard: DominoTile[];
  currentPlayerIndex: number;
  winner: number | null;
  blocked: boolean;
  leftEndValue: number | null;
  rightEndValue: number | null;
  log: string[];
}

// --- Match-3 ---
export type Match3TileType = 'red' | 'green' | 'blue' | 'yellow' | 'purple' | 'orange';

export type Match3AssetTheme = 'candy' | 'fruit' | 'jewel';

export interface Match3Tile {
  id: number;
  type: Match3TileType;
  special?: 'bomb' | 'color_bomb';
}

export type Match3BoardState = (Match3Tile | null)[][];

export enum Match3GoalType {
  SCORE = 'SCORE',
  CLEAR_JELLY = 'CLEAR_JELLY',
  COLLECT_ITEMS = 'COLLECT_ITEMS',
}

export interface Match3LevelGoal {
  type: Match3GoalType;
  target: number;
  itemType?: Match3TileType; // For COLLECT_ITEMS
}

export interface Match3Level {
  level: number;
  rows: number;
  cols: number;
  moves: number;
  goals: Match3LevelGoal[];
  obstacles?: { position: [number, number]; type: 'block' }[];
}

export interface Match3GameState {
  level: Match3Level;
  board: Match3BoardState;
  movesLeft: number;
  score: number;
  goalsProgress: { [key: string]: number };
  isWon: boolean;
  isLost: boolean;
}
