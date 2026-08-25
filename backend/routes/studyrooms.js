const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all active study rooms
router.get('/', (req, res) => {
  const rooms = db.get('studyRooms');
  res.json(rooms);
});

// POST create new study room
router.post('/', (req, res) => {
  const { title, topic, hostName, hostId, maxMembers, soundscape } = req.body;
  if (!title || !topic || !hostId) {
    return res.status(400).json({ error: 'Title, topic, and hostId are required.' });
  }

  const newRoom = {
    title,
    topic,
    hostName: hostName || 'Anonymous Student',
    hostId,
    maxMembers: maxMembers || 6,
    members: [hostId],
    soundscape: soundscape || 'Library Rain',
    status: 'Active',
    createdAt: new Date().toISOString()
  };

  const created = db.insert('studyRooms', newRoom);
  
  if (req.io) {
    req.io.emit('study_room_created', created);
  }

  res.status(201).json(created);
});

// POST join / leave study room
router.post('/:id/toggle-join', (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: 'userId is required.' });
  }

  const room = db.getById('studyRooms', req.params.id);
  if (!room) {
    return res.status(404).json({ error: 'Study room not found.' });
  }

  let members = room.members || [];
  if (members.includes(userId)) {
    members = members.filter(id => id !== userId);
  } else {
    if (members.length >= room.maxMembers) {
      return res.status(400).json({ error: 'Room is already full.' });
    }
    members.push(userId);
  }

  const updated = db.update('studyRooms', room.id, { members });
  
  if (req.io) {
    req.io.emit('study_room_updated', updated);
  }

  res.json(updated);
});

module.exports = router;
