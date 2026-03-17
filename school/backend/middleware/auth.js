const jwt = require('jsonwebtoken');

// Аутентификация тексеру
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Токен жоқ, кіру қажет' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;  // { userId, role }
    next();
  } catch (err) {
    res.status(401).json({ error: 'Жарамсыз токен' });
  }
};

// Рөлдерге негізделген рұқсат
const roleMiddleware = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Бұл әрекетке рұқсатыңыз жоқ' });
    }
    next();
  };
};

module.exports = { authMiddleware, roleMiddleware };