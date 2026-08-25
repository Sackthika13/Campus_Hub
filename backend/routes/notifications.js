const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// Get all notifications for logged-in user
router.get('/', authenticateToken, (req, res) => {
  try {
    const list = db.find('notifications', n => n.userId === req.user.id);
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark notification as read
router.post('/:id/read', authenticateToken, (req, res) => {
  try {
    const notif = db.getById('notifications', req.params.id);
    if (!notif) {
      return res.status(404).json({ error: 'Notification not found.' });
    }

    if (notif.userId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized.' });
    }

    const updated = db.update('notifications', req.params.id, { read: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create notification helper (useful inside socket trigger or other routes)
router.post('/create-system-notification', authenticateToken, (req, res) => {
  try {
    const { title, message, userId } = req.body;
    if (!title || !message || !userId) {
      return res.status(400).json({ error: 'Title, message, and userId are required.' });
    }

    const newNotif = {
      userId,
      title,
      message,
      read: false,
      createdAt: new Date().toISOString()
    };

    const created = db.insert('notifications', newNotif);
    
    // In server.js we can tap into socket instances, but for now we just return the DB entry.
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
