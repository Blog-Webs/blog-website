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

// GET /api/mystudy/public/:username — strictly whitelisted public profile read-only endpoint.
// Never exposes notes, files, Drive, reminders, email, or any private data.
router.get('/public/:username', async (req, res) => {
  try {
    const uname = String(req.params.username || '').trim().toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(uname)) {
      return res.status(404).json({ message: 'Profile not found.' });
    }

    const doc = await MyStudyState.findOne({
      'state.profile.username': uname,
      'state.profile.isPublic': true,
    }).lean();

    if (!doc || !doc.state?.profile) {
      return res.status(404).json({ message: 'Profile not found or private.' });
    }

    const s = doc.state;
    const p = s.profile;
    const fields = p.publicFields || {};
    const payload = {
      username: p.username,
      allowIndexing: Boolean(p.allowIndexing),
      joinedAt: p.joinedAt || doc.createdAt,
      publicFields: {
        avatar: fields.avatar !== false,
        name: fields.name !== false,
        bio: fields.bio !== false,
        badges: fields.badges !== false,
        heatmap: fields.heatmap !== false,
        courses: fields.courses !== false,
      },
    };

    if (payload.publicFields.name) payload.displayName = p.displayName || p.username;
    if (payload.publicFields.bio) {
      payload.bio = p.bio || '';
      payload.location = p.location || '';
      payload.links = p.links || {};
    }
    if (payload.publicFields.avatar) {
      payload.avatarType = p.avatarType || 'preset';
      payload.avatarPreset = p.avatarPreset || 'panda';
      payload.avatarDataUrl = p.avatarDataUrl || '';
    }
    if (payload.publicFields.badges) {
      payload.pinnedBadgeIds = Array.isArray(p.pinnedBadgeIds) ? p.pinnedBadgeIds.slice(0, 3) : [];
      payload.badgeUnlockDates = s.badgeUnlockDates || {};
      payload.totalSessions = Array.isArray(s.studySessions) ? s.studySessions.length : 0;
      payload.topicsCompleted = Array.isArray(s.topics)
        ? s.topics.filter((t) => t.status === 'done').length
        : 0;
      payload.totalReviews = Array.isArray(s.reviews) ? s.reviews.length : 0;
    }
    if (payload.publicFields.heatmap) {
      const minutesByDay = {};
      for (const sess of s.studySessions || []) {
        if (sess.date) {
          minutesByDay[sess.date] = (minutesByDay[sess.date] || 0) + (Number(sess.minutes) || 0);
        }
      }
      payload.minutesByDay = minutesByDay;
    }
    if (payload.publicFields.courses) {
      payload.courses = (s.courses || []).map((c) => {
        const ct = (s.topics || []).filter((t) => t.courseId === c.id);
        return {
          id: c.id,
          title: c.title,
          emoji: c.emoji,
          color: c.color,
          totalTopics: ct.length,
          doneTopics: ct.filter((t) => t.status === 'done').length,
        };
      });
    }

    return res.json(payload);
  } catch {
    return res.status(500).json({ message: 'Failed to load public profile.' });
  }
});

module.exports = router;
