const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/resume_maker', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log('MongoDB connected')).catch(err => console.error('MongoDB connection error', err));

// Routes
const userRoutes = require('./routes/user');
const resumeRoutes = require('./routes/resume');

app.use('/api/user', userRoutes);
app.use('/api/resume', resumeRoutes);

app.get('/', (req, res) => res.send({ ok: true, msg: 'Resume Maker Backend' }));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
