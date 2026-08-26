import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

export async function getSocraticHint(context: {
  equation: string;
  mode: 'linear' | 'quadratic' | 'change_of_subject';
  targetVariable: string;
  currentState: string;
}): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    return "Tip: Look for terms you can eliminate using zero pairs (+1 and -1) on both sides!";
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const systemInstruction = `You are a patient high school math teacher guiding a student using physical algebra tiles.
- NEVER give the final answer or solution directly.
- Give ONE clear, encouraging visual hint focusing on reverse operations or creating zero pairs.
- Keep your response under 35 words.`;

  const prompt = `Mode: ${context.mode}
Equation: ${context.equation}
Target Variable: ${context.targetVariable}
Current Board State: ${context.currentState}
Give a single visual step-by-step hint.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { systemInstruction, maxOutputTokens: 60 },
    });

    return response.text || "Try balancing both sides by applying the opposite operation.";
  } catch (error) {
    console.error('Gemini API hint error:', error);
    return "Try balancing both sides by applying the opposite operation or canceling zero pairs.";
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API endpoint for Socratic Hints
  app.post('/api/socratic-hint', async (req, res) => {
    try {
      const { equation = '', mode = 'linear', targetVariable = 'x', currentState = '' } = req.body || {};
      const hint = await getSocraticHint({ equation, mode, targetVariable, currentState });
      res.json({ hint });
    } catch (err) {
      console.error('Error in /api/socratic-hint:', err);
      res.status(500).json({
        hint: 'Tip: Look for zero pairs (+1 and -1) or add opposite tiles to both sides to isolate the variable.',
      });
    }
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'algebra-tiles-server' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
