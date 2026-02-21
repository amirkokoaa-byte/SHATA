import { ChessBoardState, ChessColor, ChessGameState, ChessMove, ChessPiece, ChessPieceType } from '../types';
import { INITIAL_FEN, PIECE_VALUES } from '../constants';

// --- Helper: Parse FEN ---
export const parseFEN = (fen: string): ChessGameState => {
  const parts = fen.split(' ');
  const rows = parts[0].split('/');
  const board: ChessBoardState = [];

  for (const row of rows) {
    const boardRow: (ChessPiece | null)[] = [];
    for (const char of row) {
      if (/\d/.test(char)) {
        for (let i = 0; i < parseInt(char); i++) boardRow.push(null);
      } else {
        const color = char === char.toUpperCase() ? 'w' : 'b';
        const type = char.toLowerCase() as ChessPieceType;
        boardRow.push({ color, type });
      }
    }
    board.push(boardRow);
  }

  const turn = parts[1] as ChessColor;
  const castlingRights = parts[2];
  const enPassant = parts[3] === '-' ? null : {
    r: 8 - parseInt(parts[3][1]),
    c: parts[3].charCodeAt(0) - 'a'.charCodeAt(0)
  };

  return {
    board,
    turn,
    castling: {
      w: { k: castlingRights.includes('K'), q: castlingRights.includes('Q') },
      b: { k: castlingRights.includes('k'), q: castlingRights.includes('q') }
    },
    enPassantTarget: enPassant,
    halfMoveClock: parseInt(parts[4]) || 0,
    fullMoveNumber: parseInt(parts[5]) || 1,
    history: [],
    isCheck: false,
    isCheckmate: false,
    isDraw: false,
    winner: null
  };
};

// --- Helper: Copy State ---
const cloneState = (state: ChessGameState): ChessGameState => {
  return {
    ...state,
    board: state.board.map(row => [...row]),
    castling: { w: { ...state.castling.w }, b: { ...state.castling.b } },
    history: [...state.history]
  };
};

// --- Logic: Move Generation ---
const isOnBoard = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;

export const getPseudoLegalMoves = (state: ChessGameState, color: ChessColor): ChessMove[] => {
  const moves: ChessMove[] = [];
  const { board } = state;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color !== color) continue;

      const from = { r, c };

      if (piece.type === 'p') {
        const dir = color === 'w' ? -1 : 1;
        const startRow = color === 'w' ? 6 : 1;
        const promotionRow = color === 'w' ? 0 : 7;

        // Push
        if (isOnBoard(r + dir, c) && !board[r + dir][c]) {
          const toRow = r + dir;
          if (toRow === promotionRow) {
             ['q', 'r', 'b', 'n'].forEach(type => {
                 moves.push({ from, to: { r: toRow, c }, promotion: type as ChessPieceType });
             });
          } else {
             moves.push({ from, to: { r: toRow, c } });
             // Double Push
             if (r === startRow && !board[r + dir * 2][c]) {
                moves.push({ from, to: { r: r + dir * 2, c } });
             }
          }
        }
        // Capture
        [[dir, -1], [dir, 1]].forEach(([dr, dc]) => {
          const nr = r + dr, nc = c + dc;
          if (isOnBoard(nr, nc)) {
            const target = board[nr][nc];
            const isEnPassant = state.enPassantTarget && state.enPassantTarget.r === nr && state.enPassantTarget.c === nc;
            
            if ((target && target.color !== color) || isEnPassant) {
              if (nr === promotionRow) {
                 ['q', 'r', 'b', 'n'].forEach(type => {
                     moves.push({ from, to: { r: nr, c: nc }, promotion: type as ChessPieceType });
                 });
              } else {
                 moves.push({ from, to: { r: nr, c: nc } });
              }
            }
          }
        });
      } else if (piece.type === 'n') {
        const offsets = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
        offsets.forEach(([dr, dc]) => {
          const nr = r + dr, nc = c + dc;
          if (isOnBoard(nr, nc) && (!board[nr][nc] || board[nr][nc]!.color !== color)) {
            moves.push({ from, to: { r: nr, c: nc } });
          }
        });
      } else if (piece.type === 'k') {
        const offsets = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
        offsets.forEach(([dr, dc]) => {
          const nr = r + dr, nc = c + dc;
          if (isOnBoard(nr, nc) && (!board[nr][nc] || board[nr][nc]!.color !== color)) {
            moves.push({ from, to: { r: nr, c: nc } });
          }
        });
        // Castling (Preliminary check - validation happens later)
        if (color === 'w') {
            if (state.castling.w.k && !board[7][5] && !board[7][6]) moves.push({from, to: {r: 7, c: 6}});
            if (state.castling.w.q && !board[7][1] && !board[7][2] && !board[7][3]) moves.push({from, to: {r: 7, c: 2}});
        } else {
            if (state.castling.b.k && !board[0][5] && !board[0][6]) moves.push({from, to: {r: 0, c: 6}});
            if (state.castling.b.q && !board[0][1] && !board[0][2] && !board[0][3]) moves.push({from, to: {r: 0, c: 2}});
        }

      } else {
        // Sliding pieces (b, r, q)
        const directions = [];
        if (piece.type === 'b' || piece.type === 'q') directions.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
        if (piece.type === 'r' || piece.type === 'q') directions.push([-1, 0], [1, 0], [0, -1], [0, 1]);

        for (const [dr, dc] of directions) {
          let nr = r + dr, nc = c + dc;
          while (isOnBoard(nr, nc)) {
            if (!board[nr][nc]) {
              moves.push({ from, to: { r: nr, c: nc } });
            } else {
              if (board[nr][nc]!.color !== color) {
                moves.push({ from, to: { r: nr, c: nc } });
              }
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
      }
    }
  }
  return moves;
};

// --- Logic: Move Execution ---
export const applyMove = (state: ChessGameState, move: ChessMove): ChessGameState => {
  const nextState = cloneState(state);
  const piece = nextState.board[move.from.r][move.from.c]!;
  
  // Basic Move
  nextState.board[move.to.r][move.to.c] = piece;
  nextState.board[move.from.r][move.from.c] = null;

  // En Passant Capture
  if (piece.type === 'p' && move.to.c !== move.from.c && !state.board[move.to.r][move.to.c]) {
    nextState.board[move.from.r][move.to.c] = null; 
  }

  // Castling
  if (piece.type === 'k' && Math.abs(move.to.c - move.from.c) === 2) {
    if (move.to.c === 6) { // Kingside
        const rook = nextState.board[move.from.r][7];
        nextState.board[move.from.r][5] = rook;
        nextState.board[move.from.r][7] = null;
    } else { // Queenside
        const rook = nextState.board[move.from.r][0];
        nextState.board[move.from.r][3] = rook;
        nextState.board[move.from.r][0] = null;
    }
  }

  // Promotion
  if (piece.type === 'p' && (move.to.r === 0 || move.to.r === 7)) {
    // If promotion type is specified in move, use it. Otherwise default to Queen (should be specified by UI/AI)
    const promoteTo = move.promotion || 'q';
    nextState.board[move.to.r][move.to.c] = { type: promoteTo, color: piece.color };
  }

  // Update Castling Rights
  if (piece.type === 'k') {
    nextState.castling[piece.color].k = false;
    nextState.castling[piece.color].q = false;
  }
  if (piece.type === 'r') {
    if (move.from.c === 0) nextState.castling[piece.color].q = false;
    if (move.from.c === 7) nextState.castling[piece.color].k = false;
  }

  // Update En Passant Target
  nextState.enPassantTarget = null;
  if (piece.type === 'p' && Math.abs(move.to.r - move.from.r) === 2) {
    nextState.enPassantTarget = { r: (move.from.r + move.to.r) / 2, c: move.from.c };
  }

  nextState.turn = nextState.turn === 'w' ? 'b' : 'w';
  nextState.history.push(move);
  
  return nextState;
};

// --- Logic: Validation ---
const findKing = (board: ChessBoardState, color: ChessColor) => {
    for(let r=0; r<8; r++) {
        for(let c=0; c<8; c++) {
            const p = board[r][c];
            if(p && p.type === 'k' && p.color === color) return {r, c};
        }
    }
    return null;
};

const isSquareAttacked = (state: ChessGameState, r: number, c: number, attackerColor: ChessColor): boolean => {
    // Generate all pseudo moves for attacker. If any land on r,c, it's attacked.
    const pseudoMoves = getPseudoLegalMoves(state, attackerColor);
    return pseudoMoves.some(m => m.to.r === r && m.to.c === c);
};

export const getValidMoves = (state: ChessGameState): ChessMove[] => {
    const pseudoMoves = getPseudoLegalMoves(state, state.turn);
    const validMoves = [];

    for (const move of pseudoMoves) {
        // Castling logic checks
        if (state.board[move.from.r][move.from.c]!.type === 'k' && Math.abs(move.to.c - move.from.c) === 2) {
            if (isSquareAttacked(state, move.from.r, move.from.c, state.turn === 'w' ? 'b' : 'w')) continue;
            const midC = (move.from.c + move.to.c) / 2;
            if (isSquareAttacked(state, move.from.r, midC, state.turn === 'w' ? 'b' : 'w')) continue;
        }

        const nextState = applyMove(state, move);
        // Did I expose my King?
        const myKingPos = findKing(nextState.board, state.turn);
        if (myKingPos) {
            // Need to hack state back to opponent to check their attacks
            nextState.turn = state.turn === 'w' ? 'b' : 'w'; 
            if (!isSquareAttacked(nextState, myKingPos.r, myKingPos.c, nextState.turn)) {
                validMoves.push(move);
            }
        }
    }
    return validMoves;
};

export const checkGameStatus = (state: ChessGameState): ChessGameState => {
    const validMoves = getValidMoves(state);
    const myKing = findKing(state.board, state.turn);
    const opponentColor = state.turn === 'w' ? 'b' : 'w';
    
    // Hack to check attacks without changing turn
    const tempState = cloneState(state);
    tempState.turn = opponentColor;
    
    const isCheck = myKing ? isSquareAttacked(tempState, myKing.r, myKing.c, opponentColor) : false;

    if (validMoves.length === 0) {
        if (isCheck) {
            return { ...state, isCheck: true, isCheckmate: true, winner: opponentColor };
        } else {
            return { ...state, isCheck: false, isDraw: true };
        }
    }
    return { ...state, isCheck };
};

// --- AI: Minimax ---
const evaluateBoard = (board: ChessBoardState): number => {
    let score = 0;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const p = board[r][c];
            if (p) {
                const val = PIECE_VALUES[p.type] || 0;
                score += p.color === 'w' ? val : -val;
            }
        }
    }
    return score;
};

export const getBestMove = (state: ChessGameState, depth: number): ChessMove | null => {
    let bestMove: ChessMove | null = null;
    let bestValue = state.turn === 'w' ? -Infinity : Infinity;
    const moves = getValidMoves(state);
    
    if(moves.length === 0) return null;
    
    // Randomize slightly to vary play
    moves.sort(() => Math.random() - 0.5);

    for (const move of moves) {
        const nextState = applyMove(state, move);
        const value = minimax(nextState, depth - 1, -Infinity, Infinity, false, state.turn);
        
        if (state.turn === 'w') {
            if (value > bestValue) {
                bestValue = value;
                bestMove = move;
            }
        } else {
            if (value < bestValue) {
                bestValue = value;
                bestMove = move;
            }
        }
    }
    return bestMove;
};

const minimax = (state: ChessGameState, depth: number, alpha: number, beta: number, isMaximizing: boolean, aiColor: ChessColor): number => {
    if (depth === 0) return evaluateBoard(state.board);

    const moves = getValidMoves(state);
    if (moves.length === 0) return isMaximizing ? -50000 : 50000;

    if (isMaximizing) { // White
        let maxEval = -Infinity;
        for (const move of moves) {
            const nextState = applyMove(state, move);
            const evalNum = minimax(nextState, depth - 1, alpha, beta, false, aiColor);
            maxEval = Math.max(maxEval, evalNum);
            alpha = Math.max(alpha, evalNum);
            if (beta <= alpha) break;
        }
        return maxEval;
    } else { // Black
        let minEval = Infinity;
        for (const move of moves) {
            const nextState = applyMove(state, move);
            const evalNum = minimax(nextState, depth - 1, alpha, beta, true, aiColor);
            minEval = Math.min(minEval, evalNum);
            beta = Math.min(beta, evalNum);
            if (beta <= alpha) break;
        }
        return minEval;
    }
};