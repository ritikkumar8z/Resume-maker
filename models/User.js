const mongoose = require('mongoose');

const SkillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Intermediate' },
  category: { type: String, enum: ['Technical', 'Soft Skill', 'Language', 'Tool', 'Framework', 'Other'], default: 'Technical' }
});

const EducationSchema = new mongoose.Schema({
  institution: { type: String, required: true },
  degree: { type: String, required: true },
  fieldOfStudy: String,
  startDate: Date,
  endDate: Date,
  grade: String,
  current: { type: Boolean, default: false },
  description: String
});

const ExperienceSchema = new mongoose.Schema({
  company: { type: String, required: true },
  position: { type: String, required: true },
  location: String,
  startDate: Date,
  endDate: Date,
  current: { type: Boolean, default: false },
  description: String,
  responsibilities: [String],
  achievements: [String]
});

const InternshipSchema = new mongoose.Schema({
  company: { type: String, required: true },
  role: { type: String, required: true },
  duration: String,
  startDate: Date,
  endDate: Date,
  description: String,
  skills: [String],
  certificate: String,
  verified: { type: Boolean, default: false },
  verificationSource: String
});

const ProjectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  techStack: [String],
  duration: String,
  startDate: Date,
  endDate: Date,
  role: String,
  teamSize: Number,
  projectUrl: String,
  githubUrl: String,
  highlights: [String],
  verified: { type: Boolean, default: false }
});

const CourseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  platform: String,
  instructor: String,
  completedAt: Date,
  duration: String,
  certificateUrl: String,
  skills: [String],
  verified: { type: Boolean, default: false },
  verificationSource: String
});

const HackathonSchema = new mongoose.Schema({
  name: { type: String, required: true },
  organizer: String,
  date: Date,
  position: String,
  projectTitle: String,
  description: String,
  techStack: [String],
  teamSize: Number,
  prize: String,
  certificateUrl: String,
  verified: { type: Boolean, default: false },
  verificationSource: String
});

const CertificationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  issuingOrganization: String,
  issueDate: Date,
  expiryDate: Date,
  credentialId: String,
  credentialUrl: String,
  verified: { type: Boolean, default: false }
});

const AchievementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  date: Date,
  category: { type: String, enum: ['Award', 'Publication', 'Competition', 'Recognition', 'Other'], default: 'Other' },
  issuer: String,
  verified: { type: Boolean, default: false }
});

const SocialLinksSchema = new mongoose.Schema({
  linkedin: String,
  github: String,
  portfolio: String,
  twitter: String,
  medium: String,
  website: String
});

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: String, // For future authentication
  contact: String,
  location: String,
  headline: String,
  summary: String,
  profilePicture: String,
  
  // Professional Information
  education: [EducationSchema],
  experience: [ExperienceSchema],
  internships: [InternshipSchema],
  skills: [SkillSchema],
  projects: [ProjectSchema],
  courses: [CourseSchema],
  hackathons: [HackathonSchema],
  certifications: [CertificationSchema],
  achievements: [AchievementSchema],
  
  // Social Links
  socialLinks: SocialLinksSchema,
  
  // Resume Settings
  resumeTemplateId: { type: String, default: 'modern' },
  primaryColor: { type: String, default: '#4F46E5' },
  
  // Metadata
  profileCompleted: { type: Number, default: 0 }, // Percentage
  verified: { type: Boolean, default: false },
  premium: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Update the updatedAt field on every save
UserSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('User', UserSchema);
