import React, { useState } from 'react';
import { GameType } from '../types';
import { Button } from './Button';

interface LobbyProps {
  onJoin: (playerName: string, roomCode: string) => void;
  onCreate: (playerName: string, gameType: GameType) => void;
}

export const Lobby: React.FC<LobbyProps> = ({ onJoin, onCreate }) => {
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [showGameSelector, setShowGameSelector] = useState(false);

  const handleCreateRoom = (gameType: GameType) => {
    if (playerName.trim()) {
      onCreate(playerName.trim(), gameType);
    }
  };

  const handleJoinRoom = () => {
    if (playerName.trim() && roomCode.trim()) {
      onJoin(playerName.trim(), roomCode.trim().toUpperCase());
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-neutral-950 text-stone-100 animate-fade-in">
      <div className="w-full max-w-md bg-stone-900/50 backdrop-blur-sm p-8 rounded-2xl shadow-2xl border border-stone-800">
        <h1 className="text-4xl font-bold text-gold-400 text-center mb-2 luxury-font">
          الأستاذ الكبير
        </h1>
        <p className="text-center text-stone-400 mb-8">مرحباً بك في جناح الألعاب</p>

        <div className="space-y-4">
          <input
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="أدخل اسمك"
            className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-lg text-stone-100 placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-gold-500 transition-all"
          />

          {showGameSelector ? (
            <div className="animate-fade-in space-y-3 pt-2">
                <h3 className='text-center text-stone-300'>اختر لعبة لإنشاء غرفة:</h3>
                <div className='grid grid-cols-2 gap-3'>
                    <Button onClick={() => handleCreateRoom(GameType.CHESS)} variant='primary' className='w-full'>شطرنج</Button>
                    <Button onClick={() => handleCreateRoom(GameType.DOMINOES)} variant='primary' className='w-full'>دومينو</Button>
                    <Button onClick={() => handleCreateRoom(GameType.MATCH3)} variant='primary' className='w-full col-span-2'>لعبة المطابقة</Button>
                </div>
                <Button onClick={() => setShowGameSelector(false)} variant='secondary' className='w-full text-xs'>رجوع</Button>
            </div>
          ) : (
            <div className="space-y-4">
              <Button onClick={() => playerName.trim() && setShowGameSelector(true)} disabled={!playerName.trim()} className="w-full">إنشاء غرفة جديدة</Button>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value)}
                  placeholder="أو أدخل كود الغرفة"
                  maxLength={6}
                  className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-lg text-stone-100 placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-gold-500 transition-all uppercase"
                />
                <Button onClick={handleJoinRoom} disabled={!playerName.trim() || !roomCode.trim()} variant="secondary">دخول</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
