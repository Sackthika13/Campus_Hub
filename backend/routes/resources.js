const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Get all resources
router.get('/', authenticateToken, (req, res) => {
  try {
    const list = db.get('resources');
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload resource link (simulated upload)
router.post('/', authenticateToken, (req, res) => {
  try {
    const { title, category, department, fileName, fileUrl } = req.body;

    if (!title || !category || !department || !fileName) {
      return res.status(400).json({ error: 'Title, category, department and file name are required.' });
    }

    const user = db.getById('users', req.user.id);
    const newResource = {
      title,
      category,
      department,
      fileName,
      fileUrl: fileUrl || '#',
      uploadedBy: req.user.id,
      uploaderName: user ? user.name : 'Unknown User',
      verified: req.user.role === 'Faculty' || req.user.role === 'Admin', // Auto-verify if uploaded by Faculty/Admin
      verifiedBy: (req.user.role === 'Faculty' || req.user.role === 'Admin') ? user.name : '',
      createdAt: new Date().toISOString()
    };

    const created = db.insert('resources', newResource);
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify resource (Faculty and Admins only)
router.post('/:id/verify', authenticateToken, authorizeRoles('Faculty', 'Admin'), (req, res) => {
  try {
    const resource = db.getById('resources', req.params.id);
    if (!resource) {
      return res.status(404).json({ error: 'Resource not found.' });
    }

    const verifier = db.getById('users', req.user.id);
    const updated = db.update('resources', req.params.id, {
      verified: true,
      verifiedBy: verifier ? verifier.name : 'Faculty Member'
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
