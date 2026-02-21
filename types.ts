// --- General ---
export enum GameType {
  NONE = 'NONE',
  CHESS = 'CHESS',
  DOMINOES = 'DOMINOES'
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
