const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// Get student's academic course performance
router.get('/', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const userCourses = db.find('gradePulse', item => item.userId === userId);
  
  // Calculate average attendance & projected CGPA estimate
  let totalCredits = 0;
  let weightedMarksSum = 0;
  let totalAttended = 0;
  let totalClassesAll = 0;

  userCourses.forEach(course => {
    totalCredits += course.credits;
    weightedMarksSum += course.currentMarks * course.credits;
    totalAttended += course.attendedClasses;
    totalClassesAll += course.totalClasses;
  });

  const avgMarks = totalCredits > 0 ? (weightedMarksSum / totalCredits).toFixed(1) : "0.0";
  const overallAttendance = totalClassesAll > 0 ? Math.round((totalAttended / totalClassesAll) * 100) : 100;
  
  // Convert 100-mark average to approximate 10-point GPA scale
  const estimatedGPA = totalCredits > 0 ? ((weightedMarksSum / totalCredits) / 10).toFixed(2) : "0.00";

  res.json({
    courses: userCourses,
    summary: {
      totalCourses: userCourses.length,
      totalCredits,
      avgMarks: parseFloat(avgMarks),
      estimatedGPA: parseFloat(estimatedGPA),
      overallAttendance
    }
  });
});

// Add new course record
router.post('/', authenticateToken, (req, res) => {
  const { courseCode, courseName, credits, targetGrade, currentMarks, totalClasses, attendedClasses } = req.body;
  if (!courseCode || !courseName) {
    return res.status(400).json({ error: 'Course code and name are required.' });
  }

  const attPercent = totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 100;

  const newCourse = {
    userId: req.user.id,
    courseCode,
    courseName,
    credits: Number(credits) || 3,
    targetGrade: targetGrade || 'A',
    currentMarks: Number(currentMarks) || 85,
    attendancePercentage: attPercent,
    totalClasses: Number(totalClasses) || 30,
    attendedClasses: Number(attendedClasses) || 27
  };

  const created = db.insert('gradePulse', newCourse);
  res.status(201).json(created);
});

// Update attendance count
router.patch('/:id/attendance', authenticateToken, (req, res) => {
  const { attended } = req.body;
  const course = db.getById('gradePulse', req.params.id);
  if (!course) {
    return res.status(404).json({ error: 'Course record not found' });
  }

  const newAttended = attended ? course.attendedClasses + 1 : course.attendedClasses;
  const newTotal = course.totalClasses + 1;
  const attPercent = Math.round((newAttended / newTotal) * 100);

  const updated = db.update('gradePulse', req.params.id, {
    attendedClasses: newAttended,
    totalClasses: newTotal,
    attendancePercentage: attPercent
  });

  res.json(updated);
});

module.exports = router;
