const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user'); // Модель файлының атын тексеріңіз: user.js ме, User.js ме?
const router = express.Router();

// Тіркелу
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, phone, role } = req.body;
    // Парольді хэштеу
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      email,
      password: hashedPassword,
      name,
      phone,
      role: role || 'parent'
    });
    await user.save();
    res.status(201).json({ message: 'Пайдаланушы сәтті тіркелді' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Кіру (түзетілген)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Пайдаланушы табылмады' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Құпия сөз дұрыс емес' });
    }

    // JWT токен құру
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Жауап қайтару (осы жетіспей тұрған)
    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Сервер қатесі: ' + err.message });
  }
});

module.exports = router;