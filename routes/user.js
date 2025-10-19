const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { generateResumeSummary, generateHeadline, calculateProfileCompletion } = require('../utils/aiSummaryGenerator');

// POST /api/user -> create or update by email
router.post('/', async (req, res) => {
  try {
    const { email, ...rest } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });

    let user = await User.findOne({ email });
    if (user) {
      Object.assign(user, rest);
      
      // Calculate profile completion
      user.profileCompleted = calculateProfileCompletion(user);
      
      await user.save();
    } else {
      const newUser = { email, ...rest };
      newUser.profileCompleted = calculateProfileCompletion(newUser);
      user = await User.create(newUser);
    }

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// GET /api/user/:id -> fetch by id
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/user?email=... -> fetch by email
router.get('/', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ error: 'Email query required' });
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/user/generate-summary -> AI-generate resume summary
router.post('/generate-summary', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });
    
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const generatedSummary = generateResumeSummary(user);
    
    res.json({ 
      summary: generatedSummary,
      generated: true 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate summary', details: err.message });
  }
});

// POST /api/user/generate-headline -> AI-generate headline
router.post('/generate-headline', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });
    
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const generatedHeadline = generateHeadline(user);
    
    res.json({ 
      headline: generatedHeadline,
      generated: true 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate headline', details: err.message });
  }
});

// DELETE /api/user/:id -> delete user
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted successfully', deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
