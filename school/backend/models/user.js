const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['parent', 'school_admin', 'super_admin'], 
    default: 'parent' 
  },
  phone: { type: String },
  name: { type: String },
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School' }, // тек мектеп әкімшісіне
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);