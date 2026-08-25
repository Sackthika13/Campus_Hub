const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// Get all lost & found items
router.get('/', authenticateToken, (req, res) => {
  try {
    const list = db.get('lostfound');
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new report
router.post('/', authenticateToken, (req, res) => {
  try {
    const { title, type, location, date, photo, contactInfo } = req.body;

    if (!title || !type || !location || !date || !contactInfo) {
      return res.status(400).json({ error: 'Title, type (Lost/Found), location, date, and contact info are required.' });
    }

    const user = db.getById('users', req.user.id);
    const newReport = {
      title,
      type,
      location,
      date,
      photo: photo || '',
      contactInfo,
      reportedBy: req.user.id,
      reportedByName: user ? user.name : 'Unknown User',
      resolved: false
    };

    const created = db.insert('lostfound', newReport);
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Resolve item status
router.post('/:id/resolve', authenticateToken, (req, res) => {
  try {
    const report = db.getById('lostfound', req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Lost & Found entry not found.' });
    }

    // Only creator or Admin can resolve
    if (report.reportedBy !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Unauthorized to resolve this item.' });
    }

    const updated = db.update('lostfound', req.params.id, { resolved: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
