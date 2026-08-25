const express = require('express');
const router = express.Router();
const db = require('../db');

// GET passes for a user
router.get('/user/:userId', (req, res) => {
  const passes = db.find('eventPasses', p => p.userId === req.params.userId);
  res.json(passes);
});

// POST generate or fetch pass for user & event
router.post('/generate', (req, res) => {
  const { eventId, clubId, userId, eventTitle, date, time, venue } = req.body;
  if (!eventId || !userId) {
    return res.status(400).json({ error: 'eventId and userId are required.' });
  }

  // Check if pass already exists
  let pass = db.findOne('eventPasses', p => p.eventId === eventId && p.userId === userId);
  if (pass) {
    return res.json(pass);
  }

  const user = db.getById('users', userId);
  const randomSeat = String.fromCharCode(65 + Math.floor(Math.random() * 8)) + '-' + (Math.floor(Math.random() * 40) + 1);
  const passCode = `UNIPASS-${Math.random().toString(36).substring(2, 7).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const newPass = {
    eventId,
    clubId: clubId || 'c1',
    userId,
    userName: user ? user.name : 'Attendee',
    userEmail: user ? user.email : 'student@campus.edu',
    eventTitle: eventTitle || 'Campus Club Event',
    date: date || 'Upcoming Date',
    time: time || 'TBA',
    venue: venue || 'Campus Main Hall',
    seatNumber: randomSeat,
    passCode,
    status: 'VALID',
    checkedIn: false,
    createdAt: new Date().toISOString()
  };

  const created = db.insert('eventPasses', newPass);
  res.status(201).json(created);
});

// POST check-in / validate pass (for coordinators)
router.post('/validate-pass', (req, res) => {
  const { passCode } = req.body;
  if (!passCode) {
    return res.status(400).json({ error: 'passCode is required.' });
  }

  const pass = db.findOne('eventPasses', p => p.passCode.toUpperCase() === passCode.toUpperCase());
  if (!pass) {
    return res.status(404).json({ error: 'Invalid ticket pass code.' });
  }

  if (pass.checkedIn) {
    return res.status(400).json({ error: 'Pass has already been checked-in!', pass });
  }

  const updated = db.update('eventPasses', pass.id, { checkedIn: true });
  res.json({ message: 'Ticket validated successfully! Check-in confirmed.', pass: updated });
});

module.exports = router;
