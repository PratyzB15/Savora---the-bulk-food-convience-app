'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Gamepad2, Info, RotateCcw, Trophy, Volume2, VolumeX, X } from 'lucide-react';

interface FoodArcadeModalProps {
  isOpen: boolean;
  winStreak: number;
  arcadeDiscountPct: number;
  onClose: () => void;
  onRoundWin: (gameName: string) => void;
  onRoundLoss: (gameName: string) => void;
}

type GameId = 'match3' | 'memory' | 'rush' | 'trivia' | 'catcher';

const GAMES: {
  id: GameId;
  title: string;
  subtitle: string;
  ruleHeading: string;
  ruleDetails: string;
}[] = [
  {
    id: 'match3',
    title: 'Sweet Craving Match',
    subtitle: 'Candy-Crush 3+ Food Tiles',
    ruleHeading: 'How to Play: Sweet Craving Match',
    ruleDetails:
      'Tap a food tile and swap it with an adjacent tile to align 3 or more matching dishes in a row or column. Reach 80 points within 12 moves to win the round!',
  },
  {
    id: 'memory',
    title: 'Kitchen Memory Pairs',
    subtitle: 'Flip & Pair 6 Dishes',
    ruleHeading: 'How to Play: Kitchen Memory Pairs',
    ruleDetails:
      'Flip two hidden Savora tiles per turn to uncover all 6 matching Indian food pairs. Clear the board within 18 turns to add +1 to your win streak.',
  },
  {
    id: 'rush',
    title: 'Tiffin Rush Counter',
    subtitle: 'Serve 3 Combos Fast',
    ruleHeading: 'How to Play: Tiffin Rush Counter',
    ruleDetails:
      'Read each order ticket at the top and tap the exact matching dishes from the kitchen counter below. Dispatch all 3 tickets before the 22-second clock runs out!',
  },
  {
    id: 'trivia',
    title: 'Desi Flavor Trivia',
    subtitle: 'Answer 2/3 Food Quiz',
    ruleHeading: 'How to Play: Desi Flavor Trivia',
    ruleDetails:
      'Test your knowledge of regional Indian festive sweets, spices, and high-protein campus nutrition. Answer at least 2 out of 3 questions correctly to win!',
  },
  {
    id: 'catcher',
    title: 'Thali Snack Catcher',
    subtitle: 'Catch 7 Treats in 20s',
    ruleHeading: 'How to Play: Thali Snack Catcher',
    ruleDetails:
      'Switch between Lane 1–5 to catch 7 hot momos (🥟) onto your THALI tray within 20 seconds while dodging spicy chillies (🔥) that subtract 1 catch!',
  },
];

function playTone(enabled: boolean, freq: number, duration = 0.08) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio context restrictions
  }
}

/* ==================== 1. MATCH-3 CANDY CRUSH FOOD GAME ==================== */
const MATCH_TOKENS = [
  { id: 'biryani', label: 'Biryani', glyph: '🍲', bg: '#C86832' },
  { id: 'samosa', label: 'Samosa', glyph: '🥟', bg: '#B47B2B' },
  { id: 'gujiya', label: 'Gujiya', glyph: '🥐', bg: '#8E532E' },
  { id: 'chai', label: 'Chai', glyph: '☕', bg: '#5C3A21' },
  { id: 'laddu', label: 'Laddu', glyph: '🍡', bg: '#9B425E' },
];

function randomToken() {
  return Math.floor(Math.random() * MATCH_TOKENS.length);
}

function createCleanBoard(): number[] {
  const board = Array.from({ length: 36 }, randomToken);
  for (let i = 0; i < 36; i++) {
    const r = Math.floor(i / 6);
    const c = i % 6;
    while (
      (c >= 2 && board[i] === board[i - 1] && board[i] === board[i - 2]) ||
      (r >= 2 && board[i] === board[i - 6] && board[i] === board[i - 12])
    ) {
      board[i] = randomToken();
    }
  }
  return board;
}

function findMatches(board: number[]): Set<number> {
  const matched = new Set<number>();
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 4; c++) {
      const idx = r * 6 + c;
      if (board[idx] >= 0 && board[idx] === board[idx + 1] && board[idx] === board[idx + 2]) {
        matched.add(idx);
        matched.add(idx + 1);
        matched.add(idx + 2);
      }
    }
  }
  for (let c = 0; c < 6; c++) {
    for (let r = 0; r < 4; r++) {
      const idx = r * 6 + c;
      if (board[idx] >= 0 && board[idx] === board[idx + 6] && board[idx] === board[idx + 12]) {
        matched.add(idx);
        matched.add(idx + 6);
        matched.add(idx + 12);
      }
    }
  }
  return matched;
}

function collapseBoard(board: number[], matched: Set<number>): number[] {
  const next = [...board];
  matched.forEach((idx) => {
    next[idx] = -1;
  });
  for (let c = 0; c < 6; c++) {
    const colVals: number[] = [];
    for (let r = 5; r >= 0; r--) {
      if (next[r * 6 + c] !== -1) colVals.push(next[r * 6 + c]);
    }
    for (let r = 5; r >= 0; r--) {
      const val = colVals[5 - r];
      next[r * 6 + c] = val !== undefined ? val : randomToken();
    }
  }
  return next;
}

function Match3Game({
  soundOn,
  onWin,
  onLoss,
}: {
  soundOn: boolean;
  onWin: () => void;
  onLoss: () => void;
}) {
  const TARGET_SCORE = 80;
  const MAX_MOVES = 12;
  const [board, setBoard] = useState<number[]>(() => createCleanBoard());
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(MAX_MOVES);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const resetGame = () => {
    setBoard(createCleanBoard());
    setSelectedIdx(null);
    setScore(0);
    setMovesLeft(MAX_MOVES);
    setStatus('playing');
  };

  const handleTileClick = (idx: number) => {
    if (status !== 'playing') return;
    if (selectedIdx === null) {
      setSelectedIdx(idx);
      playTone(soundOn, 420, 0.04);
      return;
    }
    if (selectedIdx === idx) {
      setSelectedIdx(null);
      return;
    }

    const r1 = Math.floor(selectedIdx / 6);
    const c1 = selectedIdx % 6;
    const r2 = Math.floor(idx / 6);
    const c2 = idx % 6;
    const isAdjacent = Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;

    if (!isAdjacent) {
      setSelectedIdx(idx);
      playTone(soundOn, 420, 0.04);
      return;
    }

    const swapped = [...board];
    const tmp = swapped[selectedIdx];
    swapped[selectedIdx] = swapped[idx];
    swapped[idx] = tmp;

    let matches = findMatches(swapped);
    if (matches.size === 0) {
      setSelectedIdx(null);
      playTone(soundOn, 210, 0.08);
      return;
    }

    let currentBoard = swapped;
    let gained = 0;
    let cascadeGuard = 0;
    while (matches.size > 0 && cascadeGuard < 6) {
      gained += matches.size * 5;
      currentBoard = collapseBoard(currentBoard, matches);
      matches = findMatches(currentBoard);
      cascadeGuard++;
    }

    const nextScore = score + gained;
    const nextMoves = movesLeft - 1;
    setBoard(currentBoard);
    setSelectedIdx(null);
    setScore(nextScore);
    setMovesLeft(nextMoves);
    playTone(soundOn, 660, 0.09);

    if (nextScore >= TARGET_SCORE) {
      setStatus('won');
      playTone(soundOn, 880, 0.18);
      onWin();
    } else if (nextMoves <= 0) {
      setStatus('lost');
      playTone(soundOn, 180, 0.18);
      onLoss();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="font-mono-tabular text-[#FAF7F2]">
          Score: <strong className="text-[#E89B6C]">{score}</strong> / {TARGET_SCORE}
        </span>
        <span className="font-mono-tabular text-[#D8CEC2]">Moves Left: {movesLeft}</span>
        <button
          type="button"
          onClick={resetGame}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF7F2] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> New Round
        </button>
      </div>

      <div className="grid grid-cols-6 gap-2 max-w-[340px] mx-auto select-none">
        {board.map((tokenIdx, idx) => {
          const token = MATCH_TOKENS[tokenIdx] || MATCH_TOKENS[0];
          const isSelected = selectedIdx === idx;
          return (
            <button
              key={`m3-${idx}`}
              type="button"
              onClick={() => handleTileClick(idx)}
              style={{ backgroundColor: token.bg }}
              aria-label={`${token.label} tile`}
              className={`min-h-[46px] aspect-square rounded-xl flex items-center justify-center text-2xl transition-transform cursor-pointer ${
                isSelected ? 'ring-3 ring-[#FAF7F2] scale-105' : 'hover:scale-105'
              }`}
            >
              <span>{token.glyph}</span>
            </button>
          );
        })}
      </div>

      {status !== 'playing' && (
        <div
          className={`rounded-2xl p-4 text-center text-sm ${
            status === 'won'
              ? 'bg-[#C86832]/25 border border-[#E89B6C] text-[#FAF7F2]'
              : 'bg-white/10 text-[#D8CEC2]'
          }`}
        >
          {status === 'won'
            ? 'Round Cleared! Consecutive win streak +1!'
            : 'Out of moves! Start a new round to build your streak.'}
        </div>
      )}
    </div>
  );
}

/* ==================== 2. KITCHEN MEMORY PAIRS ==================== */
const MEMORY_ITEMS = [
  { key: 'pitha', label: 'Pitha', glyph: '🥟' },
  { key: 'biryani', label: 'Biryani', glyph: '🍲' },
  { key: 'gujiya', label: 'Gujiya', glyph: '🥐' },
  { key: 'shake', label: 'Shake', glyph: '🥤' },
  { key: 'pizza', label: 'Pizza', glyph: '🍕' },
  { key: 'bowl', label: 'Bowl', glyph: '🥗' },
];

function createMemoryDeck() {
  const doubled = [...MEMORY_ITEMS, ...MEMORY_ITEMS].map((item, idx) => ({
    ...item,
    uid: idx,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

function MemoryPairsGame({
  soundOn,
  onWin,
  onLoss,
}: {
  soundOn: boolean;
  onWin: () => void;
  onLoss: () => void;
}) {
  const MAX_FLIPS = 18;
  const [deck, setDeck] = useState(() => createMemoryDeck());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);
  const [flipsUsed, setFlipsUsed] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const reset = () => {
    setDeck(createMemoryDeck());
    setFlipped([]);
    setMatchedKeys([]);
    setFlipsUsed(0);
    setStatus('playing');
  };

  const handleCardClick = (index: number) => {
    if (status !== 'playing') return;
    if (flipped.includes(index) || matchedKeys.includes(deck[index].key)) return;
    if (flipped.length >= 2) return;

    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);
    playTone(soundOn, 480, 0.05);

    if (nextFlipped.length === 2) {
      const nextFlipsCount = flipsUsed + 1;
      setFlipsUsed(nextFlipsCount);
      const [firstIdx, secondIdx] = nextFlipped;
      if (deck[firstIdx].key === deck[secondIdx].key) {
        const nextMatched = [...matchedKeys, deck[firstIdx].key];
        setMatchedKeys(nextMatched);
        setFlipped([]);
        playTone(soundOn, 740, 0.1);
        if (nextMatched.length === MEMORY_ITEMS.length) {
          setStatus('won');
          onWin();
        }
      } else {
        setTimeout(() => {
          setFlipped([]);
          if (nextFlipsCount >= MAX_FLIPS) {
            setStatus('lost');
            onLoss();
          }
        }, 550);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono-tabular text-[#FAF7F2]">
          Pairs: <strong className="text-[#E89B6C]">{matchedKeys.length}</strong> / 6
        </span>
        <span className="font-mono-tabular text-[#D8CEC2]">
          Turns: {flipsUsed} / {MAX_FLIPS}
        </span>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF7F2] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2.5 max-w-[360px] mx-auto">
        {deck.map((card, i) => {
          const open = flipped.includes(i) || matchedKeys.includes(card.key);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardClick(i)}
              className={`min-h-[64px] rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                open
                  ? 'bg-[#C86832] border-[#E89B6C] text-white'
                  : 'bg-[#150F0C] border-white/15 text-[#D89B72] hover:border-[#C86832]'
              }`}
            >
              {open ? (
                <>
                  <span className="text-2xl">{card.glyph}</span>
                  <span className="text-[10px] font-medium mt-0.5">{card.label}</span>
                </>
              ) : (
                <span className="font-display text-lg">S</span>
              )}
            </button>
          );
        })}
      </div>

      {status !== 'playing' && (
        <div className="rounded-2xl p-3.5 text-center text-sm bg-[#C86832]/20 border border-[#E89B6C]">
          {status === 'won'
            ? 'All 6 Dish Pairs Matched! Win streak +1!'
            : 'Out of turns! Hit Reset for another try.'}
        </div>
      )}
    </div>
  );
}

/* ==================== 3. TIFFIN RUSH ORDER ==================== */
const RUSH_ORDERS = [
  { title: 'Hostel Thali', items: ['Dal', 'Roti', 'Chawal'] },
  { title: 'Holi Platter', items: ['Gujiya', 'Thandai', 'Chaat'] },
  { title: 'Gym Recovery', items: ['Chicken Bowl', 'Whey Shake', 'Almonds'] },
];
const RUSH_POOL = [
  'Dal',
  'Roti',
  'Chawal',
  'Gujiya',
  'Thandai',
  'Chaat',
  'Chicken Bowl',
  'Whey Shake',
  'Almonds',
];

function TiffinRushGame({
  soundOn,
  onWin,
  onLoss,
}: {
  soundOn: boolean;
  onWin: () => void;
  onLoss: () => void;
}) {
  const [step, setStep] = useState(0);
  const [tray, setTray] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(22);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  useEffect(() => {
    if (status !== 'playing') return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setStatus('lost');
          onLoss();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [status, onLoss]);

  const currentTicket = RUSH_ORDERS[step] || RUSH_ORDERS[0];

  const reset = () => {
    setStep(0);
    setTray([]);
    setTimeLeft(22);
    setStatus('playing');
  };

  const handlePick = (item: string) => {
    if (status !== 'playing') return;
    if (!currentTicket.items.includes(item) || tray.includes(item)) {
      playTone(soundOn, 190, 0.08);
      return;
    }
    const nextTray = [...tray, item];
    playTone(soundOn, 560, 0.06);
    if (nextTray.length === currentTicket.items.length) {
      if (step + 1 >= RUSH_ORDERS.length) {
        setTray(nextTray);
        setStatus('won');
        playTone(soundOn, 880, 0.16);
        onWin();
      } else {
        setStep((s) => s + 1);
        setTray([]);
      }
    } else {
      setTray(nextTray);
    }
  };

  return (
    <div className="space-y-4 max-w-md mx-auto">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono-tabular text-[#FAF7F2]">
          Orders Served: <strong className="text-[#E89B6C]">{step}</strong> / 3
        </span>
        <span className="font-mono-tabular text-[#E89B6C]">Timer: {timeLeft}s</span>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF7F2] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> Restart
        </button>
      </div>

      <div className="bg-[#150F0C] border border-white/10 rounded-2xl p-4 space-y-2">
        <p className="text-xs uppercase tracking-wider text-[#D89B72]">
          Ticket #{step + 1}: {currentTicket.title}
        </p>
        <div className="flex flex-wrap gap-2">
          {currentTicket.items.map((req) => {
            const done = tray.includes(req);
            return (
              <span
                key={req}
                className={`px-3 py-1 rounded-lg text-xs font-medium ${
                  done ? 'bg-[#C86832] text-white' : 'bg-white/10 text-[#D8CEC2]'
                }`}
              >
                {done ? '✓ ' : ''}
                {req}
              </span>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {RUSH_POOL.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => handlePick(item)}
            className="min-h-[44px] px-2 py-2 rounded-xl bg-[#2A1E17] hover:bg-[#C86832] text-[#FAF7F2] text-xs font-medium transition-colors cursor-pointer"
          >
            {item}
          </button>
        ))}
      </div>

      {status !== 'playing' && (
        <div className="rounded-2xl p-3.5 text-center text-sm bg-[#C86832]/20 border border-[#E89B6C]">
          {status === 'won'
            ? 'All 3 Lunchrush Orders Dispatched! Streak +1!'
            : 'Time up! Hit Restart to try again.'}
        </div>
      )}
    </div>
  );
}

/* ==================== 4. DESI FLAVOR TRIVIA ==================== */
const TRIVIA_BANK = [
  {
    q: 'Which traditional steamed modak variety defines Ganesh Chaturthi offerings in Maharashtra?',
    options: ['Ukadiche Modak', 'Baked Cannoli', 'Caramel Flan'],
    answer: 0,
  },
  {
    q: 'Which festive drink made with almonds, rose petals, and saffron defines Holi afternoons?',
    options: ['Kokum Soda', 'Kesar Thandai', 'Butter Espresso'],
    answer: 1,
  },
  {
    q: 'Approximately how much protein does our Chicken & Quinoa Power Bowl give toward daily lift goals?',
    options: ['12g', '24g', '46g'],
    answer: 2,
  },
];

function FlavorTriviaGame({
  soundOn,
  onWin,
  onLoss,
}: {
  soundOn: boolean;
  onWin: () => void;
  onLoss: () => void;
}) {
  const [qIdx, setQIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const reset = () => {
    setQIdx(0);
    setCorrect(0);
    setStatus('playing');
  };

  const handleOption = (optIdx: number) => {
    if (status !== 'playing') return;
    const isRight = optIdx === TRIVIA_BANK[qIdx].answer;
    const nextCorrect = correct + (isRight ? 1 : 0);
    setCorrect(nextCorrect);
    playTone(soundOn, isRight ? 740 : 220, 0.08);

    if (qIdx + 1 >= TRIVIA_BANK.length) {
      if (nextCorrect >= 2) {
        setStatus('won');
        onWin();
      } else {
        setStatus('lost');
        onLoss();
      }
    } else {
      setQIdx((i) => i + 1);
    }
  };

  const q = TRIVIA_BANK[qIdx];

  return (
    <div className="space-y-4 max-w-md mx-auto">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono-tabular text-[#FAF7F2]">
          Question {qIdx + 1} / {TRIVIA_BANK.length}
        </span>
        <span className="font-mono-tabular text-[#E89B6C]">Score: {correct}</span>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF7F2] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> Replay
        </button>
      </div>

      {status === 'playing' ? (
        <div className="bg-[#150F0C] border border-white/10 rounded-2xl p-5 space-y-3">
          <p className="text-sm font-medium text-[#FAF7F2] leading-relaxed">{q.q}</p>
          <div className="space-y-2">
            {q.options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleOption(idx)}
                className="w-full text-left px-4 py-3 rounded-xl bg-[#251B16] hover:bg-[#C86832] text-xs font-medium text-[#FAF7F2] transition-colors cursor-pointer"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl p-4 text-center text-sm bg-[#C86832]/20 border border-[#E89B6C]">
          {status === 'won'
            ? `Scored ${correct}/3! Round Won — Streak +1!`
            : `Scored ${correct}/3. Need at least 2/3 to win — Replay!`}
        </div>
      )}
    </div>
  );
}

/* ==================== 5. THALI SNACK CATCHER ==================== */
function SnackCatcherGame({
  soundOn,
  onWin,
  onLoss,
}: {
  soundOn: boolean;
  onWin: () => void;
  onLoss: () => void;
}) {
  const TARGET_CATCHES = 7;
  const [trayLane, setTrayLane] = useState(2);
  const [drops, setDrops] = useState<{ id: number; lane: number; y: number; good: boolean }[]>([]);
  const [caught, setCaught] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const laneRef = useRef(trayLane);
  laneRef.current = trayLane;

  const reset = useCallback(() => {
    setTrayLane(2);
    setDrops([]);
    setCaught(0);
    setTimeLeft(20);
    setStatus('playing');
  }, []);

  useEffect(() => {
    if (status !== 'playing') return;
    const spawner = setInterval(() => {
      setDrops((prev) => [
        ...prev,
        {
          id: Date.now() + Math.random(),
          lane: Math.floor(Math.random() * 5),
          y: 0,
          good: Math.random() > 0.22,
        },
      ]);
    }, 650);

    const ticker = setInterval(() => {
      setDrops((prev) => {
        const next: typeof prev = [];
        for (const d of prev) {
          const ny = d.y + 12;
          if (ny >= 84 && ny <= 96 && d.lane === laneRef.current) {
            if (d.good) {
              playTone(soundOn, 700, 0.06);
              setCaught((c) => {
                const nc = c + 1;
                if (nc >= TARGET_CATCHES) {
                  setStatus('won');
                  onWin();
                }
                return nc;
              });
            } else {
              playTone(soundOn, 180, 0.08);
              setCaught((c) => Math.max(0, c - 1));
            }
          } else if (ny < 100) {
            next.push({ ...d, y: ny });
          }
        }
        return next;
      });
    }, 110);

    const clock = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setStatus((s) => {
            if (s === 'playing') {
              onLoss();
              return 'lost';
            }
            return s;
          });
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      clearInterval(spawner);
      clearInterval(ticker);
      clearInterval(clock);
    };
  }, [status, soundOn, onWin, onLoss]);

  return (
    <div className="space-y-3 max-w-md mx-auto">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono-tabular text-[#FAF7F2]">
          Caught: <strong className="text-[#E89B6C]">{caught}</strong> / {TARGET_CATCHES}
        </span>
        <span className="font-mono-tabular text-[#E89B6C]">{timeLeft}s left</span>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF7F2] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      <div className="relative h-52 rounded-2xl bg-[#150F0C] border border-white/15 overflow-hidden select-none">
        {drops.map((d) => (
          <div
            key={d.id}
            style={{ left: `${d.lane * 20 + 10}%`, top: `${d.y}%` }}
            className="absolute -translate-x-1/2 text-xl pointer-events-none"
          >
            {d.good ? '🥟' : '🔥'}
          </div>
        ))}
        <div
          style={{ left: `${trayLane * 20 + 10}%` }}
          className="absolute bottom-2 -translate-x-1/2 w-14 h-5 rounded-full bg-[#C86832] border-2 border-[#FAF7F2] flex items-center justify-center text-[10px] font-semibold text-white transition-all duration-100"
        >
          THALI
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {[0, 1, 2, 3, 4].map((lane) => (
          <button
            key={lane}
            type="button"
            onClick={() => setTrayLane(lane)}
            className={`min-h-[40px] rounded-xl text-xs font-mono-tabular cursor-pointer ${
              trayLane === lane
                ? 'bg-[#C86832] text-white'
                : 'bg-white/10 text-[#D8CEC2] hover:bg-white/20'
            }`}
          >
            Lane {lane + 1}
          </button>
        ))}
      </div>

      {status !== 'playing' && (
        <div className="rounded-2xl p-3 text-center text-sm bg-[#C86832]/20 border border-[#E89B6C]">
          {status === 'won'
            ? '7 Hot Momos Caught! Streak +1!'
            : 'Time expired! Tap Reset to try again.'}
        </div>
      )}
    </div>
  );
}

/* ==================== MAIN ARCADE DIALOG BOX ==================== */
export function FoodArcadeModal({
  isOpen,
  winStreak,
  arcadeDiscountPct,
  onClose,
  onRoundWin,
  onRoundLoss,
}: FoodArcadeModalProps) {
  const [activeGame, setActiveGame] = useState<GameId>('match3');
  const [soundOn, setSoundOn] = useState(true);
  const [showRuleArrowBox, setShowRuleArrowBox] = useState(true);
  const [ruleCountdownSec, setRuleCountdownSec] = useState(8);

  // Trigger 7-8 second auto-dismissing rule arrow callout whenever modal opens or a game is clicked
  useEffect(() => {
    if (!isOpen) return;
    setShowRuleArrowBox(true);
    setRuleCountdownSec(8);

    const hideTimer = setTimeout(() => {
      setShowRuleArrowBox(false);
    }, 7800);

    const tick = setInterval(() => {
      setRuleCountdownSec((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    return () => {
      clearTimeout(hideTimer);
      clearInterval(tick);
    };
  }, [isOpen, activeGame]);

  const nextMilestoneText = useMemo(() => {
    if (winStreak >= 3) return 'Max 20% Arcade Streak Discount Active in Your Bag!';
    if (winStreak === 2) return '10% Off Unlocked — Win 1 more consecutive round for 20% Off!';
    return `Win ${2 - winStreak} more consecutive round${2 - winStreak > 1 ? 's' : ''} to unlock 10% Off (3 wins = 20% Off)`;
  }, [winStreak]);

  if (!isOpen) return null;

  const activeMeta = GAMES.find((g) => g.id === activeGame) || GAMES[0];

  const handleSelectGame = (gameId: GameId) => {
    setActiveGame(gameId);
    setShowRuleArrowBox(true);
    setRuleCountdownSec(8);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Savora Food Mini-Games Arcade"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-[1040px] max-h-[92vh] overflow-y-auto rounded-3xl bg-[#FAF7F2] text-[#1A1310] shadow-[0_32px_90px_rgba(0,0,0,0.65)] border border-black/15 p-6 sm:p-8 my-auto">
        {/* Top Modal Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 mb-6 border-b border-black/10">
          <div>
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#8E532E] font-medium mb-1">
              <Gamepad2 className="w-4 h-4 text-[#C86832]" />
              <span>Play &amp; Win Kitchen Discounts</span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1310]">
              Savora Food Mini-Games Arcade
            </h2>
            <p className="text-xs sm:text-sm text-[#594E45] mt-1">
              Win 2 consecutive rounds for <strong>10% off</strong> or 3 consecutive rounds for{' '}
              <strong>20% off</strong> your Order Bag.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="bg-[#1C1410] text-[#FAF7F2] rounded-2xl px-4 py-2 flex items-center gap-2.5">
              <Trophy className="w-4 h-4 text-[#E89B6C]" />
              <div className="text-xs">
                <p className="font-mono-tabular font-semibold">
                  Streak: {winStreak} Wins · {arcadeDiscountPct}% Off
                </p>
                <p className="text-[11px] text-[#D8CEC2]">{nextMilestoneText}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              aria-label={soundOn ? 'Mute game audio' : 'Enable game audio'}
              className="w-10 h-10 rounded-full bg-[#EFE8DD] hover:bg-[#E4DACB] flex items-center justify-center cursor-pointer"
            >
              {soundOn ? (
                <Volume2 className="w-4 h-4 text-[#1A1310]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#7A6F64]" />
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Arcade"
              className="w-10 h-10 rounded-full bg-[#1C1410] hover:bg-[#C86832] text-[#FAF7F2] flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Arcade Body: 5 Game Buttons + Playable Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: 5 Game Picker */}
          <div className="lg:col-span-4 space-y-2.5">
            {GAMES.map((g, i) => {
              const selected = activeGame === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => handleSelectGame(g.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#1C1410] text-[#FAF7F2] border-[#1C1410] shadow-lg'
                      : 'bg-[#F2ECE3] text-[#1A1310] border-black/10 hover:border-[#C86832]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-semibold">
                      0{i + 1}. {g.title}
                    </span>
                    {selected && (
                      <span className="text-[11px] font-mono-tabular text-[#E89B6C]">Active</span>
                    )}
                  </div>
                  <p className={`text-xs mt-0.5 ${selected ? 'text-[#D8CEC2]' : 'text-[#594E45]'}`}>
                    {g.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Playable Stage + Timed Arrow Rule Callout Box */}
          <div className="lg:col-span-8 relative bg-[#1C1410] text-[#FAF7F2] rounded-3xl p-5 sm:p-7 shadow-2xl border border-black/10">
            <div className="mb-4 pb-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#FAF7F2]">
                  {activeMeta.title}
                </h3>
                <p className="text-xs text-[#B5A99B]">{activeMeta.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowRuleArrowBox(true);
                  setRuleCountdownSec(8);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-mono-tabular text-[#E89B6C] cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" />
                <span>Rules (2 Wins = 10% · 3 = 20%)</span>
              </button>
            </div>

            {/* 7-8 Second Arrow Callout Explaining the Clicked Game & Rules */}
            {showRuleArrowBox && (
              <div
                role="note"
                className="relative mb-5 bg-[#FAF7F2] text-[#1A1310] rounded-2xl p-4 shadow-xl border-2 border-[#C86832]"
              >
                {/* Left/Top Pointer Arrow pointing toward game selector / header */}
                <div
                  aria-hidden="true"
                  className="hidden lg:block absolute -left-2.5 top-6 w-4 h-4 bg-[#FAF7F2] border-l-2 border-b-2 border-[#C86832] rotate-45"
                />
                <div
                  aria-hidden="true"
                  className="lg:hidden absolute -top-2.5 left-8 w-4 h-4 bg-[#FAF7F2] border-l-2 border-t-2 border-[#C86832] rotate-45"
                />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#C86832]">
                      {activeMeta.ruleHeading}
                    </p>
                    <p className="text-xs sm:text-sm text-[#3D352E] leading-relaxed mt-1">
                      {activeMeta.ruleDetails}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono-tabular text-[11px] text-[#7A6F64]">
                      {ruleCountdownSec}s
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowRuleArrowBox(false)}
                      aria-label="Close game rules callout"
                      className="w-6 h-6 rounded-full hover:bg-black/10 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5 text-[#594E45]" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeGame === 'match3' && (
              <Match3Game
                soundOn={soundOn}
                onWin={() => onRoundWin(activeMeta.title)}
                onLoss={() => onRoundLoss(activeMeta.title)}
              />
            )}
            {activeGame === 'memory' && (
              <MemoryPairsGame
                soundOn={soundOn}
                onWin={() => onRoundWin(activeMeta.title)}
                onLoss={() => onRoundLoss(activeMeta.title)}
              />
            )}
            {activeGame === 'rush' && (
              <TiffinRushGame
                soundOn={soundOn}
                onWin={() => onRoundWin(activeMeta.title)}
                onLoss={() => onRoundLoss(activeMeta.title)}
              />
            )}
            {activeGame === 'trivia' && (
              <FlavorTriviaGame
                soundOn={soundOn}
                onWin={() => onRoundWin(activeMeta.title)}
                onLoss={() => onRoundLoss(activeMeta.title)}
              />
            )}
            {activeGame === 'catcher' && (
              <SnackCatcherGame
                soundOn={soundOn}
                onWin={() => onRoundWin(activeMeta.title)}
                onLoss={() => onRoundLoss(activeMeta.title)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
