const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Get all clubs
router.get('/', authenticateToken, (req, res) => {
  try {
    const list = db.get('clubs');
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new club (Admins and Coordinators only)
router.post('/', authenticateToken, authorizeRoles('Admin', 'Club Coordinator'), (req, res) => {
  try {
    const { name, description } = req.body;
    
    if (!name || !description) {
      return res.status(400).json({ error: 'Club name and description are required.' });
    }

    const newClub = {
      name,
      coordinatorId: req.user.id,
      description,
      members: [req.user.id],
      events: []
    };

    const created = db.insert('clubs', newClub);
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Join a club
router.post('/:id/join', authenticateToken, (req, res) => {
  try {
    const club = db.getById('clubs', req.params.id);
    if (!club) {
      return res.status(404).json({ error: 'Club not found.' });
    }

    if (club.members.includes(req.user.id)) {
      return res.status(400).json({ error: 'You are already a member of this club.' });
    }

    const updatedMembers = [...club.members, req.user.id];
    const updated = db.update('clubs', req.params.id, { members: updatedMembers });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add club event (Club Coordinator or Admin)
router.post('/:id/events', authenticateToken, authorizeRoles('Club Coordinator', 'Admin'), (req, res) => {
  try {
    const { title, description, date, time, venue } = req.body;
    
    if (!title || !description || !date || !time || !venue) {
      return res.status(400).json({ error: 'All event details (title, description, date, time, venue) are required.' });
    }

    const club = db.getById('clubs', req.params.id);
    if (!club) {
      return res.status(404).json({ error: 'Club not found.' });
    }

    // Verify ownership if Club Coordinator
    if (req.user.role === 'Club Coordinator' && club.coordinatorId !== req.user.id) {
      return res.status(403).json({ error: 'You are not the coordinator of this club.' });
    }

    const newEvent = {
      id: 'ev' + Math.random().toString(36).substr(2, 9),
      title,
      description,
      date,
      time,
      venue,
      attendees: []
    };

    const updatedEvents = [...club.events, newEvent];
    const updated = db.update('clubs', req.params.id, { events: updatedEvents });
    res.status(201).json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Register for a club event
router.post('/:id/events/:eventId/register', authenticateToken, (req, res) => {
  try {
    const club = db.getById('clubs', req.params.id);
    if (!club) {
      return res.status(404).json({ error: 'Club not found.' });
    }

    const eventIndex = club.events.findIndex(ev => ev.id === req.params.eventId);
    if (eventIndex === -1) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    const event = club.events[eventIndex];
    if (event.attendees.includes(req.user.id)) {
      return res.status(400).json({ error: 'You are already registered for this event.' });
    }

    event.attendees.push(req.user.id);
    club.events[eventIndex] = event;

    const updated = db.update('clubs', req.params.id, { events: club.events });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
