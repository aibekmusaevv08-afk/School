const mongoose = require('mongoose');

const childSchema = new mongoose.Schema({
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fullName: { type: String, required: true },
  birthDate: { type: Date, required: true },
  iin: { type: String, required: true, unique: true }, // ЖСН
  address: { type: String, required: true },
  documents: [{
    name: String,
    url: String,        // Cloudinary сілтемесі
    uploadedAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Child', childSchema);