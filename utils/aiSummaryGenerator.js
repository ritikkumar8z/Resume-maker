/**
 * AI-Powered Resume Summary Generator
 * Automatically generates professional resume summaries based on user data
 * Now powered by Google Gemini AI
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

/**
 * Generate a professional resume summary using Google Gemini AI
 * @param {Object} userData - User's complete profile data
 * @param {boolean} useAI - Whether to use AI or fallback to template-based generation
 * @returns {string} - Generated professional summary
 */
async function generateResumeSummary(userData, useAI = true) {
  // If Gemini API is available and useAI is true, use AI generation
  if (useAI && process.env.GEMINI_API_KEY) {
    try {
      return await generateWithGemini(userData, 'summary');
    } catch (error) {
      console.error('Gemini AI Error:', error.message);
      console.log('Falling back to template-based generation');
    }
  }
  
  // Fallback to template-based generation
  return generateTemplateSummary(userData);
}

/**
 * Generate headline using Google Gemini AI
 */
async function generateHeadline(userData, useAI = true) {
  if (useAI && process.env.GEMINI_API_KEY) {
    try {
      return await generateWithGemini(userData, 'headline');
    } catch (error) {
      console.error('Gemini AI Error:', error.message);
      console.log('Falling back to template-based generation');
    }
  }
  
  return generateTemplateHeadline(userData);
}

/**
 * Generate content using Google Gemini AI
 */
async function generateWithGemini(userData, type = 'summary') {
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  
  const {
    name,
    headline,
    experience = [],
    internships = [],
    skills = [],
    projects = [],
    education = [],
    hackathons = [],
    certifications = [],
    achievements = []
  } = userData;

  let prompt = '';
  
  if (type === 'summary') {
    prompt = `Generate a professional resume summary (3-4 sentences, around 100-120 words) for the following candidate:

Name: ${name || 'Professional'}
Current Headline: ${headline || 'Not specified'}

Education: ${education.map(e => `${e.degree} in ${e.fieldOfStudy || 'N/A'} from ${e.institution}`).join(', ') || 'Not specified'}

Skills: ${skills.map(s => s.name).join(', ') || 'Not specified'}

Experience: ${experience.length} job(s) - ${experience.map(e => `${e.position} at ${e.company}`).join(', ') || 'No experience'}

Internships: ${internships.length} internship(s) - ${internships.map(i => `${i.role} at ${i.company}`).join(', ') || 'None'}

Projects: ${projects.length} project(s) - ${projects.map(p => p.title).join(', ') || 'None'}

Hackathons: ${hackathons.length} hackathon(s) ${hackathons.map(h => `${h.name} (${h.position || 'Participant'})`).join(', ') || 'None'}

Certifications: ${certifications.map(c => c.name).join(', ') || 'None'}

Achievements: ${achievements.map(a => a.title).join(', ') || 'None'}

Write a compelling, professional resume summary that highlights key strengths, experience, and achievements. Make it ATS-friendly and impactful. Focus on quantifiable achievements and technical expertise. Don't use first person (I, me, my).`;
  } else if (type === 'headline') {
    prompt = `Generate a professional headline (maximum 8-10 words) for this candidate:

Name: ${name || 'Professional'}
Education: ${education.map(e => e.degree).join(', ') || 'Not specified'}
Skills: ${skills.slice(0, 5).map(s => s.name).join(', ') || 'Not specified'}
Experience: ${experience.length} position(s)
Top Role: ${experience[0]?.position || 'Not specified'}

Create a catchy, professional headline that captures their expertise and career level. Examples: "Senior Full Stack Developer | React & Node.js Expert", "AI/ML Engineer | Python Specialist", "Data Scientist | Machine Learning Enthusiast"`;
  }

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();
  
  return text.trim();
}

/**
 * Template-based summary generation (Fallback)
 */
function generateTemplateSummary(userData) {
  const {
    name,
    headline,
    experience = [],
    internships = [],
    skills = [],
    projects = [],
    education = [],
    hackathons = [],
    certifications = [],
    achievements = []
  } = userData;

  // Calculate years of experience
  const totalExperience = calculateTotalExperience(experience, internships);
  
  // Get top skills (max 5)
  const topSkills = skills.slice(0, 5).map(s => s.name).join(', ');
  
  // Identify key achievements
  const keyAchievements = extractKeyAchievements(hackathons, achievements, projects);
  
  // Determine career level
  const careerLevel = determineCareerLevel(totalExperience, education);
  
  // Build summary parts
  let summary = '';
  
  // Opening statement
  if (headline) {
    summary += `${careerLevel} ${headline}`;
  } else {
    summary += `${careerLevel} Professional`;
  }
  
  // Experience mention
  if (totalExperience > 0) {
    summary += ` with ${totalExperience} ${totalExperience === 1 ? 'year' : 'years'} of experience`;
  }
  
  // Education highlight
  const highestEducation = getHighestEducation(education);
  if (highestEducation) {
    summary += ` and a ${highestEducation.degree} in ${highestEducation.fieldOfStudy || 'relevant field'}`;
  }
  
  summary += '. ';
  
  // Skills expertise
  if (topSkills) {
    summary += `Proficient in ${topSkills}. `;
  }
  
  // Project/Experience highlights
  if (projects.length > 0) {
    summary += `Successfully delivered ${projects.length} ${projects.length === 1 ? 'project' : 'projects'}, `;
    
    // Add technology diversity
    const allTech = new Set();
    projects.forEach(p => {
      if (p.techStack) p.techStack.forEach(tech => allTech.add(tech));
    });
    
    if (allTech.size > 0) {
      const techList = Array.from(allTech).slice(0, 3).join(', ');
      summary += `demonstrating expertise in ${techList}. `;
    }
  }
  
  // Internship/Experience highlights
  if (experience.length > 0 || internships.length > 0) {
    const companies = [...experience, ...internships].map(e => e.company || e.role).filter(Boolean);
    if (companies.length > 0) {
      summary += `Gained valuable experience at ${companies.slice(0, 2).join(' and ')}. `;
    }
  }
  
  // Achievement highlights
  if (keyAchievements.length > 0) {
    summary += `Notable achievements include ${keyAchievements.slice(0, 2).join(' and ')}. `;
  }
  
  // Hackathon mentions
  if (hackathons.length > 0) {
    const wins = hackathons.filter(h => h.position && (h.position.toLowerCase().includes('winner') || h.position.toLowerCase().includes('1st')));
    if (wins.length > 0) {
      summary += `Won ${wins.length} hackathon${wins.length === 1 ? '' : 's'}. `;
    } else {
      summary += `Participated in ${hackathons.length} hackathon${hackathons.length === 1 ? '' : 's'}. `;
    }
  }
  
  // Closing statement
  summary += 'Passionate about leveraging technology to solve real-world problems and committed to continuous learning and professional growth.';
  
  return summary;
}

/**
 * Calculate total years of experience
 */
function calculateTotalExperience(experience, internships) {
  let totalMonths = 0;
  
  [...experience, ...internships].forEach(item => {
    if (item.startDate) {
      const start = new Date(item.startDate);
      const end = item.endDate ? new Date(item.endDate) : new Date();
      const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
      totalMonths += Math.max(0, months);
    } else if (item.duration) {
      // Try to parse duration string
      const match = item.duration.match(/(\d+)\s*(month|year)/i);
      if (match) {
        const value = parseInt(match[1]);
        const unit = match[2].toLowerCase();
        totalMonths += unit.startsWith('year') ? value * 12 : value;
      }
    }
  });
  
  return Math.floor(totalMonths / 12);
}

/**
 * Extract key achievements
 */
function extractKeyAchievements(hackathons, achievements, projects) {
  const results = [];
  
  // Hackathon achievements
  hackathons.forEach(h => {
    if (h.position && (h.position.toLowerCase().includes('winner') || h.position.toLowerCase().includes('1st'))) {
      results.push(`winning ${h.name}`);
    }
  });
  
  // Direct achievements
  achievements.forEach(a => {
    if (a.title) {
      results.push(a.title.toLowerCase());
    }
  });
  
  // Project highlights with verification
  const verifiedProjects = projects.filter(p => p.verified);
  if (verifiedProjects.length > 0) {
    results.push(`${verifiedProjects.length} verified project${verifiedProjects.length === 1 ? '' : 's'}`);
  }
  
  return results;
}

/**
 * Determine career level based on experience and education
 */
function determineCareerLevel(yearsOfExperience, education) {
  const hasMasters = education.some(e => e.degree && e.degree.toLowerCase().includes('master'));
  const hasPhd = education.some(e => e.degree && e.degree.toLowerCase().includes('phd') || e.degree.toLowerCase().includes('doctor'));
  
  if (hasPhd) return 'Research-oriented';
  if (yearsOfExperience >= 8) return 'Senior';
  if (yearsOfExperience >= 5) return 'Experienced';
  if (yearsOfExperience >= 2) return 'Mid-level';
  if (hasMasters) return 'Graduate-level';
  if (yearsOfExperience >= 1) return 'Junior';
  return 'Aspiring';
}

/**
 * Get highest education level
 */
function getHighestEducation(education) {
  if (!education || education.length === 0) return null;
  
  const priorities = ['phd', 'doctor', 'master', 'bachelor', 'associate', 'diploma'];
  
  for (const priority of priorities) {
    const found = education.find(e => e.degree && e.degree.toLowerCase().includes(priority));
    if (found) return found;
  }
  
  return education[0]; // Return first if no match
}

/**
 * Generate headline based on user data
 */
function generateTemplateHeadline(userData) {
  const { skills = [], experience = [], education = [] } = userData;
  
  const topSkill = skills[0]?.name || 'Technology';
  const yearsExp = calculateTotalExperience(experience, []);
  const highestEd = getHighestEducation(education);
  
  let headline = '';
  
  if (yearsExp >= 5) {
    headline = `Senior ${topSkill} Developer`;
  } else if (yearsExp >= 2) {
    headline = `${topSkill} Developer`;
  } else if (highestEd) {
    headline = `${topSkill} Developer | ${highestEd.degree} Graduate`;
  } else {
    headline = `${topSkill} Enthusiast`;
  }
  
  return headline;
}

/**
 * Calculate profile completion percentage
 */
function calculateProfileCompletion(userData) {
  const fields = [
    { key: 'name', weight: 5 },
    { key: 'email', weight: 5 },
    { key: 'contact', weight: 5 },
    { key: 'headline', weight: 5 },
    { key: 'summary', weight: 10 },
    { key: 'profilePicture', weight: 5 },
    { key: 'education', weight: 15, isArray: true },
    { key: 'skills', weight: 15, isArray: true, min: 3 },
    { key: 'projects', weight: 15, isArray: true },
    { key: 'experience', weight: 10, isArray: true },
    { key: 'socialLinks', weight: 10, isObject: true }
  ];
  
  let totalScore = 0;
  
  fields.forEach(field => {
    if (field.isArray) {
      if (userData[field.key] && userData[field.key].length > 0) {
        if (field.min && userData[field.key].length >= field.min) {
          totalScore += field.weight;
        } else if (!field.min) {
          totalScore += field.weight;
        } else {
          // Partial credit
          totalScore += (userData[field.key].length / field.min) * field.weight;
        }
      }
    } else if (field.isObject) {
      if (userData[field.key]) {
        const objKeys = Object.keys(userData[field.key]).filter(k => userData[field.key][k]);
        if (objKeys.length > 0) {
          totalScore += (objKeys.length / 3) * field.weight; // Assume 3 links is full score
        }
      }
    } else {
      if (userData[field.key]) {
        totalScore += field.weight;
      }
    }
  });
  
  return Math.min(100, Math.round(totalScore));
}

module.exports = {
  generateResumeSummary,
  generateHeadline,
  calculateProfileCompletion,
  calculateTotalExperience
};
