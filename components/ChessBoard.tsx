import React, { useState, useEffect } from 'react';
import { ChessGameState, ChessMove, ChessPieceType } from '../types';
import { INITIAL_FEN, UNICODE_PIECES } from '../constants';
import { parseFEN, getValidMoves, applyMove, checkGameStatus, getBestMove } from '../services/chessEngine';
import { Button } from './Button';

export const ChessBoard: React.FC = () => {
  const [gameState, setGameState] = useState<ChessGameState>(parseFEN(INITIAL_FEN));
  const [selectedSquare, setSelectedSquare] = useState<{ r: number, c: number } | null>(null);
  const [possibleMoves, setPossibleMoves] = useState<ChessMove[]>([]);
  const [thinking, setThinking] = useState(false);
  const [promotionSquare, setPromotionSquare] = useState<{ r: number, c: number } | null>(null);
  const [pendingPromotionMoves, setPendingPromotionMoves] = useState<ChessMove[]>([]);

  // Initialize status on load
  useEffect(() => {
    setGameState(prev => checkGameStatus(prev));
  }, []);

  // AI Turn
  useEffect(() => {
    if (gameState.turn === 'b' && !gameState.winner && !gameState.isDraw) {
        setThinking(true);
        setTimeout(() => {
            const bestMove = getBestMove(gameState, 3);
            if (bestMove) {
                let nextState = applyMove(gameState, bestMove);
                nextState = checkGameStatus(nextState);
                setGameState(nextState);
            }
            setThinking(false);
        }, 500);
    }
  }, [gameState.turn, gameState.winner, gameState.isDraw]);

  const handleSquareClick = (r: number, c: number) => {
    if (gameState.winner || gameState.isDraw || thinking || gameState.turn === 'b') return;
    if (promotionSquare) return; // Block interaction while promoting

    // 1. Deselect if clicking same square
    if (selectedSquare && selectedSquare.r === r && selectedSquare.c === c) {
        setSelectedSquare(null);
        setPossibleMoves([]);
        return;
    }

    // 2. Check if clicking a valid move destination
    const movesToTarget = possibleMoves.filter(m => m.to.r === r && m.to.c === c);
    if (movesToTarget.length > 0) {
        // Handle Promotion (multiple moves to same square)
        if (movesToTarget.length > 1) {
            setPromotionSquare({ r, c });
            setPendingPromotionMoves(movesToTarget);
            return;
        }

        // Apply Standard Move
        const move = movesToTarget[0];
        let nextState = applyMove(gameState, move);
        nextState = checkGameStatus(nextState);
        setGameState(nextState);
        setSelectedSquare(null);
        setPossibleMoves([]);
        return;
    }

    // 3. Select a piece
    const piece = gameState.board[r][c];
    if (piece && piece.color === gameState.turn) {
        setSelectedSquare({ r, c });
        const allMoves = getValidMoves(gameState);
        const pieceMoves = allMoves.filter(m => m.from.r === r && m.from.c === c);
        setPossibleMoves(pieceMoves);
    } else {
        setSelectedSquare(null);
        setPossibleMoves([]);
    }
  };

  const handlePromotionSelect = (type: ChessPieceType) => {
    const move = pendingPromotionMoves.find(m => m.promotion === type);
    if (move) {
        let nextState = applyMove(gameState, move);
        nextState = checkGameStatus(nextState);
        setGameState(nextState);
    }
    setPromotionSquare(null);
    setPendingPromotionMoves([]);
    setSelectedSquare(null);
    setPossibleMoves([]);
  };

  const getSquareColor = (r: number, c: number) => {
    const isLight = (r + c) % 2 === 0;
    const isSelected = selectedSquare?.r === r && selectedSquare?.c === c;
    const isPossibleMove = possibleMoves.some(m => m.to.r === r && m.to.c === c);
    const isLastMove = gameState.history.length > 0 
        && (gameState.history[gameState.history.length-1].to.r === r && gameState.history[gameState.history.length-1].to.c === c 
        || gameState.history[gameState.history.length-1].from.r === r && gameState.history[gameState.history.length-1].from.c === c);

    if (isSelected) return 'bg-gold-500/80';
    if (isPossibleMove) return isLight ? 'bg-green-600/50' : 'bg-green-700/50';
    if (isLastMove) return 'bg-blue-500/40';
    
    return isLight ? 'bg-stone-300' : 'bg-stone-600';
  };

  const resetGame = () => {
    setGameState(parseFEN(INITIAL_FEN));
    setSelectedSquare(null);
    setPossibleMoves([]);
    setPromotionSquare(null);
  };

  return (
    <div className="flex flex-col items-center justify-center p-4">
      {/* Header */}
      <div className="flex justify-between w-full max-w-md mb-4 text-stone-300 items-center">
        <div>
           <h2 className="text-xl font-bold text-gold-400">الشطرنج</h2>
           <p className="text-sm">الدور: {gameState.turn === 'w' ? "أبيض" : "أسود"} {thinking ? "(يفكر...)" : ""}</p>
        </div>
        <Button onClick={resetGame} variant="secondary" className="text-xs">لعبة جديدة</Button>
      </div>

      {/* Game Over Status */}
      {(gameState.winner || gameState.isDraw) && (
          <div className="mb-4 p-3 bg-stone-800 border border-gold-500 rounded text-center animate-fade-in">
              <h3 className="text-gold-400 font-bold text-lg">
                  {gameState.winner ? `كش ملك! ${gameState.winner === 'w' ? 'الأبيض' : 'الأسود'} فاز` : "تعادل"}
              </h3>
          </div>
      )}

      {/* Check Status */}
      {gameState.isCheck && !gameState.isCheckmate && (
           <div className="mb-2 text-red-500 font-bold animate-pulse">كش!</div>
      )}

      {/* Chess Board */}
      <div className="relative bg-wood-800 p-2 rounded shadow-2xl border-4 border-wood-900 select-none">
        
        {/* Board Grid */}
        <div className="grid grid-cols-8 grid-rows-8 gap-0 border-2 border-stone-800 w-[320px] h-[320px] sm:w-[480px] sm:h-[480px] md:w-[560px] md:h-[560px]">
          {gameState.board.map((row, r) => (
            row.map((piece, c) => (
              <div
                key={`${r}-${c}`}
                onClick={() => handleSquareClick(r, c)}
                className={`flex items-center justify-center text-3xl sm:text-4xl md:text-5xl cursor-pointer transition-colors duration-150 ${getSquareColor(r, c)}`}
              >
                {piece && (
                  <span className={`drop-shadow-md ${piece.color === 'w' ? 'text-white' : 'text-black'}`}>
                    {UNICODE_PIECES[piece.color + piece.type.toUpperCase()]}
                  </span>
                )}
                {!piece && possibleMoves.some(m => m.to.r === r && m.to.c === c) && (
                    <div className="w-3 h-3 bg-green-900/40 rounded-full"></div>
                )}
              </div>
            ))
          ))}
        </div>

        {/* Promotion Modal Overlay */}
        {promotionSquare && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded z-50">
                <div className="bg-stone-800 p-4 rounded border border-gold-500 flex gap-4">
                    {['q', 'r', 'b', 'n'].map((type) => (
                        <button 
                            key={type}
                            onClick={() => handlePromotionSelect(type as ChessPieceType)}
                            className="text-4xl text-white hover:text-gold-500 transition-colors p-2 bg-stone-700 rounded hover:bg-stone-600"
                        >
                            {UNICODE_PIECES['w' + type.toUpperCase()]}
                        </button>
                    ))}
                </div>
            </div>
        )}
      </div>
      
      <div className="mt-6 text-xs text-stone-500" dir="ltr">
        AI: Minimax (Depth 3)
      </div>
    </div>
  );
};