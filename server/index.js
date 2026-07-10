import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

const systemPrompt = `You are assisting special education teachers in India. Given a child's
learning goal, suggest 2-3 activities ONLY from this list: Ball Passing,
Bubble Play, Mirror Exercise, Picture Matching, Color Sorting, Object
Identification, Simon Says, Sensory Bin Play, Turn-Taking Games,
Call-and-Response Songs. Then generate 5-8 simple vocabulary words
related to the goal, each with a one-line kid-friendly description.
Do not suggest anything outside this list.

Respond ONLY with valid JSON in this exact structure:
{
  "activities": [
    { "name": "Activity Name", "description": "1 sentence description" }
  ],
  "vocabulary": [
    { "word": "Word", "description": "1 sentence kid-friendly description" }
  ]
}`;

app.post('/api/prepare-session', async (req, res) => {
    const { goalText, childName, duration, difficulty } = req.body;

    if (!goalText) {
        return res.status(400).json({ error: 'goalText is required.' });
    }

    // If testing with a real key that isn't provided, optionally return mock data.
    // But we try calling the real model if we can:
    try {
        const timeConstraint = duration || '15 minutes';
        const level = difficulty || 'Intermediate';
        const prompt = `Child Name: ${childName || 'Student'}\nLearning Goal: ${goalText}\nTotal Session Duration: ${timeConstraint}\nDifficulty Level: ${level}\n\nPlease tailor the activities and durations precisely.`;

        // Setting system instruction in contents or model generationConfig:
        const result = await model.generateContent({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            systemInstruction: systemPrompt,
            generationConfig: {
                responseMimeType: "application/json"
            }
        });

        const responseText = result.response.text();
        const data = JSON.parse(responseText);

        res.json(data);
    } catch (error) {
        console.error("LLM Error:", error);
        // Graceful fallback for mock tests since we might have an invalid API key
        if (process.env.GEMINI_API_KEY === 'test-mock-key') {
            return res.json({
                isMock: true,
                activities: [
                    { name: "Ball Passing", description: `Pass a textured ball with ${childName || 'the child'} while reinforcing the goal.` },
                    { name: "Picture Matching", description: "Use picture cards to practice focus and identification." }
                ],
                vocabulary: [
                    { word: "Ball", description: "A round toy we can roll to each other." },
                    { word: "Look", description: "Using our eyes to see what's happening." },
                    { word: "My Turn", description: "Saying when it's time for me to play." },
                    { word: "Card", description: "A piece of paper with a fun picture on it." },
                    { word: "Match", description: "Finding two things that look the same." }
                ]
            });
        }

        res.status(500).json({ error: 'Failed to generate session plan.' });
    }
});

const reportPrompt = `You are a warm, empathetic teaching assistant. A teacher has just provided a brief internal note about how a special-needs child did in their session today.
Rewrite this quick note into a beautiful, encouraging 2-3 sentence update for their parents. Frame it positively focusing on effort and growth.
Return ONLY plain text (no JSON, no markdown formatting).`;

app.post('/api/parent-report', async (req, res) => {
    const { note, childName } = req.body;

    if (!note) return res.status(400).json({ error: 'note is required' });

    try {
        const prompt = `Child Name: ${childName || 'Student'}\nTeacher Note: "${note}"`;
        const result = await model.generateContent({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            systemInstruction: reportPrompt,
        });

        res.json({ report: result.response.text() });
    } catch (err) {
        console.error("LLM Report Error:", err);
        if (process.env.GEMINI_API_KEY === 'test-mock-key') {
            return res.json({
                isMock: true,
                report: `We had a wonderful focused session with ${childName || 'them'} today! They showed great participation and tried really hard with the new activities. We are so proud of their effort! 🌟`
            });
        }
        res.status(500).json({ error: 'Failed to generate report.' });
    }
});

app.listen(PORT, () => {
    console.log(`Minimal Kramik API listening on port ${PORT}`);
});
