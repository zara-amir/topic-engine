import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL = 'gemini-helium';
const CATEGORIES = ['Tech', 'Science', 'History', 'Psychology', 'Design'] as const;
type TopicCategory = (typeof CATEGORIES)[number];

interface GeneratedTopic {
  title: string;
  category: TopicCategory;
  hook: string;
  bullets: [string, string, string];
  analogy: string;
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const TOPIC_SCHEMA = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: 'Concise, memorable topic name (2 to 6 words).',
    },
    category: {
      type: 'string',
      enum: [...CATEGORIES],
      description: 'Exact category from Tech, Science, History, Psychology, or Design.',
    },
    hook: {
      type: 'string',
      description: 'One sharp, curiosity-sparking opening sentence ideal for a 30-60 second vertical video.',
    },
    bullets: {
      type: 'array',
      description: 'Exactly three short, plain-language bullet points explaining how it works or why it matters.',
      items: { type: 'string' },
      minItems: 3,
      maxItems: 3,
    },
    analogy: {
      type: 'string',
      description: 'One vivid, concrete real-world analogy (1 to 2 sentences) that makes the idea click immediately.',
    },
  },
  required: ['title', 'category', 'hook', 'bullets', 'analogy'],
};

function normalizeTitle(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickCategory(recentCategories: string[]): TopicCategory {
  const recent = recentCategories.slice(-2);
  const available = CATEGORIES.filter((cat) => !recent.includes(cat));
  const pool = available.length > 0 ? available : CATEGORIES;
  return pool[Math.floor(Math.random() * pool.length)];
}

function parseGeneratedTopic(rawText: string | undefined): GeneratedTopic | null {
  if (!rawText) return null;
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  const parsed = JSON.parse(cleaned) as Record<string, unknown>;

  if (typeof parsed.title !== 'string' || !parsed.title.trim()) return null;
  if (
    typeof parsed.category !== 'string' ||
    !(CATEGORIES as readonly string[]).includes(parsed.category)
  ) {
    return null;
  }
  if (typeof parsed.hook !== 'string' || !parsed.hook.trim()) return null;
  if (
    !Array.isArray(parsed.bullets) ||
    parsed.bullets.length !== 3 ||
    !parsed.bullets.every((b) => typeof b === 'string' && b.trim().length > 0)
  ) {
    return null;
  }
  if (typeof parsed.analogy !== 'string' || !parsed.analogy.trim()) return null;

  return {
    title: parsed.title.trim(),
    category: parsed.category as TopicCategory,
    hook: parsed.hook.trim(),
    bullets: [
      String(parsed.bullets[0]).trim(),
      String(parsed.bullets[1]).trim(),
      String(parsed.bullets[2]).trim(),
    ],
    analogy: parsed.analogy.trim(),
  };
}

function getErrorMessage(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 500,
      message:
        'The Gemini API key could not be verified. Check your key in Settings > Secrets and try again.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'Rate limit reached. Please wait a moment and try generating again.',
    };
  }
  return {
    status: 502,
    message: 'Could not generate a topic right now. Please try again in a moment.',
  };
}

async function generateUniqueTopic(
  excludeTopics: string[],
  recentCategories: string[],
  dayNumber: number,
): Promise<GeneratedTopic> {
  const excludedNormalized = new Set(excludeTopics.map(normalizeTitle));
  const targetCategory = pickCategory(recentCategories);
  const excludeListText =
    excludeTopics.length > 0
      ? excludeTopics
          .slice(-365)
          .map((t) => `- ${t}`)
          .join('\n')
      : '(none yet)';

  const systemInstruction = [
    'You are an editorial producer for a wildly popular short-form educational video series called 365 Topic Engine.',
    'Each day you pick ONE fascinating, non-obvious, factually accurate real-world concept, phenomenon, invention, mental model, historical event, or design principle.',
    'Write in crisp, conversational, spoken-ready English with zero fluff, zero jargon without immediate plain-English clarity, and zero clichés.',
    'Rules:',
    '- Pick a topic from the requested category.',
    '- NEVER pick any topic that appears in the excluded history list or is a close synonym of one.',
    '- Avoid overly tired internet listicle tropes (like Schrödinger’s cat, Dunning-Kruger, Pomodoro, or Moore’s Law) unless framing an unexpectedly fresh lesser-known concept.',
    '- Hook: exactly 1 punchy sentence under 24 words that stops someone mid-scroll.',
    '- Bullets: exactly 3 crisp sentences, each under 22 words, easy to read aloud on camera.',
    '- Analogy: 1 vivid everyday comparison in 1-2 short sentences.',
    '- Return strictly valid JSON matching the requested schema.',
  ].join('\n');

  let lastCandidate: GeneratedTopic | null = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const entropy = `${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;
    const retryNote =
      attempt > 0 && lastCandidate
        ? `\nYour previous suggestion "${lastCandidate.title}" already appeared in history or was invalid. Pick a completely different, surprising topic from ${targetCategory}.`
        : '';

    const prompt = [
      `Generate the topic for Day ${dayNumber} of 365.`,
      `Required category: ${targetCategory}`,
      `Randomness seed: ${entropy}`,
      '',
      'Previously used topics (strictly DO NOT repeat any of these or close variants):',
      excludeListText,
      retryNote,
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: MODEL,
      input: prompt,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'minimal',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: TOPIC_SCHEMA,
      },
      store: false,
    });

    const parsed = parseGeneratedTopic(interaction.output_text);
    if (!parsed) {
      lastCandidate = null;
      continue;
    }

    lastCandidate = parsed;
    if (!excludedNormalized.has(normalizeTitle(parsed.title))) {
      return parsed;
    }
  }

  throw new Error('Could not generate a unique non-repeating topic after retrying.');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/topic', async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to generate topics.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const rawExclude = Array.isArray(body?.excludeTopics) ? body.excludeTopics : [];
    const excludeTopics = rawExclude
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .map((item) => item.trim().slice(0, 120))
      .slice(-400);

    const rawRecent = Array.isArray(body?.recentCategories)
      ? body.recentCategories
      : [];
    const recentCategories = rawRecent
      .filter(
        (item): item is string =>
          typeof item === 'string' &&
          (CATEGORIES as readonly string[]).includes(item),
      )
      .slice(-10);

    const rawDay = Number(body?.dayNumber);
    const dayNumber =
      Number.isInteger(rawDay) && rawDay >= 1 && rawDay <= 365
        ? rawDay
        : Math.min(excludeTopics.length + 1, 365);

    try {
      const topic = await generateUniqueTopic(
        excludeTopics,
        recentCategories,
        dayNumber,
      );
      res.json({ topic, dayNumber });
    } catch (err) {
      console.error('Gemini topic generation error:', err);
      const { status, message } = getErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`365 Topic Engine server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
