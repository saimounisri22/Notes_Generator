const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const OpenAI = require('openai');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Note model
const noteSchema = new mongoose.Schema({
  topic: {
    type: String,
    required: true,
    trim: true
  },
  notes: {
    type: String,
    required: true
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

const Note = mongoose.model('Note', noteSchema);

// OpenAI setup
let openai = null;
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'YOUR_ACTUAL_OPENAI_API_KEY_HERE' && process.env.OPENAI_API_KEY !== 'YOUR_OPENAI_API_KEY_HERE') {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
} else {
  console.warn('⚠️  OpenAI API key not configured. Using demo mode with sample notes.');
}

// Demo notes generator (when OpenAI key is not configured)
const getDemoNotes = (topic) => {
  return `# ${topic}

## Introduction
This is a sample study note demonstrating the application. To generate real AI-powered study notes, please configure your OpenAI API key in the .env file.

## Key Concepts
1. **Concept 1**: A fundamental understanding of ${topic}
2. **Concept 2**: Building upon the basics
3. **Concept 3**: Advanced understanding

## Important Points to Remember
- First important point about ${topic}
- Second important point to master
- Third key takeaway you should know

## Examples
Example 1: A practical application of ${topic}
Example 2: Real-world scenario demonstrating the concept
Example 3: How this applies to everyday life

## Summary
${topic} is an important subject to understand. By mastering these concepts, you'll have a solid foundation for further learning.

---
**Note**: This is a demo version. To enable AI-powered note generation, add your OpenAI API key to backend/.env`;
};

// Routes
app.post('/api/generate-notes', async (req, res) => {
  try {
    const { topic } = req.body;

    if (!topic || topic.trim() === '') {
      return res.status(400).json({ error: 'Topic is required' });
    }

    let generatedNotes;

    if (openai) {
      // Use OpenAI API if key is configured
      const prompt = `You are a helpful tutor creating study notes for a beginner student. Create comprehensive, clear, and beginner-friendly study notes on the topic: "${topic}".

Please structure the notes with:
- A brief introduction
- Key concepts (broken down simply)
- Important points to remember
- Examples where applicable
- Summary

Make it easy to understand for someone learning this topic for the first time. Use simple language and avoid overly technical jargon unless necessary (and explain it if you use it).`;

      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful educational tutor that creates clear, beginner-friendly study notes.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1500,
      });

      generatedNotes = completion.choices[0]?.message?.content || '';
    } else {
      // Use demo notes when API key is not configured
      generatedNotes = getDemoNotes(topic);
    }

    // Save to database
    const newNote = new Note({
      topic: topic.trim(),
      notes: generatedNotes,
    });

    const savedNote = await newNote.save();

    res.json({
      success: true,
      data: {
        id: savedNote._id,
        topic: savedNote.topic,
        notes: savedNote.notes,
        created_at: savedNote.created_at
      }
    });

  } catch (error) {
    console.error('Error generating notes:', error);
    res.status(500).json({ error: 'Failed to generate notes: ' + error.message });
  }
});

// Get all notes
app.get('/api/notes', async (req, res) => {
  try {
    const notes = await Note.find().sort({ created_at: -1 });
    res.json(notes);
  } catch (error) {
    console.error('Error fetching notes:', error);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

// Get single note
app.get('/api/notes/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    res.json(note);
  } catch (error) {
    console.error('Error fetching note:', error);
    res.status(500).json({ error: 'Failed to fetch note' });
  }
});

// Start server
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();