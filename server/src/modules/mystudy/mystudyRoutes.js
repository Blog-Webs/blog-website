const express = require('express');
const { requireAuth } = require('../../middleware/auth');
const MyStudyState = require('./MyStudyState');

const router = express.Router();

// GET /api/mystudy/state — fetch authenticated user's synced MyStudy workspace
router.get('/state', requireAuth, async (req, res) => {
  try {
    const doc = await MyStudyState.findOne({ userId: req.user._id }).lean();
    if (!doc) {
      return res.json({ state: null, updatedAt: null });
    }
    return res.json({
      state: doc.state,
      updatedAt: doc.clientUpdatedAt || doc.updatedAt || null,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load MyStudy cloud state.' });
  }
});

// PUT /api/mystudy/state — upsert authenticated user's synced MyStudy workspace
router.put('/state', requireAuth, async (req, res) => {
  try {
    const { state, updatedAt } = req.body || {};
    if (!state || typeof state !== 'object' || Array.isArray(state)) {
      return res.status(400).json({ message: 'Invalid state payload.' });
    }

    const clientDate = updatedAt ? new Date(updatedAt) : new Date();
    const validDate = Number.isNaN(clientDate.getTime()) ? new Date() : clientDate;

    const doc = await MyStudyState.findOneAndUpdate(
      { userId: req.user._id },
      {
        $set: {
          state,
          clientUpdatedAt: validDate,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();

    return res.json({
      ok: true,
      updatedAt: doc.clientUpdatedAt || doc.updatedAt,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to save MyStudy cloud state.' });
  }
});

module.exports = router;
