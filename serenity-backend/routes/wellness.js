const router  = require('express').Router();
const protect = require('../middleware/auth');
const Entry   = require('../models/WellnessEntry');

// Burnout score formula (0–100, higher = more burned out)
function calcBurnoutScore(data) {
  let score = 0;

  // Sleep: 8hrs = 0 pts, 4hrs = 40 pts
  score += Math.max(0, (8 - data.sleepHours) * 10);

  // Study: >8hrs adds stress
  if (data.studyHours > 8) score += (data.studyHours - 8) * 5;

  // Mood mapping
  const moodMap = { happy: 0, neutral: 10, sad: 20, stressed: 30, very_stressed: 40 };
  score += moodMap[data.mood] || 10;

  // Stress level (1–10)
  score += data.stressLevel * 3;

  // Academic pressure (1–10)
  score += data.academicPressure * 2;

  // Penalize low water intake
  if (data.waterIntake < 4) score += 5;

  // Reward exercise
  if (data.exerciseMinutes >= 30) score -= 10;

  // Penalize high screen time (>6hrs)
  if (data.screenTime > 6) score += (data.screenTime - 6) * 3;

  return Math.min(100, Math.max(0, Math.round(score)));
}

// POST /api/wellness/checkin
router.post('/checkin', protect, async (req, res) => {
  try {
    const burnoutScore = calcBurnoutScore(req.body);
    const entry = await Entry.create({
      userId: req.user.id,
      ...req.body,
      burnoutScore
    });
    res.json({ entry, burnoutScore });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// GET /api/wellness/trend — last 7 days for dashboard chart
router.get('/trend', protect, async (req, res) => {
  try {
    const entries = await Entry.find({ userId: req.user.id })
      .sort({ date: -1 })
      .limit(7)
      .select('date burnoutScore sleepHours studyHours mood');

    res.json(entries.reverse());
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// GET /api/wellness/monthly — last 30 days
router.get('/monthly', protect, async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const entries = await Entry.find({
      userId: req.user.id,
      date: { $gte: thirtyDaysAgo }
    }).sort({ date: 1 }).select('date burnoutScore');

    res.json(entries);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// GET /api/wellness/today
router.get('/today', protect, async (req, res) => {
  try {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const end   = new Date(); end.setHours(23, 59, 59, 999);

    const entry = await Entry.findOne({
      userId: req.user.id,
      date: { $gte: start, $lte: end }
    });

    res.json(entry || null);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

module.exports = router;