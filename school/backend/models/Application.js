const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  childId: { type: mongoose.Schema.Types.ObjectId, ref: 'Child', required: true },
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected'], 
    default: 'pending' 
  },
  queueNumber: { type: Number },      // кезек нөмірі
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  comments: String,                    // бас тарту себебі немесе қосымша ақпарат
  documents: [{ type: String }],       // жүктелген құжаттар сілтемелері
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Application', applicationSchema);