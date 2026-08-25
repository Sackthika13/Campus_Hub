const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// Get all projects
router.get('/', authenticateToken, (req, res) => {
  try {
    const list = db.get('projects');
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Post a new project
router.post('/', authenticateToken, (req, res) => {
  try {
    const { title, description, category, githubUrl, liveUrl } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ error: 'Title, description, and category are required.' });
    }

    const user = db.getById('users', req.user.id);
    const newProject = {
      title,
      description,
      studentId: req.user.id,
      studentName: user ? user.name : 'Unknown Student',
      category,
      githubUrl: githubUrl || '',
      liveUrl: liveUrl || '',
      likes: [],
      comments: [],
      createdAt: new Date().toISOString()
    };

    const created = db.insert('projects', newProject);
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Like / unlike a project
router.post('/:id/like', authenticateToken, (req, res) => {
  try {
    const project = db.getById('projects', req.params.id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    let updatedLikes = [...project.likes];
    if (updatedLikes.includes(req.user.id)) {
      // Unlike
      updatedLikes = updatedLikes.filter(id => id !== req.user.id);
    } else {
      // Like
      updatedLikes.push(req.user.id);
    }

    const updated = db.update('projects', req.params.id, { likes: updatedLikes });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add comment to a project
router.post('/:id/comments', authenticateToken, (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Comment text is required.' });
    }

    const project = db.getById('projects', req.params.id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    const user = db.getById('users', req.user.id);
    const newComment = {
      id: 'cm' + Math.random().toString(36).substr(2, 9),
      userName: user ? user.name : 'Anonymous',
      text,
      createdAt: new Date().toISOString()
    };

    const updatedComments = [...project.comments, newComment];
    const updated = db.update('projects', req.params.id, { comments: updatedComments });
    res.status(201).json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
