const express = require('express');
const router = express.Router();
const multer = require('multer');
const { User, Scan } = require('./db');
const { analyzeSkin } = require('./aiService');

// ── Setup file upload (stores in memory, not on disk) ─────────
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files allowed'), false);
  },
});


// ═══════════════════════════════════════════════
// USERS
// ═══════════════════════════════════════════════

// POST /api/users — create a new user
router.post('/users', async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    // If email given, check if user already exists
    if (email) {
      const existing = await User.findOne({ email });
      if (existing) {
        return res.json({ user: existing, isNew: false });
      }
    }

    // Create new user
    const user = await User.create({ name, email: email || undefined });
    res.status(201).json({ user, isNew: true });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create user' });
  }
});


// GET /api/users/:id — get one user by their ID
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const scans = await Scan.find({ user_id: req.params.id })
      .select('-image_base64') // don't send the image back, too large
      .sort({ createdAt: -1 });

    res.json({ user, scans });

  } catch (err) {
    res.status(500).json({ error: 'Failed to get user' });
  }
});


// ═══════════════════════════════════════════════
// SCANS
// ═══════════════════════════════════════════════

// POST /api/scans — upload photo and run AI analysis
router.post('/scans', upload.single('image'), async (req, res) => {
  try {
    const { user_id } = req.body;

    // Check we have everything we need
    if (!user_id) {
      return res.status(400).json({ error: 'user_id is required' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Image is required' });
    }

    // Check user exists in database
    const user = await User.findById(user_id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Convert image to base64 string (what Claude needs)
    const imageBase64 = req.file.buffer.toString('base64');

    // Send to Claude AI for analysis
    const { success, analysis, error: aiError } = await analyzeSkin(
      imageBase64,
      req.file.mimetype
    );

    if (!success) {
      return res.status(500).json({ error: aiError || 'AI analysis failed' });
    }

    // Save everything to MongoDB
    const scan = await Scan.create({
      user_id,
      image_base64:         imageBase64,
      skin_score:           analysis.skin_score,
      skin_type:            analysis.skin_type,
      hydration_level:      analysis.hydration_level,
      texture:              analysis.texture,
      conditions:           analysis.conditions           || [],
      morning_routine:      analysis.morning_routine      || [],
      evening_routine:      analysis.evening_routine      || [],
      lifestyle_tips:       analysis.lifestyle_tips       || [],
      key_insight:          analysis.key_insight,
      doctor_alert:         analysis.doctor_alert         || false,
      doctor_alert_reason:  analysis.doctor_alert_reason  || null,
      ingredients_to_use:   analysis.ingredients_to_use   || [],
      ingredients_to_avoid: analysis.ingredients_to_avoid || [],
    });

    res.status(201).json({ scan });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Failed to create scan' });
  }
});


// GET /api/scans/:id — get one scan by its ID
router.get('/scans/:id', async (req, res) => {
  try {
    const scan = await Scan.findById(req.params.id);

    if (!scan) {
      return res.status(404).json({ error: 'Scan not found' });
    }

    res.json({ scan });

  } catch (err) {
    res.status(500).json({ error: 'Failed to get scan' });
  }
});


// GET /api/users/:id/scans — get all scans for a user
router.get('/users/:id/scans', async (req, res) => {
  try {
    const scans = await Scan.find({ user_id: req.params.id })
      .select('-image_base64 -morning_routine -evening_routine -lifestyle_tips')
      .sort({ createdAt: -1 })
      .limit(30);

    res.json({ scans });

  } catch (err) {
    res.status(500).json({ error: 'Failed to get scans' });
  }
});


// GET /api/users/:id/trend — get skin score over time
router.get('/users/:id/trend', async (req, res) => {
  try {
    const trend = await Scan.find({ user_id: req.params.id })
      .select('skin_score skin_type hydration_level createdAt')
      .sort({ createdAt: 1 })
      .limit(30);

    res.json({ trend });

  } catch (err) {
    res.status(500).json({ error: 'Failed to get trend' });
  }
});


module.exports = router;