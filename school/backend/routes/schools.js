const express = require('express');
const School = require('../models/School');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const router = express.Router();

// Барлық мектептерді алу (фильтрлермен)
router.get('/', async (req, res) => {
  try {
    const { district, minRating, hasSeats } = req.query;
    let filter = {};
    if (district) filter.district = district;
    if (minRating) filter.rating = { $gte: parseInt(minRating) };
    if (hasSeats === 'true') filter.availableSeats = { $gt: 0 };

    const schools = await School.find(filter);
    res.json(schools);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Мектеп детальдары
router.get('/:id', async (req, res) => {
  try {
    const school = await School.findById(req.params.id);
    if (!school) return res.status(404).json({ error: 'Мектеп табылмады' });
    res.json(school);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Тек super_admin: жаңа мектеп қосу
router.post('/', authMiddleware, roleMiddleware(['super_admin']), async (req, res) => {
  try {
    const school = new School(req.body);
    await school.save();
    res.status(201).json(school);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Мектепті жаңарту (тек super_admin)
router.put('/:id', authMiddleware, roleMiddleware(['super_admin']), async (req, res) => {
  try {
    const school = await School.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(school);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Мектепті жою (тек super_admin)
router.delete('/:id', authMiddleware, roleMiddleware(['super_admin']), async (req, res) => {
  try {
    await School.findByIdAndDelete(req.params.id);
    res.json({ message: 'Мектеп жойылды' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;