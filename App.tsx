import React, { useState, useEffect, useRef } from 'react';
import { GameType, Player } from './types';
import { ChessBoard } from './components/ChessBoard';
import { DominoTable } from './components/DominoTable';
import { Match3Board } from './components/Match3Board';
import { Button } from './components/Button';
import { Lobby } from './components/Lobby';
import { ChatWindow } from './components/ChatWindow';
import { io, Socket } from 'socket.io-client';

interface Message {
  text: string;
  playerName: string;
  isNotification?: boolean;
}

const App: React.FC = () => {
  const [gameType, setGameType] = useState<GameType>(GameType.NONE);
  const [playerName, setPlayerName] = useState<string>('');
  const [roomCode, setRoomCode] = useState<string>('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState<string>('');

  const socket = useRef<Socket | null>(null);

  useEffect(() => {
    socket.current = io(); // Connect to the server

    socket.current.on('connect', () => {
      console.log('Connected to server!');
    });

    socket.current.on('roomCreated', ({ roomId, players }) => {
      setRoomCode(roomId);
      setPlayers(players);
      setMessages([{ text: `أنشأت الغرفة. الكود: ${roomId}`, isNotification: true, playerName: 'System' }]);
    });

    socket.current.on('roomJoined', ({ roomId, players, gameType }) => {
        setGameType(gameType === 'chess' ? GameType.CHESS : GameType.DOMINOES);
        setRoomCode(roomId);
        setPlayers(players);
    });

    socket.current.on('playerJoined', ({ players }) => {
      const newPlayer = players[players.length - 1];
      setPlayers(players);
      setMessages(prev => [...prev, { text: `انضم ${newPlayer.name} للغرفة.`, isNotification: true, playerName: 'System' }]);
    });

    socket.current.on('playerLeft', ({ players, disconnectedPlayerName }) => {
      setPlayers(players);
      setMessages(prev => [...prev, { text: `غادر ${disconnectedPlayerName} الغرفة.`, isNotification: true, playerName: 'System' }]);
    });

    socket.current.on('receiveMessage', (message) => {
        setMessages(prev => [...prev, message]);
    });

    socket.current.on('error', (errorMessage) => {
      setError(errorMessage);
      setTimeout(() => setError(''), 3000);
    });

    return () => {
      socket.current?.disconnect();
    };
  }, []);

  const handleCreateRoom = (name: string, selectedGameType: GameType) => {
    setPlayerName(name);
    let game: 'chess' | 'dominoes' | 'match3' = 'chess';
    if (selectedGameType === GameType.DOMINOES) game = 'dominoes';
    if (selectedGameType === GameType.MATCH3) game = 'match3';
    socket.current?.emit('createRoom', { playerName: name, gameType: game });
    setGameType(selectedGameType);
  };

  const handleJoinRoom = (name: string, code: string) => {
    setPlayerName(name);
    socket.current?.emit('joinRoom', { playerName: name, roomId: code });
  };

  const handleLeaveRoom = () => {
    // This will trigger disconnect on server, which handles cleanup
    window.location.reload(); // Simple way to reset state
  };

  const handleSendMessage = (message: { text: string }) => {
    socket.current?.emit('sendMessage', { roomId: roomCode, message, playerName });
  };

  const renderGame = () => {
    switch (gameType) {
      case GameType.CHESS:
        return <ChessBoard />;
      case GameType.DOMINOES:
        return <DominoTable />;
      case GameType.MATCH3:
        return <Match3Board />;
      default:
        return <Lobby onCreate={handleCreateRoom} onJoin={handleJoinRoom} />; 
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-stone-100 font-sans selection:bg-gold-500 selection:text-black flex flex-col">
      {gameType !== GameType.NONE && (
        <nav className="w-full bg-stone-900 border-b border-stone-800 p-4 flex justify-between items-center shadow-md z-50">
          <div className="font-bold text-gold-500 text-lg luxury-font">
            الأستاذ الكبير
          </div>
          <div className='text-center'>
            <span className='text-stone-400 text-sm'>كود الغرفة:</span>
            <span className='font-mono bg-stone-800 text-gold-400 px-2 py-1 rounded-md ml-2'>{roomCode}</span>
          </div>
          <Button variant="secondary" onClick={handleLeaveRoom} className="text-xs px-3 py-1">
            خروج من الغرفة
          </Button>
        </nav>
      )}

      <main className="flex-1 flex relative overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')]">
        <div className='flex-1 flex flex-col'>
            {renderGame()}
        </div>
        {gameType !== GameType.NONE && (
            <ChatWindow messages={messages} onSendMessage={handleSendMessage} currentPlayerName={playerName} />
        )}
        {error && (
            <div className='absolute bottom-5 left-1/2 -translate-x-1/2 bg-red-500/80 text-white px-4 py-2 rounded-lg animate-fade-in'>
                {error}
            </div>
        )}
      </main>
    </div>
  );
};

export default App;