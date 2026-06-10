const router = require('express').Router();
const auth = require('../middleware/auth');
const Tag = require('../models/Tag');

function serialize(tag) {
  return {
    id: tag._id.toString(),
    name: tag.name,
    color: tag.color,
  };
}

router.get('/', auth, async (req, res) => {
  try {
    const tags = await Tag.find({ userId: req.userId }).sort({ createdAt: 1 });
    res.json(tags.map(serialize));
  } catch (err) {
    console.error('GET /tags error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { name, color } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: 'Name is required' });
    if (!color) return res.status(400).json({ message: 'Color is required' });

    const tag = await Tag.create({ userId: req.userId, name: name.trim(), color });
    res.status(201).json(serialize(tag));
  } catch (err) {
    console.error('POST /tags error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
