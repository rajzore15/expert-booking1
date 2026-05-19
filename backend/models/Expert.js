const mongoose = require('mongoose');

const timeSlotSchema = new mongoose.Schema({
  date: { type: String, required: true },      // "YYYY-MM-DD"
  time: { type: String, required: true },      // "10:00 AM"
  isBooked: { type: Boolean, default: false }
});

const expertSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    enum: ['Technology', 'Business', 'Design', 'Marketing', 'Finance', 'Health', 'Education', 'Legal']
  },
  experience: { type: Number, required: true },   // years
  rating: { type: Number, default: 4.0, min: 1, max: 5 },
  bio: { type: String, default: '' },
  avatar: { type: String, default: '' },
  specialization: { type: String, default: '' },
  hourlyRate: { type: Number, default: 100 },
  availableSlots: [timeSlotSchema]
}, { timestamps: true });

expertSchema.index({ name: 'text' });
expertSchema.index({ category: 1 });

module.exports = mongoose.model('Expert', expertSchema);
