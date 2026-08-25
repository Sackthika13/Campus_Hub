const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');

// Register a new user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, department, year, skills, clubName } = req.body;
    
    // Check if user exists
    const existingUser = db.findOne('users', u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = {
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || 'Student',
      department,
      year: role === 'Student' ? year : undefined,
      clubName: role === 'Club Coordinator' ? clubName : undefined,
      skills: skills || [],
      certificates: [],
      attendance: role === 'Student' ? 75 + Math.floor(Math.random() * 20) : undefined,
      completedAssignments: role === 'Student' ? 10 : undefined,
      totalAssignments: role === 'Student' ? 12 : undefined
    };

    const created = db.insert('users', newUser);
    
    // Create token
    const token = jwt.sign({ id: created.id, email: created.email, role: created.role }, JWT_SECRET, { expiresIn: '7d' });

    // Remove password hash from response
    const { password: _, ...userWithoutPassword } = created;
    res.status(201).json({ token, user: userWithoutPassword });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed: ' + error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = db.findOne('users', u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    
    const { password: _, ...userWithoutPassword } = user;
    res.json({ token, user: userWithoutPassword });
  } catch (error) {
    res.status(500).json({ error: 'Login failed: ' + error.message });
  }
});

// Get current user profile
router.get('/me', authenticateToken, (req, res) => {
  const user = db.getById('users', req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  const { password: _, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
});

// Get all users (useful for choosing teammates or directory listing)
router.get('/users', authenticateToken, (req, res) => {
  const users = db.get('users').map(u => {
    const { password: _, ...userWithoutPassword } = u;
    return userWithoutPassword;
  });
  res.json(users);
});

// Update user profile (name, skills)
router.put('/profile', authenticateToken, (req, res) => {
  try {
    const { name, skills } = req.body;
    const allowedUpdates = {};

    if (name && typeof name === 'string' && name.trim()) {
      allowedUpdates.name = name.trim();
    }
    if (Array.isArray(skills)) {
      allowedUpdates.skills = skills.filter(s => typeof s === 'string' && s.trim()).map(s => s.trim());
    }

    if (Object.keys(allowedUpdates).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update.' });
    }

    const updated = db.update('users', req.user.id, allowedUpdates);
    if (!updated) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const { password: _, ...userWithoutPassword } = updated;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ error: 'Profile update failed: ' + error.message });
  }
});

module.exports = router;
