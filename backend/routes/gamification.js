const express = require('express');
const router = express.Router();
const db = require('../db');

// GET leaderboard & top users
router.get('/leaderboard', (req, res) => {
  const leaderboard = db.get('leaderboard');
  // Sort by XP descending
  leaderboard.sort((a, b) => (b.xp || 0) - (a.xp || 0));
  res.json(leaderboard);
});

// GET user stats & quests
router.get('/user-stats/:userId', (req, res) => {
  const { userId } = req.params;
  let userStat = db.findOne('leaderboard', u => u.userId === userId);
  
  if (!userStat) {
    const userObj = db.getById('users', userId);
    userStat = {
      userId,
      name: userObj ? userObj.name : 'Campus Scholar',
      department: userObj ? userObj.department : 'General',
      xp: 250,
      level: 2,
      title: 'Initiate Scholar',
      badges: ['Campus Novice'],
      streakDays: 1
    };
    db.insert('leaderboard', userStat);
  }

  const quests = db.get('quests');
  res.json({
    stats: userStat,
    quests
  });
});

// POST claim quest XP
router.post('/claim-quest', (req, res) => {
  const { userId, questId } = req.body;
  if (!userId || !questId) {
    return res.status(400).json({ error: 'userId and questId are required.' });
  }

  const quest = db.getById('quests', questId);
  if (!quest) {
    return res.status(404).json({ error: 'Quest not found.' });
  }

  const completedBy = quest.completedBy || [];
  if (completedBy.includes(userId)) {
    return res.status(400).json({ error: 'Quest reward already claimed.' });
  }

  completedBy.push(userId);
  db.update('quests', questId, { completedBy });

  // Update user XP
  let userStat = db.findOne('leaderboard', u => u.userId === userId);
  if (!userStat) {
    const userObj = db.getById('users', userId);
    userStat = {
      userId,
      name: userObj ? userObj.name : 'Campus Scholar',
      department: userObj ? userObj.department : 'General',
      xp: 0,
      level: 1,
      title: 'Initiate Scholar',
      badges: ['Campus Novice'],
      streakDays: 1
    };
  }

  const newXp = (userStat.xp || 0) + quest.xpReward;
  const newLevel = Math.floor(newXp / 300) + 1;

  const updatedStat = db.update('leaderboard', userStat.id || userStat.userId, {
    xp: newXp,
    level: newLevel
  });

  res.json({
    message: `Claimed ${quest.xpReward} XP!`,
    stats: updatedStat,
    quest
  });
});

module.exports = router;
