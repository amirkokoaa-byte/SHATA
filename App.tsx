import React, { useState } from 'react';
import { GameType } from './types';
import { GameSelector } from './components/GameSelector';
import { ChessBoard } from './components/ChessBoard';
import { DominoTable } from './components/DominoTable';
import { Button } from './components/Button';

const App: React.FC = () => {
  const [currentGame, setCurrentGame] = useState<GameType>(GameType.NONE);

  const renderGame = () => {
    switch (currentGame) {
      case GameType.CHESS:
        return <ChessBoard />;
      case GameType.DOMINOES:
        return <DominoTable />;
      default:
        return <GameSelector onSelect={setCurrentGame} />;
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-stone-100 font-sans selection:bg-gold-500 selection:text-black flex flex-col">
      {/* Navigation / Header */}
      {currentGame !== GameType.NONE && (
        <nav className="w-full bg-stone-900 border-b border-stone-800 p-4 flex justify-between items-center shadow-md z-50">
          <div 
            onClick={() => setCurrentGame(GameType.NONE)} 
            className="font-bold text-gold-500 text-lg cursor-pointer hover:text-gold-300 transition-colors luxury-font"
          >
            الأستاذ الكبير
          </div>
          <Button variant="secondary" onClick={() => setCurrentGame(GameType.NONE)} className="text-xs px-3 py-1">
            خروج للقائمة
          </Button>
        </nav>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')]">
        {renderGame()}
      </main>
    </div>
  );
};

export default App;