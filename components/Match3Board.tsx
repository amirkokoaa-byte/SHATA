import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Match3BoardState, Match3Level, Match3Tile, Match3TileType, Match3AssetTheme } from '../types';
import { createBoard, processMatchesAndGravity, activateBomb, activateColorBomb, processBoardAfterSwap } from '../services/match3Engine';
import { generateLevel } from '../services/match3LevelGenerator';

const ASSET_THEMES: { [key in Match3AssetTheme]: { [key in Match3TileType]: string } } = {
  candy: { red: '🍬', green: '🍭', blue: '🍮', yellow: '🍯', purple: '🍩', orange: '🍪' },
  fruit: { red: '🍓', green: '🍏', blue: '💧', yellow: '🍋', purple: '🍇', orange: '🍊' },
  jewel: { red: '❤️', green: '💚', blue: '💙', yellow: '💛', purple: '💜', orange: '🧡' },
};

const STORAGE_KEY = 'match3_max_level';
const GAME_DURATION = 180; // 3 minutes

export const Match3Board: React.FC = () => {
  const [maxLevel, setMaxLevel] = useState(() => parseInt(localStorage.getItem(STORAGE_KEY) || '1', 10));
  const [currentLevel, setCurrentLevel] = useState<Match3Level>(generateLevel(maxLevel));
  const [gameState, setGameState] = useState({ board: createBoard(currentLevel), score: 0, movesLeft: currentLevel.moves });
  const [selectedTile, setSelectedTile] = useState<{ r: number; c: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [isShaking, setIsShaking] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const assetTheme = ['candy', 'fruit', 'jewel'][Math.floor((currentLevel.level - 1) / 10) % 3] as Match3AssetTheme;
  const TILE_EMOJIS = ASSET_THEMES[assetTheme];

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          // Handle game over
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [currentLevel]);

  const handleTileClick = async (r: number, c: number) => {
    if (isProcessing || timeLeft <= 0) return;
    const clickedTile = gameState.board[r][c];

    if (clickedTile?.special === 'bomb') {
      setIsProcessing(true);
      setIsShaking(true);
      const { board: newBoard } = activateBomb(gameState.board, r, c);
      const { board: finalBoard, score } = await processMatchesAndGravity(newBoard);
      setGameState(prev => ({ ...prev, board: finalBoard, score: prev.score + score + 1000 }));
      setTimeout(() => setIsShaking(false), 500);
      setIsProcessing(false);
      return;
    }

    if (!selectedTile) {
      setSelectedTile({ r, c });
      return;
    }

    if (clickedTile?.special === 'color_bomb' || selectedTileIsColorBomb()) {
        // Handle color bomb logic
        // This is complex, simplified for now
        setSelectedTile(null);
        return;
    }

    const isAdjacent = Math.abs(selectedTile.r - r) + Math.abs(selectedTile.c - c) === 1;
    if (!isAdjacent) {
      setSelectedTile({ r, c });
      return;
    }

    setIsProcessing(true);
    const swappedBoard = processBoardAfterSwap(gameState.board, selectedTile, { r, c });
    setSelectedTile(null);

    if (swappedBoard) {
      const { board: finalBoard, score } = await processMatchesAndGravity(swappedBoard);
      setGameState(prev => ({ ...prev, board: finalBoard, score: prev.score + score }));
    } 
    setIsProcessing(false);
  };

  const selectedTileIsColorBomb = () => selectedTile && gameState.board[selectedTile.r][selectedTile.c]?.special === 'color_bomb';

  const TILE_SIZE = 50;

  return (
    <div className={`flex flex-col items-center justify-center h-full p-4 ${isShaking ? 'animate-shake' : ''}`}>
      <div className="mb-4 bg-stone-800/50 p-3 rounded-lg flex gap-8 text-center">
        <div><span className='block text-xs text-stone-400'>المستوى</span><span className='text-2xl font-bold text-gold-400'>{currentLevel.level}</span></div>
        <div><span className='block text-xs text-stone-400'>الوقت</span><span className='text-2xl font-bold text-white'>{`${Math.floor(timeLeft/60)}:${(timeLeft%60).toString().padStart(2,'0')}`}</span></div>
        <div><span className='block text-xs text-stone-400'>النقاط</span><span className='text-2xl font-bold text-white'>{gameState.score}</span></div>
      </div>
      <div className="relative">
        <div
          className="grid bg-black/30 p-2 rounded-lg shadow-inner"
          style={{ 
              gridTemplateColumns: `repeat(${currentLevel.cols}, ${TILE_SIZE}px)`,
              gridTemplateRows: `repeat(${currentLevel.rows}, ${TILE_SIZE}px)`,
          }}
        >
          <AnimatePresence>
            {gameState.board.map((row, r) =>
              row.map((tile, c) => (
                <motion.div
                  key={tile?.id || `empty-${r}-${c}`}
                  layoutId={tile?.id}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.3 }}
                  className={`w-full h-full flex items-center justify-center p-1`}
                  onClick={() => handleTileClick(r, c)}
                >
                  {tile && (
                    <motion.div 
                        className={`w-full h-full rounded-lg flex items-center justify-center text-3xl cursor-pointer`}
                        whileHover={{ scale: 1.1 }}
                        animate={{ scale: selectedTile?.r === r && selectedTile?.c === c ? 1.1 : 1, rotate: tile.special === 'color_bomb' ? 360 : 0 }}
                        transition={{ repeat: tile.special === 'color_bomb' ? Infinity : 0, duration: 2 }}
                    >
                      {tile.special === 'bomb' ? '💣' : tile.special === 'color_bomb' ? '✨' : TILE_EMOJIS[tile.type]}
                    </motion.div>
                  )}
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
        <canvas ref={canvasRef} className="absolute top-0 left-0 pointer-events-none" width={currentLevel.cols * TILE_SIZE} height={currentLevel.rows * TILE_SIZE} />
      </div>
    </div>
  );
};
