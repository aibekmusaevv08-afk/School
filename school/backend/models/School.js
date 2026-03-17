const mongoose = require('mongoose');

const schoolSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  district: { type: String },  // ауданы
  rating: { type: Number, default: 0 },
  totalSeats: { type: Number, required: true },
  availableSeats: { type: Number, required: true },
  coordinates: {               // картаға арналған координаттар
    lat: Number,
    lng: Number
  },
  phone: String,
  email: String,
  website: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('School', schoolSchema);