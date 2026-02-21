import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import { nanoid } from 'nanoid';
import { fileURLToPath } from 'url';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface Player {
  id: string;
  name: string;
}

interface Room {
  id: string;
  players: Player[];
  gameType: 'chess' | 'dominoes';
  // Add game state later
}

const rooms = new Map<string, Room>();

async function createServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: "*",
    },
  });

  // Socket.IO logic
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('createRoom', ({ playerName, gameType }) => {
      const roomId = nanoid(6);
      const player: Player = { id: socket.id, name: playerName };
      const room: Room = { id: roomId, players: [player], gameType };
      rooms.set(roomId, room);
      socket.join(roomId);
      console.log(`Room created: ${roomId} by ${playerName}`);
      socket.emit('roomCreated', { roomId, players: room.players });
    });

    socket.on('joinRoom', ({ roomId, playerName }) => {
      const room = rooms.get(roomId);
      if (room) {
        const player: Player = { id: socket.id, name: playerName };
        room.players.push(player);
        socket.join(roomId);
        console.log(`${playerName} joined room: ${roomId}`);
        io.to(roomId).emit('playerJoined', { players: room.players });
        socket.emit('roomJoined', { roomId, players: room.players, gameType: room.gameType });
      } else {
        socket.emit('error', 'Room not found');
      }
    });
    
    socket.on('sendMessage', ({ roomId, message, playerName }) => {
        io.to(roomId).emit('receiveMessage', { ...message, playerName });
    });

    // Add game move listeners here later

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
      // Handle player leaving a room
      for (const [roomId, room] of rooms.entries()) {
        const playerIndex = room.players.findIndex(p => p.id === socket.id);
        if (playerIndex !== -1) {
          const playerName = room.players[playerIndex].name;
          room.players.splice(playerIndex, 1);
          if (room.players.length === 0) {
            rooms.delete(roomId);
            console.log(`Room deleted: ${roomId}`);
          } else {
            io.to(roomId).emit('playerLeft', { players: room.players, disconnectedPlayerName: playerName });
          }
          break;
        }
      }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist/index.html'));
    });
  }

  const PORT = 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is listening on port ${PORT}`);
  });
}

createServer();
