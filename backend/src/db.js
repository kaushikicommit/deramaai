const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/dermaai';

const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected:', MONGODB_URI);
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    console.error('   Make sure MongoDB is running.');
    process.exit(1);
  }
};

// ── User Schema ──────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  email:     { type: String, sparse: true },
  skin_type: String,
}, { timestamps: true });

// ── Scan Schema ──────────────────────────────────────────────
const scanSchema = new mongoose.Schema({
  user_id:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  image_base64:       String,
  skin_score:         { type: Number, min: 0, max: 100 },
  skin_type:          String,
  hydration_level:    String,
  texture:            String,
  conditions:         [
    {
      name:        String,
      severity:    { type: String, enum: ['mild', 'moderate', 'severe'] },
      location:    String,
      description: String,
    }
  ],
  morning_routine:    [mongoose.Schema.Types.Mixed],
  evening_routine:    [mongoose.Schema.Types.Mixed],
  lifestyle_tips:     [mongoose.Schema.Types.Mixed],
  key_insight:        String,
  doctor_alert:       { type: Boolean, default: false },
  doctor_alert_reason: String,
  ingredients_to_use:   [String],
  ingredients_to_avoid: [String],
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Scan = mongoose.model('Scan', scanSchema);

module.exports = { connectDB, User, Scan };