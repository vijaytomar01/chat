const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Track connected users: socketId -> username
const users = {};

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
  socket.on('join', (username) => {
    if (typeof username !== 'string' || !username.trim() || username.trim().length > 24) return;
    const name = username.trim();
    users[socket.id] = name;
    io.emit('user_list', Object.values(users));
    socket.broadcast.emit('system', `${name} joined the chat`);
  });

  socket.on('message', (text) => {
    const username = users[socket.id];
    if (!username) return;
    if (typeof text !== 'string' || !text.trim() || text.trim().length > 500) return;
    io.emit('message', { username, text: text.trim(), time: new Date().toISOString() });
  });

  socket.on('disconnect', () => {
    const username = users[socket.id];
    if (username) {
      delete users[socket.id];
      io.emit('user_list', Object.values(users));
      io.emit('system', `${username} left the chat`);
    }
  });
});

server.listen(PORT, () => {
  console.log(`Chat server running on http://localhost:${PORT}`);
});

module.exports = { app, server, io };
