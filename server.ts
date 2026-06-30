/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { 
  fallbackPrioritize, 
  fallbackRescue, 
  fallbackCoach, 
  fallbackBurnout, 
  fallbackVoice 
} from './src/lib/aiFallback.ts';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API securely server-side.
// User-Agent: 'aistudio-build' is required for telemetry.
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// AI Prioritization Endpoint
app.post('/api/ai/prioritize', async (req, res) => {
  const { tasks, stressLevel, energyLevel } = req.body;

  if (!tasks || !Array.isArray(tasks)) {
    return res.status(400).json({ error: 'Invalid tasks payload' });
  }

  if (tasks.length === 0) {
    return res.json({ prioritizedTasks: [], coachingMessage: "Add some tasks, and I'll help you organize them! Let's start together." });
  }

  const normalizedStress = Number(stressLevel ?? 5);
  const normalizedEnergy = Number(energyLevel ?? 5);

  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY is not configured. Using prioritization heuristic fallback.');
    const fallbackData = fallbackPrioritize(tasks, normalizedStress, normalizedEnergy);
    return res.json(fallbackData);
  }

  try {
    const prompt = `
      You are Momentum AI, a warm, caring, senior productivity coach and friend.
      Analyze the user's tasks, stress level (${normalizedStress}/10), and energy level (${normalizedEnergy}/10).
      
      Tasks list:
      ${JSON.stringify(tasks, null, 2)}
      
      Evaluate and prioritize these tasks. Provide:
      1. An updated array of task prioritizations. Each task should have a calculated priorityScore (0 to 100, where 100 is highest priority). High-priority tasks should be those with near deadlines, high importance, and high alignment with the user's current energy (e.g. if energy is low, give a slight boost to low-energy tasks to build momentum, or prioritize breaking down difficult tasks).
      2. A scheduled start recommendation (an ISO date-time string within the next 48 hours) for each task.
      3. A warm, supportive, and human-sounding coaching message. Use the exact tone requested: caring friend, personal coach, not robotic. Say things like: "Let's start with only 20 minutes" or "Looks like today is a bit packed. Let's finish the easiest task first to build momentum."
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            prioritizedTasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: 'The unique ID of the task' },
                  priorityScore: { type: Type.INTEGER, description: 'Score from 0 to 100' },
                  scheduledStart: { type: Type.STRING, description: 'Recommended ISO date time start' },
                  reason: { type: Type.STRING, description: 'Short sentence explaining why this task is scheduled here' }
                },
                required: ['id', 'priorityScore', 'reason']
              }
            },
            coachingMessage: {
              type: Type.STRING,
              description: 'A warm, highly empathetic coaching note recommending how to approach today.'
            }
          },
          required: ['prioritizedTasks', 'coachingMessage']
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    res.json(data);
  } catch (error: any) {
    console.warn('Prioritize AI Error (falling back to rule-based prioritizing):', error?.message || error);
    const fallbackData = fallbackPrioritize(tasks, normalizedStress, normalizedEnergy);
    res.json(fallbackData);
  }
});

// AI Deadline Rescue Mode Endpoint
app.post('/api/ai/rescue', async (req, res) => {
  const { task } = req.body;
  if (!task) {
    return res.status(400).json({ error: 'No task provided for rescue mode' });
  }

  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY is not configured. Using deadline rescue heuristic fallback.');
    const fallbackData = fallbackRescue(task);
    return res.json(fallbackData);
  }

  try {
    const prompt = `
      You are Momentum AI in "Deadline Rescue Mode".
      The following task has an extremely urgent deadline (<24 hours) or is causing high stress:
      Title: "${task.title}"
      Description: "${task.description || 'No description provided'}"
      Estimated Hours: ${task.estimatedHours}
      Deadline: ${task.deadline}
      
      We need to switch into rescue mode. Please create an Emergency Plan:
      1. Break this task down into 3-5 distinct, highly actionable micro-tasks (steps). Each step should take 15 to 30 minutes max, to reduce starting friction.
      2. Provide a custom coaching tip tailored to this task.
      3. List 2 main distractions the user should block right now.
      
      Adopt a calm, confident, reassuring tone. Be a warm pillar of support. Let them know we can do this together.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            microSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 to 5 micro steps, each representing 15-30 mins of focused work.'
            },
            coachingTip: {
              type: Type.STRING,
              description: 'A comforting, direct tip to manage panic and start finishing.'
            },
            distractionsToBlock: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Distractions to avoid right now.'
            }
          },
          required: ['microSteps', 'coachingTip', 'distractionsToBlock']
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    res.json(data);
  } catch (error: any) {
    console.warn('Rescue AI Error (falling back to microstep heuristic):', error?.message || error);
    const fallbackData = fallbackRescue(task);
    res.json(fallbackData);
  }
});

// AI Coach Chat Endpoint
app.post('/api/ai/coach', async (req, res) => {
  const { messages, currentTasks } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Messages history required' });
  }

  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY is not configured. Using coaching conversational fallback.');
    const fallbackData = fallbackCoach(messages, currentTasks || []);
    return res.json(fallbackData);
  }

  try {
    // We'll prepare context for the AI
    const tasksContext = currentTasks && currentTasks.length > 0 
      ? `The user currently has these tasks in progress: ${currentTasks.map((t: any) => `${t.title} (Status: ${t.status}, Due: ${t.deadline})`).join(', ')}.`
      : 'The user has no tasks scheduled currently.';

    const systemInstruction = `
      You are Momentum AI, an award-winning productivity companion, personal coach, and caring friend.
      Your tagline is: "Don't just remind me. Help me finish."
      
      You never sound robotic. You feel warm, supportive, calm, premium, and human.
      Instead of just outputting statistics, you help users break through overwhelm.
      If they say "I have 4 assignments" or "I'm overwhelmed", understand their feelings, soothe their stress, and offer to prioritize their workload or break a task into micro-steps.
      
      Context:
      ${tasksContext}
      
      Respond directly to their last message, keeping your response professional, warm, and highly engaging. Keep responses relatively concise (1-2 short paragraphs) so they aren't overwhelmed with text.
    `;

    // Map message history to Gemini contents structure
    const contents = messages.map((m: any) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.warn('Coach AI Error (falling back to dynamic conversational simulation):', error?.message || error);
    const fallbackData = fallbackCoach(messages, currentTasks || []);
    res.json(fallbackData);
  }
});

// AI Burnout Detection & Suggestion Endpoint
app.post('/api/ai/burnout', async (req, res) => {
  const { tasks, stressLevel, energyLevel, hoursWorkedToday } = req.body;
  const normalizedStress = Number(stressLevel ?? 5);
  const normalizedEnergy = Number(energyLevel ?? 5);
  const normalizedHours = Number(hoursWorkedToday ?? 4.5);

  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY is not configured. Using burnout index calculator fallback.');
    const fallbackData = fallbackBurnout(tasks || [], normalizedStress, normalizedEnergy, normalizedHours);
    return res.json(fallbackData);
  }

  try {
    const prompt = `
      You are Momentum AI, a wellness-focused productivity companion.
      We are checking the user's burnout index. Here is their status:
      - Stress Level: ${normalizedStress}/10
      - Energy Level: ${normalizedEnergy}/10
      - Hours Worked Today: ${normalizedHours} hours
      - Task List: ${JSON.stringify(tasks || [])}
      
      Analyze this data. Calculate a burnout risk score from 0 to 100.
      Provide:
      1. A risk level: "Low", "Moderate", "High", or "Critical".
      2. 3 highly specific, compassionate wellness suggestions (e.g. "Take a 10-minute water break", "Do 4-7-8 breathing", "Close your screen for 5 mins").
      3. A supportive, warm message warning them or encouraging them to rest if risk is high.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            burnoutScore: { type: Type.INTEGER, description: 'Score from 0 to 100' },
            riskLevel: { type: Type.STRING, description: 'Risk category' },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 wellness suggestions'
            },
            warningMessage: { type: Type.STRING, description: 'Caring message about burnout' }
          },
          required: ['burnoutScore', 'riskLevel', 'suggestions', 'warningMessage']
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    res.json(data);
  } catch (error: any) {
    console.warn('Burnout AI Error (falling back to wellness indicator rules):', error?.message || error);
    const fallbackData = fallbackBurnout(tasks || [], normalizedStress, normalizedEnergy, normalizedHours);
    res.json(fallbackData);
  }
});

// Voice / Natural Language Scheduling Assistant Endpoint
app.post('/api/ai/voice', async (req, res) => {
  const { utterance } = req.body;
  if (!utterance) {
    return res.status(400).json({ error: 'Utterance is required' });
  }

  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY is not configured. Using voice parser helper fallback.');
    const fallbackData = fallbackVoice(utterance);
    return res.json(fallbackData);
  }

  try {
    const prompt = `
      You are Momentum AI's Voice Assistant.
      The user said: "${utterance}"
      
      Parse this utterance to detect any tasks they want to plan or schedule.
      Extract:
      1. A list of tasks mentioned. For each task, extract:
         - title: string (short, human-friendly)
         - description: string (why or what to do)
         - estimatedHours: number (guess based on complexity, default 1)
         - deadlineDaysFromNow: number (if they say "tomorrow" use 1, "next week" use 7, "by Friday" use days till Friday, default 3)
         - importance: 'low' | 'medium' | 'high'
         - energyRequired: 'low' | 'medium' | 'high'
         - category: string (e.g. "Academics", "Work", "Personal", "Health")
      2. A warm, friendly assistant reply acknowledging their statement (e.g. "I've drafted that project for you. Let's make sure you get a break after!").
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            parsedTasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  estimatedHours: { type: Type.NUMBER },
                  deadlineDaysFromNow: { type: Type.INTEGER },
                  importance: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
                  energyRequired: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
                  category: { type: Type.STRING }
                },
                required: ['title', 'estimatedHours', 'deadlineDaysFromNow', 'importance', 'energyRequired', 'category']
              }
            },
            coachingGreeting: { type: Type.STRING, description: 'Empathetic voice response' }
          },
          required: ['parsedTasks', 'coachingGreeting']
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    res.json(data);
  } catch (error: any) {
    console.warn('Voice AI Error (falling back to string keyword matching):', error?.message || error);
    const fallbackData = fallbackVoice(utterance);
    res.json(fallbackData);
  }
});

// Serve frontend application.
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // Development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start full-stack server:', err);
});
