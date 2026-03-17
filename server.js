const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Маршруттарды импорттау
const authRoutes = require('./routes/auth');
const schoolRoutes = require('./routes/schools');
const applicationRoutes = require('./routes/applications');
const uploadRoutes = require('./routes/upload');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API маршруттарын тіркеу
app.use('/api/auth', authRoutes);
app.use('/api/schools', schoolRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/upload', uploadRoutes);

// MongoDB-ға қосылу
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB қосылды'))
  .catch(err => console.log('MongoDB қосылу қатесі:', err));

// Серверді іске қосу
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Сервер ${PORT} портында жұмыс істеп тұр`);
});