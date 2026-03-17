const express = require('express');
const Application = require('../models/Application');
const Child = require('../models/Child');
const School = require('../models/School');
const User = require('../models/user');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const router = express.Router();

// Ата-ана: өз өтінімдерін көру
router.get('/my', authMiddleware, async (req, res) => {
  try {
    // Ата-ананың барлық балаларының ID-ін табу
    const children = await Child.find({ parentId: req.user.userId }).select('_id');
    const childIds = children.map(c => c._id);
    
    const applications = await Application.find({ childId: { $in: childIds } })
      .populate('schoolId')
      .populate('childId');
    
    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Ата-ана: жаңа өтінім жіберу
router.post('/', authMiddleware, roleMiddleware(['parent']), async (req, res) => {
  try {
    const { childId, schoolId, documents } = req.body;

    // Баланың ата-анаға тиесілігін тексеру
    const child = await Child.findOne({ _id: childId, parentId: req.user.userId });
    if (!child) {
      return res.status(403).json({ error: 'Бала табылмады немесе сіздің балаңыз емес' });
    }

    // Мектепте бос орын бар ма?
    const school = await School.findById(schoolId);
    if (!school || school.availableSeats <= 0) {
      return res.status(400).json({ error: 'Мектепте бос орын жоқ' });
    }

    // Кезек нөмірін анықтау (соңғы өтінімнің нөмірі +1)
    const lastApp = await Application.findOne({ schoolId }).sort('-queueNumber');
    const queueNumber = lastApp ? lastApp.queueNumber + 1 : 1;

    const application = new Application({
      childId,
      schoolId,
      documents,
      queueNumber
    });
    await application.save();

    // Мектептегі бос орынды азайту
    school.availableSeats -= 1;
    await school.save();

    res.status(201).json(application);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Мектеп әкімшісі: өз мектебінің өтінімдерін көру
router.get('/school', authMiddleware, roleMiddleware(['school_admin']), async (req, res) => {
  try {
    const admin = await User.findById(req.user.userId);
    if (!admin.schoolId) {
      return res.status(400).json({ error: 'Сізге мектеп бекітілмеген' });
    }

    const applications = await Application.find({ schoolId: admin.schoolId })
      .populate('childId')
      .populate('schoolId');
    
    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Өтінім статусын өзгерту (қабылдау/қабылдамау)
router.patch('/:id', authMiddleware, roleMiddleware(['school_admin', 'super_admin']), async (req, res) => {
  try {
    const { status, comments } = req.body;
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ error: 'Өтінім табылмады' });

    // Егер school_admin болса, тек өз мектебінің өтінімін өзгерте алады
    if (req.user.role === 'school_admin') {
      const admin = await User.findById(req.user.userId);
      if (application.schoolId.toString() !== admin.schoolId.toString()) {
        return res.status(403).json({ error: 'Басқа мектептің өтінімін өзгертуге рұқсат жоқ' });
      }
    }

    application.status = status;
    application.comments = comments;
    application.reviewedBy = req.user.userId;
    await application.save();

    res.json(application);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;