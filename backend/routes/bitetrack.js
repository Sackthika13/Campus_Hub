const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// Get cafeteria live queue statuses
router.get('/', (req, res) => {
  const queues = db.get('cafeteriaQueues');
  res.json(queues);
});

// Update or join cafeteria queue
router.post('/express-order', authenticateToken, (req, res) => {
  const { cafeId, itemOrdered } = req.body;
  const cafe = db.getById('cafeteriaQueues', cafeId);
  if (!cafe) {
    return res.status(404).json({ error: 'Cafeteria counter not found' });
  }

  // Increment queue length temporarily to simulate live orders
  const updatedQueue = db.update('cafeteriaQueues', cafeId, {
    queueLength: cafe.queueLength + 1,
    avgWaitMinutes: cafe.avgWaitMinutes + 1
  });

  res.status(201).json({
    message: `Express pre-order for '${itemOrdered}' placed!`,
    tokenNumber: `NX-${Math.floor(1000 + Math.random() * 9000)}`,
    counter: cafe.cafeName,
    estimatedWait: `${updatedQueue.avgWaitMinutes} mins`
  });
});

module.exports = router;
