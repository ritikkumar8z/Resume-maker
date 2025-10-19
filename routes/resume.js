const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { calculateProfileCompletion, generateResumeSummary, generateHeadline } = require('../utils/aiSummaryGenerator');

// POST /api/resume -> save resume structure for a user (requires email)
router.post('/', async (req, res) => {
  try {
    const { email, resume } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });

    let user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Accept resume as partial payload to update fields
    const allowed = [
      'headline', 'summary', 'skills', 'projects', 'courses', 'achievements', 
      'contact', 'name', 'location', 'education', 'experience', 'internships',
      'hackathons', 'certifications', 'socialLinks', 'profilePicture',
      'resumeTemplateId', 'primaryColor'
    ];
    
    allowed.forEach(k => {
      if (resume[k] !== undefined) user[k] = resume[k];
    });

    // Calculate profile completion
    user.profileCompleted = calculateProfileCompletion(user);

    await user.save();
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// GET /api/resume/:email -> get full resume data
router.get('/:email', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email });
    if (!user) return res.status(404).json({ error: 'Resume not found' });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/resume/export -> prepare resume data for export (PDF/JSON)
router.post('/export', async (req, res) => {
  try {
    const { email, format = 'json' } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });
    
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Return formatted resume data
    const resumeData = {
      personalInfo: {
        name: user.name,
        email: user.email,
        contact: user.contact,
        location: user.location,
        headline: user.headline,
        summary: user.summary,
        profilePicture: user.profilePicture,
        socialLinks: user.socialLinks
      },
      education: user.education,
      experience: user.experience,
      internships: user.internships,
      skills: user.skills,
      projects: user.projects,
      courses: user.courses,
      hackathons: user.hackathons,
      certifications: user.certifications,
      achievements: user.achievements,
      settings: {
        templateId: user.resumeTemplateId,
        primaryColor: user.primaryColor
      },
      metadata: {
        profileCompleted: user.profileCompleted,
        verified: user.verified,
        generatedAt: new Date()
      }
    };
    
    res.json(resumeData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Export failed', details: err.message });
  }
});

// POST /api/resume/generate-summary -> AI-powered summary generation
router.post('/generate-summary', async (req, res) => {
  try {
    const { email, useAI = true } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });
    
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Generate summary using AI or template
    const summary = await generateResumeSummary(user, useAI);
    
    // Update user's summary
    user.summary = summary;
    await user.save();
    
    res.json({ 
      success: true, 
      summary,
      generatedWith: (useAI && process.env.GEMINI_API_KEY) ? 'AI' : 'Template'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate summary', details: err.message });
  }
});

// POST /api/resume/generate-headline -> AI-powered headline generation
router.post('/generate-headline', async (req, res) => {
  try {
    const { email, useAI = true } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });
    
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Generate headline using AI or template
    const headline = await generateHeadline(user, useAI);
    
    // Update user's headline
    user.headline = headline;
    await user.save();
    
    res.json({ 
      success: true, 
      headline,
      generatedWith: (useAI && process.env.GEMINI_API_KEY) ? 'AI' : 'Template'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate headline', details: err.message });
  }
});

module.exports = router;
