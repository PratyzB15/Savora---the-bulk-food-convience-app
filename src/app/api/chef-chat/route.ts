import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';
import {
  crowdDrops,
  gymMeals,
  festivalCollections,
  surplusItems,
} from '../../../../server/store.ts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

interface ChatTurnInput {
  role: 'user' | 'assistant';
  text: string;
}

const FREE_TIER_MODELS = [
  'gemini-4-hydrogen',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-3.1-flash-lite',
];

let cachedWorkingModel: string | null = null;

function extractErrorDetails(err: unknown): { rawMsg: string; status: number } {
  let rawMsg = err instanceof Error ? err.message : String(err || 'Upstream service error');
  let status = 502;
  try {
    const parsedErr = JSON.parse(rawMsg) as {
      error?: { code?: number; message?: string };
    };
    if (parsedErr?.error?.message) rawMsg = parsedErr.error.message;
    if (typeof parsedErr?.error?.code === 'number') {
      status = parsedErr.error.code;
    }
  } catch {
    if (
      rawMsg.includes('free tier is not available') ||
      rawMsg.includes('PERMISSION_DENIED') ||
      rawMsg.includes('403')
    ) {
      status = 403;
    } else if (rawMsg.includes('RESOURCE_EXHAUSTED') || rawMsg.includes('429')) {
      status = 429;
    } else if (rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('API key not valid')) {
      status = 400;
    } else if (rawMsg.includes('NOT_FOUND') || rawMsg.includes('404')) {
      status = 404;
    } else if (rawMsg.includes('timed out')) {
      status = 504;
    }
  }
  return { rawMsg, status };
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Upstream Gemini request timed out')), ms)
    ),
  ]);
}

export async function POST(req: NextRequest) {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '')
    .trim()
    .replace(/^["']|["']$/g, '');
  if (!apiKey || apiKey === 'your_google_api_key_here') {
    return NextResponse.json(
      {
        error:
          'GEMINI_API_KEY is not set yet. Add Key = GEMINI_API_KEY in Vercel Environment Variables (or your local .env file) and redeploy.',
      },
      { status: 503 }
    );
  }

  let body: {
    mood?: string;
    craving?: string;
    cuisine?: string;
    message?: string;
    history?: ChatTurnInput[];
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const mood = typeof body.mood === 'string' ? body.mood.slice(0, 80).trim() : '';
  const craving = typeof body.craving === 'string' ? body.craving.slice(0, 120).trim() : '';
  const cuisine = typeof body.cuisine === 'string' ? body.cuisine.slice(0, 80).trim() : '';
  const message = typeof body.message === 'string' ? body.message.slice(0, 400).trim() : '';
  const history = Array.isArray(body.history) ? body.history.slice(-4) : [];

  if (!mood && !craving && !cuisine && !message) {
    return NextResponse.json(
      { error: 'Please share your mood, craving, cuisine, or question for Chef Savora.' },
      { status: 400 }
    );
  }

  const catalogLines = [
    ...crowdDrops.map(
      (d) => `${d.id}|CrowdDrop|${d.name}|${d.restaurant}|₹${d.dropPrice}|${d.category}`
    ),
    ...gymMeals.map(
      (g) => `${g.id}|Gym|${g.name}|${g.cafe}|₹${g.price}|${g.proteinGrams}g protein`
    ),
    ...festivalCollections.flatMap((f) =>
      f.dishes.map(
        (fd) =>
          `${fd.id}|Festival:${f.festivalName}|${fd.name}|${fd.vendor}|₹${fd.regularPrice}`
      )
    ),
    ...surplusItems.map(
      (s) => `${s.id}|After7PM|${s.name}|${s.bakeryName}|₹${s.discountedPrice}`
    ),
  ];

  const validIds = new Set([
    ...crowdDrops.map((d) => d.id),
    ...gymMeals.map((g) => g.id),
    ...festivalCollections.flatMap((f) => f.dishes.map((fd) => fd.id)),
    ...surplusItems.map((s) => s.id),
  ]);

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });

  const historyText = history
    .map((t) => `${t.role === 'user' ? 'Student' : 'Chef'}: ${String(t.text).slice(0, 160)}`)
    .join('\n');

  const prompt = [
    `You are Chef Savora, a cheerful, warm, concise anime chef mascot helping a user pick food right now.`,
    message ? `PRIORITY — User latest typed request: "${message}"` : '',
    `Selected mood: ${mood || 'not specified'}`,
    `Selected craving: ${craving || 'not specified'}`,
    `Preferred cuisine: ${cuisine || 'any'}`,
    historyText ? `Recent chat:\n${historyText}` : '',
    `Catalog (id|section|name|vendor|price|note):\n${catalogLines.join('\n')}`,
    `Pick 2 to 3 BEST matching dish IDs strictly from the catalog above (never invent IDs). If the user typed a specific taste/mood (like spicy or upset), prioritize their typed request first. If their preferred cuisine (e.g. Thai/Chinese/Lebanese) isn't listed verbatim, warmly note the closest bold-flavored/comfort matches from the live menu. Reply in 2-3 crisp sentences with INR (₹) prices.`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const modelsToTry = cachedWorkingModel
    ? [cachedWorkingModel, ...FREE_TIER_MODELS.filter((m) => m !== cachedWorkingModel)]
    : FREE_TIER_MODELS;

  let lastErr: unknown = null;

  for (const model of modelsToTry) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: {
                  type: Type.STRING,
                  description: 'Warm, upbeat 2-3 sentence chef recommendation message.',
                },
                recommendedIds: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '2 to 3 exact dish IDs from the provided Savora catalog.',
                },
                followUpQuestion: {
                  type: Type.STRING,
                  description: 'Optional short follow-up prompt (e.g., spicy or sweet next?).',
                },
              },
              required: ['reply', 'recommendedIds'],
            },
          },
        }),
        8500
      );

      const rawText = (response.text || '{}')
        .replace(/^```json\s*/i, '')
        .replace(/```$/i, '')
        .trim();
      const parsed = JSON.parse(rawText) as {
        reply?: string;
        recommendedIds?: string[];
        followUpQuestion?: string;
      };

      const recommendedIds = Array.isArray(parsed.recommendedIds)
        ? parsed.recommendedIds.filter((id) => validIds.has(id)).slice(0, 3)
        : [];

      cachedWorkingModel = model;

      return NextResponse.json({
        reply:
          parsed.reply ||
          'Chef Savora picked a few comforting dishes right from today’s kitchen batch!',
        recommendedIds,
        followUpQuestion: parsed.followUpQuestion || null,
      });
    } catch (err) {
      lastErr = err;
      if (cachedWorkingModel === model) {
        cachedWorkingModel = null;
      }
      const { rawMsg, status } = extractErrorDetails(err);
      if (
        status === 400 &&
        (rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('API key not valid'))
      ) {
        break;
      }
    }
  }

  const { rawMsg, status: upstreamStatus } = extractErrorDetails(lastErr);
  const safeMsg = rawMsg.replace(/(?:AIza|AQ\.)[0-9A-Za-z._-]{10,}/g, '[redacted]').slice(0, 260);

  if (upstreamStatus === 403) {
    console.warn('Chef Savora Gemini API (403):', safeMsg);
    return NextResponse.json(
      {
        error:
          'Google blocked free-tier access on this specific Google Cloud project. Go to aistudio.google.com/apikey -> click "Create API key" -> choose "Create API key in new project", then paste that new AIza... key into Vercel GEMINI_API_KEY and redeploy.',
      },
      { status: 403 }
    );
  }

  if (upstreamStatus === 429) {
    console.warn('Chef Savora Gemini API (429):', safeMsg);
    return NextResponse.json(
      {
        error: 'Gemini free-tier rate limit reached momentarily. Please wait a few seconds and try again.',
      },
      { status: 429 }
    );
  }

  console.error('Chef Savora Gemini API error:', safeMsg);
  return NextResponse.json(
    {
      error: `Chef Savora AI unavailable: ${safeMsg}`,
    },
    { status: upstreamStatus >= 400 && upstreamStatus < 600 ? upstreamStatus : 502 }
  );
}
