import React, { useState, useEffect } from 'react';
import { DominoGameState, DominoTile } from '../types';
import { initializeDominoGame, getLegalMoves, playDominoTile, drawTile } from '../services/dominoEngine';
import { Button } from './Button';

export const DominoTable: React.FC = () => {
  const [gameState, setGameState] = useState<DominoGameState>(initializeDominoGame(2));
  const [selectedTile, setSelectedTile] = useState<DominoTile | null>(null);

  // AI Turn Handling
  useEffect(() => {
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (currentPlayer.isAI && !gameState.winner && !gameState.blocked) {
      const timer = setTimeout(() => {
        const moves = getLegalMoves(gameState, gameState.currentPlayerIndex);
        
        if (moves.length > 0) {
          // AI Logic: Pick Random move (or first)
          const move = moves[0];
          setGameState(prev => playDominoTile(prev, move.tile, move.side, move.flip));
        } else {
            // Check Draw
            if (gameState.boneyard.length > 0) {
                setGameState(prev => drawTile(prev));
            } else {
                // Must pass
                setGameState(prev => {
                     const next = {...prev};
                     next.log = [...next.log, `تجاوز ${currentPlayer.name} الدور.`];
                     next.currentPlayerIndex = (next.currentPlayerIndex + 1) % next.players.length;
                     return next;
                });
            }
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [gameState]);

  const handleTileClick = (tile: DominoTile) => {
    if (gameState.players[gameState.currentPlayerIndex].isAI) return;
    if (gameState.winner || gameState.blocked) return;
    setSelectedTile(tile);
  };

  const executeMove = (side: 'left' | 'right') => {
    if (!selectedTile) return;
    const moves = getLegalMoves(gameState, gameState.currentPlayerIndex);
    const validMove = moves.find(m => m.tile === selectedTile && m.side === side);
    
    if (validMove) {
      setGameState(prev => playDominoTile(prev, validMove.tile, validMove.side, validMove.flip));
      setSelectedTile(null);
    }
  };

  const handleDraw = () => {
    if (gameState.players[gameState.currentPlayerIndex].isAI) return;
    setGameState(prev => drawTile(prev));
  };

  // Helper component to render one half of a domino tile using CSS Grid
  const DominoFace: React.FC<{ value: number; small: boolean }> = ({ value, small }) => {
    // prettier-ignore
    const patterns: { [key: number]: number[] } = {
      0: [],
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 3, 6, 2, 5, 8], // Classic two columns of 3
    };

    const pips = patterns[value] || [];
    const dotSize = small ? 'w-[5px] h-[5px]' : 'w-[7px] h-[7px]';

    return (
      <div className="w-full h-full grid grid-cols-3 grid-rows-3 p-1 aspect-square">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="flex items-center justify-center">
            {pips.includes(i) && (
              <div className={`${dotSize} bg-stone-800 rounded-full`}></div>
            )}
          </div>
        ))}
      </div>
    );
  };

  // Updated renderTile function with new styling
  const renderTile = (tile: DominoTile, small = false, rotate = 0) => {
    const width = small ? 36 : 48;
    const height = small ? 72 : 96;

    return (
      <div
        className={`bg-amber-50 rounded-md shadow-lg relative select-none hover:-translate-y-1 transition-transform border border-black/10 flex flex-col justify-around items-center p-1`}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          transform: `rotate(${rotate}deg)`,
          transformOrigin: 'center center',
        }}
      >
        <DominoFace value={tile[0]} small={small} />
        <div className="h-[2px] bg-stone-300 w-5/6 rounded-full" />
        <DominoFace value={tile[1]} small={small} />
      </div>
    );
  };

  const legalMoves = selectedTile ? getLegalMoves(gameState, gameState.currentPlayerIndex).filter(m => m.tile === selectedTile) : [];
  const canPlayLeft = legalMoves.some(m => m.side === 'left');
  const canPlayRight = legalMoves.some(m => m.side === 'right');
  const canPlay = legalMoves.length > 0;

  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const userIsBlocked = !currentPlayer.isAI && getLegalMoves(gameState, gameState.currentPlayerIndex).length === 0;

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto p-4 bg-wood-900 rounded-lg shadow-2xl min-h-[600px] relative">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-4 border-b border-wood-800 pb-2">
        <h2 className="text-gold-400 font-bold text-xl">الدومينو</h2>
        <div className="text-stone-400 text-sm">
            السوق: {gameState.boneyard.length} | يد الخصم: {gameState.players[1].hand.length}
        </div>
        <Button onClick={() => setGameState(initializeDominoGame(2))} variant="secondary" className="text-xs">إعادة</Button>
      </div>

      {/* Game Area - Forced LTR for board mechanics logic consistency */}
      <div dir="ltr" className="flex-1 bg-wood-800/50 rounded-lg p-4 mb-4 overflow-x-auto flex items-center justify-center min-h-[200px] shadow-inner border border-wood-800 relative">
        <div className="flex items-center gap-1">
            {gameState.board.map((placed, i) => {
                // Visual Rotation Logic based on connection
                let rot = 0;
                if (placed.tile[0] === placed.tile[1]) rot = 90; // Doubles perpendicular
                return (
                    <div key={i} className="transform scale-75 sm:scale-100 flex-shrink-0">
                        {renderTile(placed.tile, false, rot)}
                    </div>
                );
            })}
            {gameState.board.length === 0 && <span className="text-stone-500 italic">الطاولة فارغة</span>}
        </div>
      </div>

      {/* Controls Overlay */}
      {selectedTile && canPlay && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex gap-4 z-20" dir="ltr">
              {canPlayLeft && <Button onClick={() => executeMove('left')} className="animate-fade-in">&larr; العب يساراً</Button>}
              {canPlayRight && <Button onClick={() => executeMove('right')} className="animate-fade-in">العب يميناً &rarr;</Button>}
          </div>
      )}

      {/* Action Status */}
      <div className="text-center mb-4 h-8 text-gold-300 font-bold">
        {gameState.winner !== null ? `اللاعب ${gameState.winner === 0 ? 'أنت' : 'الكمبيوتر'} فاز!` : 
         gameState.blocked ? "اللعبة مغلقة!" :
         currentPlayer.isAI ? "الكمبيوتر يفكر..." : 
         userIsBlocked && gameState.boneyard.length > 0 ? "أنت محاصر. اسحب قطعة." :
         userIsBlocked ? "محاصر. تجاوز الدور." : "دورك"}
      </div>

      {/* Player Hand */}
      <div className="bg-stone-900/80 p-4 rounded-lg border-t-2 border-gold-600">
         <div className="flex flex-wrap gap-3 justify-center">
            {gameState.players[0].hand.map((tile, i) => {
                const isSelected = selectedTile === tile;
                return (
                    <div 
                        key={i} 
                        onClick={() => handleTileClick(tile)}
                        className={`cursor-pointer transition-all duration-200 ${isSelected ? '-translate-y-4 ring-2 ring-gold-400' : 'hover:-translate-y-2'}`}
                    >
                        {renderTile(tile, true)}
                    </div>
                );
            })}
         </div>
         {gameState.players[0].hand.length === 0 && gameState.winner === null && (
             <div className="text-center text-stone-500 mt-2">يد فارغة</div>
         )}
      </div>

      {/* Controls */}
      {!currentPlayer.isAI && !gameState.winner && (
        <div className="mt-4 flex justify-center gap-4">
            <Button 
                onClick={handleDraw} 
                disabled={gameState.boneyard.length === 0 || !userIsBlocked}
                variant="secondary"
            >
                سحب قطعة
            </Button>
             {/* Pass Button if blocked and no boneyard */}
             {userIsBlocked && gameState.boneyard.length === 0 && (
                 <Button onClick={() => setGameState(prev => {
                    const next = {...prev};
                    next.log = [...next.log, `تجاوزت الدور.`];
                    next.currentPlayerIndex = 1;
                    return next;
                 })}>تجاوز الدور</Button>
             )}
        </div>
      )}
    </div>
  );
};