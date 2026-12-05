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

interface ChatTurnInput {
  role: 'user' | 'assistant';
  text: string;
}

const FREE_TIER_MODELS = [
  'gemini-4-hydrogen',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-3.1-flash-lite',
];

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
    }
  }
  return { rawMsg, status };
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
  const message = typeof body.message === 'string' ? body.message.slice(0, 400).trim() : '';
  const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

  if (!mood && !craving && !message) {
    return NextResponse.json(
      { error: 'Please share your mood, craving, or question for Chef Savora.' },
      { status: 400 }
    );
  }

  const catalogSummary = [
    ...crowdDrops.map((d) => ({
      id: d.id,
      section: 'CrowdDrops',
      name: d.name,
      vendor: d.restaurant,
      price: d.dropPrice,
      calories: d.calories,
      description: d.description,
    })),
    ...gymMeals.map((g) => ({
      id: g.id,
      section: 'Gym & Protein',
      name: g.name,
      vendor: g.cafe,
      price: g.price,
      calories: g.calories,
      proteinGrams: g.proteinGrams,
      description: g.description,
    })),
    ...festivalCollections.flatMap((f) =>
      f.dishes.map((fd) => ({
        id: fd.id,
        section: `Festival (${f.festivalName})`,
        name: fd.name,
        vendor: fd.vendor,
        price: fd.regularPrice,
        festivePackPrice: fd.festivePrice,
        description: fd.description,
      }))
    ),
    ...surplusItems.map((s) => ({
      id: s.id,
      section: 'Surplus Rescue',
      name: s.name,
      vendor: s.bakeryName,
      price: s.discountedPrice,
      description: s.description,
    })),
  ];

  const validIds = new Set(catalogSummary.map((c) => c.id));

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });

  const historyText = history
    .map((t) => `${t.role === 'user' ? 'Student' : 'Chef Savora'}: ${String(t.text).slice(0, 240)}`)
    .join('\n');

  const prompt = [
    `You are Chef Savora, a cheerful, warm, concise anime chef mascot helping a hungry campus user pick food without scrolling the whole menu.`,
    `User mood: ${mood || 'not specified'}`,
    `User craving: ${craving || 'not specified'}`,
    message ? `User latest message: ${message}` : '',
    historyText ? `Recent conversation:\n${historyText}` : '',
    `ONLY recommend dish IDs that exist in this live Savora catalog JSON:\n${JSON.stringify(catalogSummary)}`,
    `Pick 2 to 3 best matching dish IDs based on their mood, craving, budget, or dietary clue, and reply warmly in 2-3 crisp sentences mentioning prices in INR (₹).`,
  ]
    .filter(Boolean)
    .join('\n\n');

  let lastErr: unknown = null;

  for (const model of FREE_TIER_MODELS) {
    try {
      const response = await ai.models.generateContent({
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
      });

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

      return NextResponse.json({
        reply:
          parsed.reply ||
          'Chef Savora picked a few comforting dishes right from today’s kitchen batch!',
        recommendedIds,
        followUpQuestion: parsed.followUpQuestion || null,
      });
    } catch (err) {
      lastErr = err;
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
