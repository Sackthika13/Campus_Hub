const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// Get all discussion threads
router.get('/', authenticateToken, (req, res) => {
  try {
    const list = db.get('discussions');
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new discussion thread
router.post('/', authenticateToken, (req, res) => {
  try {
    const { title, category, content } = req.body;

    if (!title || !category || !content) {
      return res.status(400).json({ error: 'Title, category, and content are required.' });
    }

    const user = db.getById('users', req.user.id);
    const newDiscussion = {
      title,
      category,
      authorId: req.user.id,
      authorName: user ? user.name : 'Unknown User',
      content,
      replies: [],
      createdAt: new Date().toISOString()
    };

    const created = db.insert('discussions', newDiscussion);
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reply to a thread
router.post('/:id/replies', authenticateToken, (req, res) => {
  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ error: 'Reply content is required.' });
    }

    const discussion = db.getById('discussions', req.params.id);
    if (!discussion) {
      return res.status(404).json({ error: 'Discussion thread not found.' });
    }

    const user = db.getById('users', req.user.id);
    const newReply = {
      id: 'rp' + Math.random().toString(36).substr(2, 9),
      authorName: user ? user.name : 'Unknown User',
      content,
      createdAt: new Date().toISOString()
    };

    const updatedReplies = [...discussion.replies, newReply];
    const updated = db.update('discussions', req.params.id, { replies: updatedReplies });
    res.status(201).json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
