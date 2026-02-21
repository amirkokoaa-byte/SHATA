import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Match3BoardState, Match3Level, Match3Tile, Match3TileType } from '../types';
import { createBoard, processBoardAfterSwap } from '../services/match3Engine';
import { generateLevel } from '../services/match3LevelGenerator';

const TILE_EMOJIS: { [key in Match3TileType]: string } = {
  red: '🍓',
  green: '🍏',
  blue: '💧',
  yellow: '🍋',
  purple: '🍇',
  orange: '🍊',
};

const STORAGE_KEY = 'match3_max_level';

export const Match3Board: React.FC = () => {
  const [maxLevel, setMaxLevel] = useState(() => {
    const savedLevel = localStorage.getItem(STORAGE_KEY);
    return savedLevel ? parseInt(savedLevel, 10) : 1;
  });
  const [currentLevel, setCurrentLevel] = useState<Match3Level>(generateLevel(maxLevel));
  const [board, setBoard] = useState<Match3BoardState>(createBoard(currentLevel));
  const [selectedTile, setSelectedTile] = useState<{ r: number; c: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // This could be expanded to handle winning a level and advancing
    // For now, it just loads the max level achieved.
  }, [currentLevel]);

  const handleWin = () => {
    const nextLevelNumber = maxLevel + 1;
    // We can set a max level, e.g., 500
    if (nextLevelNumber <= 500) {
        setMaxLevel(nextLevelNumber);
        localStorage.setItem(STORAGE_KEY, nextLevelNumber.toString());
        const newLevel = generateLevel(nextLevelNumber);
        setCurrentLevel(newLevel);
        setBoard(createBoard(newLevel));
    } else {
        // Player has beaten all levels!
        console.log('Congratulations! You have completed all 500 levels!');
    }
  };

  const handleTileClick = (r: number, c: number) => {
    if (isProcessing) return;

    if (!selectedTile) {
      setSelectedTile({ r, c });
      return;
    }

    // Check if adjacent
    const isAdjacent = Math.abs(selectedTile.r - r) + Math.abs(selectedTile.c - c) === 1;
    if (!isAdjacent) {
      setSelectedTile({ r, c });
      return;
    }

    setIsProcessing(true);
    const result = processBoardAfterSwap(board, selectedTile, { r, c });
    setSelectedTile(null);

    if (result) {
      // Animate swap and subsequent matches
      setBoard(result.finalBoard);
      // In a real scenario, you'd handle animations for matches, gravity, and refill here.
      // For simplicity, we'll just update the board state directly.
      setTimeout(() => {
        // Here you would check for new matches and loop until no more matches are found.
        setIsProcessing(false);
      }, 500); // Simulate animation time
    } else {
      // Invalid move, maybe add a shake animation
      setIsProcessing(false);
    }
  };

  const TILE_SIZE = 50; // in pixels

  return (
    <div className="flex flex-col items-center justify-center h-full p-4">
        <div className="mb-4 bg-stone-800/50 p-3 rounded-lg flex gap-8 text-center">
            <div><span className='block text-xs text-stone-400'>المستوى</span><span className='text-2xl font-bold text-gold-400'>{currentLevel.level}</span></div>
            <div><span className='block text-xs text-stone-400'>الحركات</span><span className='text-2xl font-bold text-white'>{currentLevel.moves}</span></div>
            <div><span className='block text-xs text-stone-400'>النقاط</span><span className='text-2xl font-bold text-white'>0</span></div>
        </div>
      <div
        className="grid bg-black/30 p-2 rounded-lg shadow-inner"
        style={{ 
            gridTemplateColumns: `repeat(${currentLevel.cols}, ${TILE_SIZE}px)`,
            gridTemplateRows: `repeat(${currentLevel.rows}, ${TILE_SIZE}px)`,
            width: currentLevel.cols * TILE_SIZE + 16,
            height: currentLevel.rows * TILE_SIZE + 16,
        }}
      >
        <AnimatePresence>
          {board.map((row, r) =>
            row.map((tile, c) => (
              <motion.div
                key={tile?.id || `empty-${r}-${c}`}
                layoutId={tile?.id}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{ duration: 0.3 }}
                className={`w-full h-full flex items-center justify-center p-1`}
                onClick={() => handleTileClick(r, c)}
              >
                {tile && (
                  <div className={`w-full h-full rounded-lg flex items-center justify-center text-3xl cursor-pointer transition-transform duration-200 ${selectedTile?.r === r && selectedTile?.c === c ? 'ring-2 ring-white scale-110' : 'hover:scale-110'}`}>
                    {TILE_EMOJIS[tile.type]}
                  </div>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
