const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// Get all achievements
router.get('/', authenticateToken, (req, res) => {
  try {
    const list = db.get('achievements');
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new achievement post
router.post('/', authenticateToken, (req, res) => {
  try {
    const { title, studentName, description, category, date } = req.body;

    if (!title || !studentName || !description || !category) {
      return res.status(400).json({ error: 'Title, student name, description, and category are required.' });
    }

    const newAchievement = {
      title,
      studentName,
      description,
      category,
      date: date || new Date().toISOString().split('T')[0],
      postedBy: req.user.id
    };

    const created = db.insert('achievements', newAchievement);
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
