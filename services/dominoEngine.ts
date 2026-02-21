import { DominoGameState, DominoPlayer, DominoTile } from '../types';
import { DOMINO_SET_SIZE } from '../constants';

export const initializeDominoGame = (playerCount: number = 2): DominoGameState => {
  // Generate Double-Six Set
  const tiles: DominoTile[] = [];
  for (let i = 0; i <= DOMINO_SET_SIZE; i++) {
    for (let j = i; j <= DOMINO_SET_SIZE; j++) {
      tiles.push([i, j]);
    }
  }

  // Shuffle
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  // Distribute
  const players: DominoPlayer[] = [];
  const handSize = 7; 
  
  for (let i = 0; i < playerCount; i++) {
    players.push({
      id: i,
      name: i === 0 ? "أنت" : `الكمبيوتر ${i}`,
      hand: tiles.splice(0, handSize),
      isAI: i !== 0,
      score: 0
    });
  }

  // Determine starting player (player with highest double or heaviest tile)
  // Simplified: Player 0 starts
  
  return {
    board: [],
    players,
    boneyard: tiles,
    currentPlayerIndex: 0,
    winner: null,
    blocked: false,
    leftEndValue: null,
    rightEndValue: null,
    log: ["بدأت اللعبة."]
  };
};

export const getLegalMoves = (state: DominoGameState, playerIndex: number): { tile: DominoTile, side: 'left' | 'right', flip: boolean }[] => {
  const hand = state.players[playerIndex].hand;
  const moves: { tile: DominoTile, side: 'left' | 'right', flip: boolean }[] = [];

  if (state.board.length === 0) {
    // First move: any tile
    hand.forEach(tile => moves.push({ tile, side: 'right', flip: false }));
    return moves;
  }

  const leftVal = state.leftEndValue!;
  const rightVal = state.rightEndValue!;

  hand.forEach(tile => {
    // Check Left
    if (tile[1] === leftVal) moves.push({ tile, side: 'left', flip: false });
    else if (tile[0] === leftVal) moves.push({ tile, side: 'left', flip: true });

    // Check Right (avoid duplicates if board has 1 tile)
    if (state.board.length > 0) { // Should always be true here
         if (tile[0] === rightVal) moves.push({ tile, side: 'right', flip: false });
         else if (tile[1] === rightVal) moves.push({ tile, side: 'right', flip: true });
    }
  });

  // De-duplicate moves (e.g. playing [6,6] on a board of just [6,6] is effectively the same visually/logically for end values)
  return moves;
};

export const playDominoTile = (state: DominoGameState, tile: DominoTile, side: 'left' | 'right', flip: boolean): DominoGameState => {
  const nextState = { ...state, players: [...state.players], board: [...state.board], log: [...state.log] };
  const player = nextState.players[state.currentPlayerIndex];
  
  // Remove from hand
  player.hand = player.hand.filter(t => t !== tile);

  const finalTile: DominoTile = flip ? [tile[1], tile[0]] : tile;

  if (nextState.board.length === 0) {
    nextState.board.push({ tile: finalTile, connection: 'start' });
    nextState.leftEndValue = finalTile[0];
    nextState.rightEndValue = finalTile[1];
  } else {
    if (side === 'left') {
      nextState.board.unshift({ tile: finalTile, connection: 'left' });
      nextState.leftEndValue = finalTile[0];
    } else {
      nextState.board.push({ tile: finalTile, connection: 'right' });
      nextState.rightEndValue = finalTile[1];
    }
  }

  nextState.log.push(`لعب ${player.name} القطعة [${tile[0]}|${tile[1]}]`);

  // Check Win
  if (player.hand.length === 0) {
    nextState.winner = player.id;
    nextState.log.push(`فاز ${player.name}!`);
    return nextState;
  }

  // Next Turn or Block Check
  let nextPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
  
  // Check if next player is blocked (and everyone is blocked)
  let passCount = 0;
  while (passCount < state.players.length) {
    const nextPlayerMoves = getLegalMoves({ ...nextState, currentPlayerIndex: nextPlayerIndex }, nextPlayerIndex);
    if (nextPlayerMoves.length > 0) {
      break; 
    }
    
    // Auto-draw from boneyard logic could go here, but for simplicity, we treat empty boneyard or blocked as a pass.
    // If boneyard has tiles, user usually must draw.
    // Simplified MVP: If blocked and boneyard empty, pass.
    
    // Check Boneyard
    if (nextState.boneyard.length > 0 && nextPlayerMoves.length === 0) {
         // In standard rules, you draw until you can play.
         // We will handle this in the UI/Game Loop: The state remains on the player, but they must click "Draw".
         // So we don't advance turn here if they have no moves but can draw.
         break;
    }

    if (nextState.boneyard.length === 0 && nextPlayerMoves.length === 0) {
        nextState.log.push(`تجاوز ${nextState.players[nextPlayerIndex].name} الدور.`);
        nextPlayerIndex = (nextPlayerIndex + 1) % state.players.length;
        passCount++;
    } else {
        break;
    }
  }

  if (passCount === state.players.length) {
    // Blocked Game
    nextState.blocked = true;
    // Calculate winner by pip count
    let minPips = Infinity;
    let winnerId = -1;
    nextState.players.forEach(p => {
        const pips = p.hand.reduce((sum, t) => sum + t[0] + t[1], 0);
        if (pips < minPips) {
            minPips = pips;
            winnerId = p.id;
        }
    });
    nextState.winner = winnerId;
    nextState.log.push("اللعبة مغلقة. تم حساب الفائز بالنقاط.");
  } else {
    nextState.currentPlayerIndex = nextPlayerIndex;
  }

  return nextState;
};

export const drawTile = (state: DominoGameState): DominoGameState => {
    if (state.boneyard.length === 0) return state;
    const nextState = { ...state, boneyard: [...state.boneyard], players: [...state.players] };
    const tile = nextState.boneyard.pop()!;
    nextState.players[state.currentPlayerIndex].hand.push(tile);
    nextState.log.push(`سحب ${nextState.players[state.currentPlayerIndex].name} قطعة.`);
    return nextState;
};