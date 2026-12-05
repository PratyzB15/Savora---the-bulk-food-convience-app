'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, Plus, Send, Sparkles, X } from 'lucide-react';
import { api } from '../services/api.ts';
import type {
  CartItem,
  CrowdDropItem,
  FestivalCollection,
  GymMealItem,
  SurplusItem,
} from '../types/index.ts';
import { DishImage } from './DishImage.tsx';

interface AnimeChefChatbotProps {
  crowdDrops: CrowdDropItem[];
  gymMeals: GymMealItem[];
  festivals: FestivalCollection[];
  surplusItems: SurplusItem[];
  onAddToCart: (item: CartItem) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recommendedIds?: string[];
  error?: boolean;
}

const MOOD_CHIPS = [
  'Happy & Celebratory',
  'Upset / Cheer Me Up',
  'Cozy & Comfort',
  'Stressed / Late Night',
  'Tired & Low Energy',
  'Gym Focused',
  'Budget Under ₹100',
];

const CRAVING_CHIPS = [
  'Spicy & Savory',
  'Biryani & Bowls',
  'Sweet / Mithai',
  'High Protein / Shake',
  'Crispy Bakery Snack',
];

const CUISINE_CHIPS = [
  'Indian',
  'Thai',
  'Chinese',
  'Lebanese',
  'Continental',
  'Bakery & Cafe',
  'Any Cuisine',
];

export function AnimeChefChatbot({
  crowdDrops,
  gymMeals,
  festivals,
  surplusItems,
  onAddToCart,
}: AnimeChefChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showCallout, setShowCallout] = useState(true);
  const [mood, setMood] = useState('');
  const [craving, setCraving] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'chef-intro',
      role: 'assistant',
      text: "Konnichiwa & Namaste! I'm Chef Savora. Pick your mood, craving & cuisine — or just type what you feel like eating — and I'll suggest the best dishes right away!",
    },
  ]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, loading, isOpen]);

  const lookupDish = (id: string): CartItem | null => {
    const cd = crowdDrops.find((d) => d.id === id);
    if (cd) {
      return {
        id: cd.id,
        sourceType: 'crowddrop',
        title: cd.name,
        vendor: cd.restaurant,
        unitPrice: cd.dropPrice,
        regularUnitPrice: cd.regularPrice,
        quantity: 1,
        fulfillment: 'App Delivery',
        pickupWindow: cd.pickupWindow,
        imageUrl: cd.imageUrl,
      };
    }

    const gm = gymMeals.find((g) => g.id === id);
    if (gm) {
      return {
        id: gm.id,
        sourceType: 'gym',
        title: gm.name,
        vendor: gm.cafe,
        unitPrice: gm.price,
        regularUnitPrice: gm.regularPrice,
        quantity: 1,
        fulfillment: 'App Delivery',
        imageUrl: gm.imageUrl,
      };
    }

    for (const col of festivals) {
      const fd = col.dishes.find((d) => d.id === id);
      if (fd) {
        return {
          id: fd.id,
          sourceType: 'festival',
          title: fd.name,
          vendor: fd.vendor,
          unitPrice: fd.festivePrice,
          regularUnitPrice: fd.regularPrice,
          quantity: 1,
          fulfillment: 'App Delivery',
          imageUrl: fd.imageUrl,
        };
      }
    }

    const sur = surplusItems.find((s) => s.id === id);
    if (sur) {
      return {
        id: sur.id,
        sourceType: 'surplus',
        title: sur.name,
        vendor: sur.bakeryName,
        unitPrice: sur.discountedPrice,
        regularUnitPrice: sur.originalPrice,
        quantity: 1,
        fulfillment: 'App Delivery',
        pickupWindow: sur.pickupWindow,
        consumeBy: sur.consumeBy,
        imageUrl: sur.imageUrl,
      };
    }

    return null;
  };

  const askChef = async (
    nextMood: string,
    nextCraving: string,
    nextCuisine: string,
    userMessage: string
  ) => {
    const summaryParts = [
      nextMood ? `Mood: ${nextMood}` : null,
      nextCraving ? `Craving: ${nextCraving}` : null,
      nextCuisine ? `Cuisine: ${nextCuisine}` : null,
    ].filter(Boolean);

    const userDisplay =
      userMessage ||
      (summaryParts.length > 0 ? summaryParts.join(' · ') : 'Surprise me with tasty picks!');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: userDisplay,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const res = await api.askChefSavora({
        mood: nextMood,
        craving: nextCraving,
        cuisine: nextCuisine,
        message: userMessage,
        history: nextHistory.slice(-4).map((m) => ({ role: m.role, text: m.text })),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          recommendedIds: res.recommendedIds,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text:
            err instanceof Error
              ? err.message
              : 'Unable to reach Chef Savora AI right now. Please check your Gemini API key configuration.',
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !mood && !craving && !cuisine) || loading) return;
    const msg = input.trim();
    setInput('');
    askChef(mood, craving, cuisine, msg);
  };

  return (
    <div className="relative flex items-center shrink-0">
      {/* Mascot + Arrow Speech Bubble */}
      <div className="relative flex items-center">
        {!isOpen && showCallout && (
          <div
            role="note"
            className="hidden sm:block absolute top-full right-0 mt-3 w-[250px] bg-[#FAF7F2] text-[#1A1310] rounded-2xl px-4 py-3 shadow-2xl border border-[#C86832]/40 z-50"
          >
            {/* Upward pointer arrow toward the anime chef icon */}
            <div
              aria-hidden="true"
              className="absolute -top-2 right-6 w-4 h-4 bg-[#FAF7F2] border-l border-t border-[#C86832]/40 rotate-45"
            />
            <div className="relative flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(true);
                  setShowCallout(false);
                }}
                className="text-left cursor-pointer"
              >
                <p className="text-[11px] font-semibold text-[#C86832] uppercase tracking-wider">
                  Chef Savora
                </p>
                <p className="text-xs font-medium text-[#1A1310] leading-snug mt-0.5">
                  Not sure what to eat? Let me help decide your mood &amp; craving today!
                </p>
              </button>
              <button
                type="button"
                onClick={() => setShowCallout(false)}
                aria-label="Dismiss chef prompt"
                className="w-5 h-5 rounded-full hover:bg-black/10 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-3 h-3 text-[#594E45]" />
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setIsOpen((prev) => !prev);
            setShowCallout(false);
          }}
          aria-label="Open Chef Savora AI food assistant"
          title="Ask Chef Savora AI"
          className="group relative w-14 h-14 sm:w-16 sm:h-16 rounded-full p-0.5 bg-gradient-to-br from-[#E89B6C] to-[#C86832] shadow-lg cursor-pointer animate-chef-wave focus-visible:outline-2 focus-visible:outline-[#FAF7F2]"
        >
          <div className="w-full h-full rounded-full overflow-hidden bg-[#FAF7F2]">
            <DishImage
              src="/src/assets/images/anime_chef_mascot_1796465980458.jpg"
              alt="Waving cute anime chef mascot"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            />
          </div>
        </button>
      </div>

      {/* Chatbot Panel Opening Cleanly Below Mascot */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Chef Savora AI Concierge"
          className="fixed sm:absolute top-24 sm:top-full right-2 sm:right-0 sm:mt-3 z-50 w-[calc(100vw-16px)] sm:w-[390px] max-h-[calc(100vh-120px)] bg-[#FAF7F2] text-[#1A1310] rounded-3xl shadow-[0_24px_70px_rgba(0,0,0,0.6)] border border-black/15 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#1C1410] text-[#FAF7F2] px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#E89B6C] shrink-0 bg-[#FAF7F2]">
                <DishImage
                  src="/src/assets/images/anime_chef_mascot_1796465980458.jpg"
                  alt="Chef Savora Mascot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="font-display text-base font-semibold leading-tight flex items-center gap-1.5">
                  <span>Chef Savora AI</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#E89B6C]" />
                </p>
                <p className="text-[11px] text-[#D8CEC2] truncate">
                  Mood &amp; craving dish matcher
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Chef Savora chatbot"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mood, Craving & Cuisine Selector */}
          <div className="bg-[#F2ECE3] px-4 py-2.5 border-b border-black/10 space-y-2 max-h-[215px] overflow-y-auto">
            <div>
              <p className="text-[11px] font-semibold text-[#8E532E] mb-1">
                1. How is your mood?
              </p>
              <div className="flex flex-wrap gap-1.5">
                {MOOD_CHIPS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMood((prev) => (prev === m ? '' : m))}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                      mood === m
                        ? 'bg-[#1C1410] text-[#FAF7F2]'
                        : 'bg-white text-[#594E45] hover:bg-[#E4DACB]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-[#8E532E] mb-1">
                2. What are you craving?
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CRAVING_CHIPS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCraving((prev) => (prev === c ? '' : c))}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                      craving === c
                        ? 'bg-[#C86832] text-white'
                        : 'bg-white text-[#594E45] hover:bg-[#E4DACB]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-[#8E532E] mb-1">
                3. Which cuisine?
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CUISINE_CHIPS.map((cu) => (
                  <button
                    key={cu}
                    type="button"
                    onClick={() => setCuisine((prev) => (prev === cu ? '' : cu))}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                      cuisine === cu
                        ? 'bg-[#7f4e1e] text-white'
                        : 'bg-white text-[#594E45] hover:bg-[#E4DACB]'
                    }`}
                  >
                    {cu}
                  </button>
                ))}
              </div>
            </div>

            {(mood || craving || cuisine) && (
              <button
                type="button"
                disabled={loading}
                onClick={() => askChef(mood, craving, cuisine, '')}
                className="w-full py-2 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Chef Savora is checking kitchens...' : 'Suggest My Dishes Now'}
              </button>
            )}
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[150px] max-h-[225px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`space-y-2 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}
              >
                <div
                  className={`inline-block rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed max-w-[92%] ${
                    msg.role === 'user'
                      ? 'bg-[#1C1410] text-[#FAF7F2]'
                      : msg.error
                        ? 'bg-red-100 text-red-900 border border-red-300'
                        : 'bg-[#F2ECE3] text-[#1A1310]'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.recommendedIds && msg.recommendedIds.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {msg.recommendedIds.map((id) => {
                      const dish = lookupDish(id);
                      if (!dish) return null;
                      return (
                        <div
                          key={id}
                          className="flex items-center gap-2.5 bg-white border border-black/10 rounded-xl p-2 text-left"
                        >
                          <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0">
                            <DishImage
                              src={dish.imageUrl}
                              alt={dish.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[#1A1310] truncate">
                              {dish.title}
                            </p>
                            <p className="text-[11px] text-[#6B5E53] font-mono-tabular">
                              {dish.vendor} · ₹{dish.unitPrice}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onAddToCart(dish)}
                            className="px-2.5 py-1.5 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="inline-flex items-center gap-2 bg-[#F2ECE3] px-3.5 py-2 rounded-2xl text-xs text-[#594E45]">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C86832]" />
                <span>Chef Savora is tasting matches...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-black/10 bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask e.g. spicy under ₹100 or high protein..."
              className="flex-1 px-3 py-2 rounded-xl bg-[#F2ECE3] text-xs text-[#1A1310] focus:outline-none focus:ring-1 focus:ring-[#C86832]"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Send to Chef Savora"
              className="w-9 h-9 rounded-full bg-[#1C1410] hover:bg-[#C86832] text-white flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
