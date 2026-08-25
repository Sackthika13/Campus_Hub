const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// Get all market items
router.get('/', (req, res) => {
  const items = db.get('marketItems');
  res.json(items);
});

// Post a new market item / skill swap
router.post('/', authenticateToken, (req, res) => {
  const { title, category, price, condition, description, type } = req.body;
  if (!title || !category || !description) {
    return res.status(400).json({ error: 'Title, category, and description are required.' });
  }

  const newItem = {
    title,
    category,
    price: Number(price) || 0,
    sellerId: req.user.id,
    sellerName: req.user.name,
    sellerContact: req.user.email,
    condition: condition || 'Good',
    description,
    type: type || 'Sale',
    createdAt: new Date().toISOString()
  };

  const created = db.insert('marketItems', newItem);
  res.status(201).json(created);
});

// Delete a market item
router.delete('/:id', authenticateToken, (req, res) => {
  const item = db.getById('marketItems', req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Market listing not found' });
  }
  if (item.sellerId !== req.user.id && req.user.role !== 'Admin') {
    return res.status(403).json({ error: 'Not authorized to delete this listing' });
  }

  db.delete('marketItems', req.params.id);
  res.json({ message: 'Listing removed successfully' });
});

module.exports = router;
