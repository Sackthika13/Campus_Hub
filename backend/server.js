const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const dotenv = require('dotenv');
const db = require('./db');

// Load environment variables
dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*", // allow all for ease of local testing
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Attach socket io globally to req to trigger notifications in endpoints if needed
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Import Routes
const authRoutes = require('./routes/auth');
const opportunityRoutes = require('./routes/opportunities');
const teamRoutes = require('./routes/teams');
const clubRoutes = require('./routes/clubs');
const projectRoutes = require('./routes/projects');
const resourceRoutes = require('./routes/resources');
const discussionRoutes = require('./routes/discussions');
const achievementRoutes = require('./routes/achievements');
const lostfoundRoutes = require('./routes/lostfound');
const notificationRoutes = require('./routes/notifications');
const gradepulseRoutes = require('./routes/gradepulse');
const unimarketRoutes = require('./routes/unimarket');
const bitetrackRoutes = require('./routes/bitetrack');
const studyroomRoutes = require('./routes/studyrooms');
const gamificationRoutes = require('./routes/gamification');
const eventpassRoutes = require('./routes/eventpasses');

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/clubs', clubRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/discussions', discussionRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/lostfound', lostfoundRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/gradepulse', gradepulseRoutes);
app.use('/api/unimarket', unimarketRoutes);
app.use('/api/bitetrack', bitetrackRoutes);
app.use('/api/studyrooms', studyroomRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/eventpasses', eventpassRoutes);

// Socket.IO event handler
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  socket.on('join_user', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined their personal room`);
  });

  socket.on('send_discussion_message', (data) => {
    // Broadcast message to everyone in the discussion
    io.emit('receive_discussion_message', data);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Helper for broadcasting notification endpoint-side
app.post('/api/notifications/send-broadcast', (req, res) => {
  const { title, message, targetRole } = req.body;
  
  if (!title || !message) {
    return res.status(400).json({ error: 'Title and message are required.' });
  }

  // Create entries in local db for all users matching role
  const users = db.get('users');
  const targetUsers = targetRole ? users.filter(u => u.role === targetRole) : users;

  const notifsCreated = targetUsers.map(u => {
    const n = {
      userId: u.id,
      title,
      message,
      read: false,
      createdAt: new Date().toISOString()
    };
    db.insert('notifications', n);
    
    // Send via socket room
    io.to(u.id).emit('new_notification', n);
    return n;
  });

  res.status(201).json({ count: notifsCreated.length, notifications: notifsCreated });
});

// Root ping
app.get('/', (req, res) => {
  res.json({ message: "UniSphere API Server running successfully!" });
});

// Connect to database and start server
db.connect().then(() => {
  server.listen(PORT, () => {
    console.log(`[Server] Running on http://localhost:${PORT}`);
  });
});
