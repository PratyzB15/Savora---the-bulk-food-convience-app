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

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_google_api_key_here') {
    return NextResponse.json(
      {
        error:
          'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in AI Studio Secrets or Vercel Environment Variables.',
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
        price: fd.festivePrice,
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

  try {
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

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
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

    const rawText = response.text || '{}';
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
    let rawMsg = err instanceof Error ? err.message : 'Upstream service error';
    let upstreamStatus = 502;
    try {
      const parsedErr = JSON.parse(rawMsg) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsedErr?.error?.message) rawMsg = parsedErr.error.message;
      if (typeof parsedErr?.error?.code === 'number') {
        upstreamStatus = parsedErr.error.code;
      }
    } catch {
      if (rawMsg.includes('free tier is not available') || rawMsg.includes('PERMISSION_DENIED')) {
        upstreamStatus = 403;
      } else if (rawMsg.includes('RESOURCE_EXHAUSTED') || rawMsg.includes('429')) {
        upstreamStatus = 429;
      }
    }

    const safeMsg = rawMsg.replace(/AIza[0-9A-Za-z_-]{10,}/g, '[redacted]').slice(0, 240);

    if (upstreamStatus === 403 || upstreamStatus === 429) {
      console.warn(`Chef Savora Gemini API (${upstreamStatus}):`, safeMsg);
      return NextResponse.json(
        {
          error:
            upstreamStatus === 403
              ? 'Chef Savora requires a billing-enabled Gemini API key for this project. Select a paid key in Settings > Secrets or link billing at aistudio.google.com/billing.'
              : 'Chef Savora is momentarily rate-limited by the Gemini API. Please try again in a few seconds or switch to a billing-enabled API key in Settings > Secrets.',
        },
        { status: upstreamStatus }
      );
    }

    console.error('Chef Savora Gemini API error:', safeMsg);
    return NextResponse.json(
      {
        error: `Chef Savora AI unavailable: ${safeMsg}`,
      },
      { status: 502 }
    );
  }
}
