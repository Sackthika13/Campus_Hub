const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// Get all opportunities with filters
router.get('/', authenticateToken, (req, res) => {
  try {
    let list = db.get('opportunities');
    const { type, department, search } = req.query;

    if (type) {
      list = list.filter(op => op.type === type);
    }
    if (department) {
      list = list.filter(op => op.department.toLowerCase().includes(department.toLowerCase()) || op.department === 'All Departments');
    }
    if (search) {
      list = list.filter(op => 
        op.title.toLowerCase().includes(search.toLowerCase()) || 
        op.company.toLowerCase().includes(search.toLowerCase()) ||
        op.description.toLowerCase().includes(search.toLowerCase())
      );
    }

    res.json(list);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new opportunity
router.post('/', authenticateToken, (req, res) => {
  try {
    const { title, type, company, department, yearRequirement, description, link } = req.body;
    
    if (!title || !type || !company || !description) {
      return res.status(400).json({ error: 'Title, type, company and description are required.' });
    }

    const newOp = {
      title,
      type,
      company,
      department: department || 'All Departments',
      yearRequirement: yearRequirement || 'All Years',
      description,
      link: link || '',
      postedBy: req.user.id,
      createdAt: new Date().toISOString()
    };

    const created = db.insert('opportunities', newOp);
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
