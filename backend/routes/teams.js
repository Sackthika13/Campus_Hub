const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// Get all teams
router.get('/', authenticateToken, (req, res) => {
  try {
    const list = db.get('teams');
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a new team finder post
router.post('/', authenticateToken, (req, res) => {
  try {
    const { title, projectDescription, skillsNeeded } = req.body;
    
    if (!title || !projectDescription || !skillsNeeded) {
      return res.status(400).json({ error: 'Title, project description, and skills needed are required.' });
    }

    const user = db.getById('users', req.user.id);
    const newTeam = {
      title,
      creatorId: req.user.id,
      creatorName: user ? user.name : 'Unknown User',
      projectDescription,
      skillsNeeded: Array.isArray(skillsNeeded) ? skillsNeeded : skillsNeeded.split(',').map(s => s.trim()),
      members: [req.user.id],
      status: 'Open',
      createdAt: new Date().toISOString()
    };

    const created = db.insert('teams', newTeam);
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Join team
router.post('/:id/join', authenticateToken, (req, res) => {
  try {
    const team = db.getById('teams', req.params.id);
    if (!team) {
      return res.status(404).json({ error: 'Team post not found.' });
    }

    if (team.members.includes(req.user.id)) {
      return res.status(400).json({ error: 'You are already a member of this team.' });
    }

    const updatedMembers = [...team.members, req.user.id];
    const updated = db.update('teams', req.params.id, { members: updatedMembers });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Leave team
router.post('/:id/leave', authenticateToken, (req, res) => {
  try {
    const team = db.getById('teams', req.params.id);
    if (!team) {
      return res.status(404).json({ error: 'Team post not found.' });
    }

    if (!team.members.includes(req.user.id)) {
      return res.status(400).json({ error: 'You are not a member of this team.' });
    }

    if (team.creatorId === req.user.id) {
      return res.status(400).json({ error: 'As the creator, you cannot leave the team. You can delete the post instead.' });
    }

    const updatedMembers = team.members.filter(mId => mId !== req.user.id);
    const updated = db.update('teams', req.params.id, { members: updatedMembers });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
