import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import type { CrowdDropItem, UserProfile } from '../types/index.ts';
import { DishImage } from './DishImage.tsx';

interface HeroSemicircleProps {
  dishes: CrowdDropItem[];
  charityMealsFunded: number;
  userProfile: UserProfile | null;
  onSelectDish: (dish: CrowdDropItem) => void;
  onExploreCrowdDrops: () => void;
  onExploreSurplus: () => void;
  onOpenSignUp: () => void;
}

export function HeroSemicircle({
  dishes,
  charityMealsFunded,
  userProfile,
  onSelectDish,
  onExploreCrowdDrops,
  onExploreSurplus,
  onOpenSignUp,
}: HeroSemicircleProps) {
  const showcaseDishes = dishes.slice(0, 6);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches || isPaused || showcaseDishes.length === 0) {
      return;
    }

    let frameId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const deltaSec = (now - lastTime) / 1000;
      lastTime = now;
      setRotationDeg((prev) => (prev + deltaSec * 11) % 360);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPaused, showcaseDishes.length]);

  const count = showcaseDishes.length || 1;
  const stepDeg = 360 / count;

  let activeIndex = 0;
  let smallestDist = 999;
  let activeSignedOffset = 0;

  showcaseDishes.forEach((_, idx) => {
    const rawAngle = (idx * stepDeg + rotationDeg) % 360;
    const normalized = rawAngle < 0 ? rawAngle + 360 : rawAngle;
    const signed = normalized - 180;
    const dist = Math.abs(signed);
    if (dist < smallestDist) {
      smallestDist = dist;
      activeIndex = idx;
      activeSignedOffset = signed;
    }
  });

  const activeDish = showcaseDishes[activeIndex];
  const clampedOffset = Math.max(-28, Math.min(28, activeSignedOffset));
  const boxTranslateY = -clampedOffset * 1.35;
  const boxOpacity =
    smallestDist <= 18 ? 1 : Math.max(0.15, 1 - (smallestDist - 18) / 14);

  const rotateByStep = (direction: number) => {
    setRotationDeg((prev) => prev + direction * stepDeg);
  };

  return (
    <section
      id="top"
      className="relative bg-[#150F0C] text-[#FAF7F2] overflow-hidden pt-10 pb-20 lg:pt-14 lg:pb-24 min-h-[680px] flex flex-col lg:flex-row lg:items-center"
    >
      {/* Left Editorial Column inside centered max-w container (pointer-events-none on wrapper so right semicircle receives clicks) */}
      <div className="max-w-[1240px] w-full mx-auto px-6 relative z-20 pointer-events-none">
        <div className="lg:w-[46%] xl:w-[47%] pointer-events-auto">
          <p className="text-xs uppercase tracking-[0.2em] text-[#D89B72] mb-3.5">
            Savora · Collective Dining, Homemade Tiffins &amp; Food Rescue
          </p>

          <h1
            className="font-display text-4xl sm:text-5xl lg:text-[3.05rem] leading-[1.08] font-semibold text-[#FAF7F2] mb-5"
            style={{ textWrap: 'balance' }}
          >
            Cravings United. Homemade Comfort. Unbeatable Prices.
          </h1>

          <p className="text-sm sm:text-base text-[#D8CEC2] leading-relaxed max-w-xl mb-7">
            Why pay full price or eat alone when your whole campus eats better together? Team up on
            live <strong className="text-[#FAF7F2]">CrowdDrops</strong>, chase{' '}
            <strong className="text-[#E89B6C]">Surprise Bags &amp; After-7PM Fresh</strong> drops
            straight from evening ovens, hit fitness goals with{' '}
            <strong className="text-[#FAF7F2]">46g Protein Gym Bowls</strong>, and lock in daily{' '}
            <strong className="text-[#FAF7F2]">homemade tiffins</strong> or authentic{' '}
            <strong className="text-[#FAF7F2]">festival feasts</strong> on your own clock. Even a
            last-minute kitchen cancellation gets rescued in minutes—while winning Arcade streaks,
            funding NGO meals, and splitting group bills in a tap.
          </p>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 mb-7">
            <button
              type="button"
              onClick={onExploreCrowdDrops}
              className="inline-flex items-center gap-2 px-4.5 py-3 rounded-full bg-[#C86832] hover:bg-[#B45824] text-white font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore CrowdDrops</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onExploreSurplus}
              className="inline-flex items-center gap-2 px-4.5 py-3 rounded-full border border-white/20 hover:border-[#C86832] text-[#FAF7F2] font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Surprise Bags</span>
            </button>

            <button
              type="button"
              onClick={onOpenSignUp}
              className="inline-flex items-center gap-2 px-4.5 py-3 rounded-full bg-[#FAF7F2] hover:bg-[#EFE8DD] text-[#1A1310] font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {userProfile ? (
                <>
                  <UserCheck className="w-4 h-4 text-[#C86832]" />
                  <span>{userProfile.name.split(' ')[0]}</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 text-[#C86832]" />
                  <span>Sign Up · Location</span>
                </>
              )}
            </button>
          </div>

          {userProfile && (
            <button
              type="button"
              onClick={onOpenSignUp}
              className="inline-flex items-center gap-2 text-xs text-[#E89B6C] hover:text-white mb-6 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Delivering to: {userProfile.location} (Change)</span>
            </button>
          )}

          {/* Concise proof strip — unboxed typographic hierarchy */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-5 gap-y-4 pt-5 border-t border-white/10 max-w-2xl">
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-[#FAF7F2]">38%</p>
              <p className="text-xs text-[#B5A99B] mt-1">Avg CrowdDrop savings</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-[#FAF7F2]">₹299–₹999</p>
              <p className="text-xs text-[#B5A99B] mt-1">Mystery surprise bags</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-[#FAF7F2]">
                {charityMealsFunded}+
              </p>
              <p className="text-xs text-[#B5A99B] mt-1">NGO meals funded today</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-[#FAF7F2]">7-Day</p>
              <p className="text-xs text-[#B5A99B] mt-1">Homemade tiffin plans</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-[#FAF7F2]">46g</p>
              <p className="text-xs text-[#B5A99B] mt-1">Protein gym bowls &amp; shakes</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-[#FAF7F2]">32</p>
              <p className="text-xs text-[#B5A99B] mt-1">Indian festival kitchens</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-[#FAF7F2]">20% Off</p>
              <p className="text-xs text-[#B5A99B] mt-1">Food Arcade win streaks</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-[#FAF7F2]">15 Min</p>
              <p className="text-xs text-[#B5A99B] mt-1">Auto order recovery ETA</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Edge Flush Wider Rotating Semicircle + Larger Food Circles + Adjacent Details Box */}
      <div className="mt-10 lg:mt-0 w-full lg:w-[58%] xl:w-[56%] lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2 z-30 flex flex-col items-end select-none">
        <div className="relative w-full h-[540px] sm:h-[640px] overflow-hidden">
          {/* Larger Chocolate Brown (#7f4e1e) Semicircle starting flush from the right edge & expanding further toward center */}
          <div className="absolute top-1/2 -translate-y-1/2 right-[-315px] sm:right-[-335px] w-[650px] h-[650px] sm:w-[760px] sm:h-[760px]">
            {/* Solid Chocolate Brown Semicircle Disc */}
            <div className="absolute inset-4 rounded-full bg-[#7f4e1e] border border-[#A66B33]/60 shadow-[inset_0_0_70px_rgba(32,16,4,0.65),0_0_60px_rgba(0,0,0,0.5)]" />
            {/* Outer orbital guide track */}
            <div className="absolute inset-0 rounded-full border border-dashed border-[#E8B27D]/55" />
            {/* Inner subtle ring with traditional Alpona semicircle design */}
            <div className="absolute inset-24 rounded-full border border-[#5D3612] bg-[#6B3F16]/85 overflow-hidden pointer-events-none flex items-center justify-center">
              <svg
                viewBox="0 0 600 600"
                className="w-full h-full opacity-90"
                aria-hidden="true"
              >
                {/* Outer pearl dots & scalloped Alpona arch rim */}
                {Array.from({ length: 36 }).map((_, i) => {
                  const angle = (i * 10 * Math.PI) / 180;
                  const nextAngle = ((i + 1) * 10 * Math.PI) / 180;
                  const midAngle = ((i + 0.5) * 10 * Math.PI) / 180;
                  const rBase = 272;
                  const rArchCtrl = 294;
                  const x1 = 300 + Math.cos(angle) * rBase;
                  const y1 = 300 + Math.sin(angle) * rBase;
                  const x2 = 300 + Math.cos(nextAngle) * rBase;
                  const y2 = 300 + Math.sin(nextAngle) * rBase;
                  const cx = 300 + Math.cos(midAngle) * rArchCtrl;
                  const cy = 300 + Math.sin(midAngle) * rArchCtrl;
                  const dotX = 300 + Math.cos(midAngle) * 278;
                  const dotY = 300 + Math.sin(midAngle) * 278;
                  const tipX = 300 + Math.cos(angle) * 290;
                  const tipY = 300 + Math.sin(angle) * 290;
                  return (
                    <g key={`rim-${i}`}>
                      <path
                        d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`}
                        fill="none"
                        stroke="#FAF7F2"
                        strokeOpacity="0.34"
                        strokeWidth="1.25"
                      />
                      <circle cx={dotX} cy={dotY} r="2.1" fill="#F3DEC4" fillOpacity="0.45" />
                      <circle cx={tipX} cy={tipY} r="1.4" fill="#E8B27D" fillOpacity="0.5" />
                    </g>
                  );
                })}

                {/* Fine double concentric Alpona rings */}
                <circle
                  cx="300"
                  cy="300"
                  r="264"
                  fill="none"
                  stroke="#FAF7F2"
                  strokeOpacity="0.25"
                  strokeWidth="1"
                />
                <circle
                  cx="300"
                  cy="300"
                  r="256"
                  fill="none"
                  stroke="#E8B27D"
                  strokeOpacity="0.32"
                  strokeWidth="1"
                  strokeDasharray="3 5"
                />

                {/* Outer lotus petal & kalka paisley ring (24 motifs) */}
                {Array.from({ length: 24 }).map((_, i) => {
                  const deg = i * 15;
                  return (
                    <g key={`outer-petal-${i}`} transform={`rotate(${deg} 300 300)`}>
                      <path
                        d="M 300 50 C 312 72, 314 92, 300 108 C 286 92, 288 72, 300 50 Z"
                        fill="#FAF7F2"
                        fillOpacity="0.06"
                        stroke="#FAF7F2"
                        strokeOpacity="0.36"
                        strokeWidth="1.25"
                      />
                      <path
                        d="M 300 62 L 300 98"
                        stroke="#F3DEC4"
                        strokeOpacity="0.3"
                        strokeWidth="1"
                      />
                      <circle cx="300" cy="43" r="2.2" fill="#FAF7F2" fillOpacity="0.42" />
                      <circle cx="308" cy="116" r="1.5" fill="#E8B27D" fillOpacity="0.45" />
                    </g>
                  );
                })}

                {/* Middle small inner semicircle band with diamond florets */}
                <circle
                  cx="300"
                  cy="300"
                  r="188"
                  fill="none"
                  stroke="#FAF7F2"
                  strokeOpacity="0.36"
                  strokeWidth="1.3"
                />
                <circle
                  cx="300"
                  cy="300"
                  r="180"
                  fill="none"
                  stroke="#E8B27D"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />

                {Array.from({ length: 20 }).map((_, i) => {
                  const deg = i * 18;
                  return (
                    <g key={`mid-floret-${i}`} transform={`rotate(${deg} 300 300)`}>
                      <path
                        d="M 300 120 Q 309 134 300 148 Q 291 134 300 120 Z"
                        fill="none"
                        stroke="#F5E5D0"
                        strokeOpacity="0.42"
                        strokeWidth="1.15"
                      />
                      <circle cx="300" cy="134" r="1.8" fill="#FAF7F2" fillOpacity="0.5" />
                      <circle cx="315" cy="126" r="1.3" fill="#E8B27D" fillOpacity="0.45" />
                    </g>
                  );
                })}

                {/* Inner smaller Alpona semicircle rosette */}
                <circle
                  cx="300"
                  cy="300"
                  r="146"
                  fill="none"
                  stroke="#FAF7F2"
                  strokeOpacity="0.35"
                  strokeWidth="1.2"
                  strokeDasharray="2 4"
                />
                <circle
                  cx="300"
                  cy="300"
                  r="134"
                  fill="none"
                  stroke="#FAF7F2"
                  strokeOpacity="0.42"
                  strokeWidth="1.3"
                />
                {Array.from({ length: 16 }).map((_, i) => {
                  const deg = i * 22.5;
                  return (
                    <g key={`inner-lotus-${i}`} transform={`rotate(${deg} 300 300)`}>
                      <path
                        d="M 300 172 C 309 186, 309 202, 300 214 C 291 202, 291 186, 300 172 Z"
                        fill="#FAF7F2"
                        fillOpacity="0.08"
                        stroke="#FAF7F2"
                        strokeOpacity="0.45"
                        strokeWidth="1.2"
                      />
                      <circle cx="300" cy="164" r="1.8" fill="#E8B27D" fillOpacity="0.55" />
                    </g>
                  );
                })}
                <circle
                  cx="300"
                  cy="300"
                  r="82"
                  fill="none"
                  stroke="#FAF7F2"
                  strokeOpacity="0.38"
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            {/* Rotating orbital plate carrier — pauses ONLY when cursor hovers a food circle; clicking opens DishDetailModal */}
            <div
              className="absolute inset-0 will-change-transform"
              style={{ transform: `rotate(${rotationDeg}deg)` }}
            >
              {showcaseDishes.map((dish, index) => {
                const baseAngle = index * stepDeg;
                const rad = (baseAngle * Math.PI) / 180;
                const radius = 322;
                const x = Math.cos(rad) * radius;
                const y = Math.sin(rad) * radius;
                const isFocused = index === activeIndex;

                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => onSelectDish(dish)}
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                    aria-label={`Order or inspect ${dish.name}`}
                    style={{
                      left: `calc(50% + ${x}px)`,
                      top: `calc(50% + ${y}px)`,
                      transform: `translate(-50%, -50%) rotate(${-rotationDeg}deg) scale(${
                        isFocused ? 1.18 : 0.88
                      })`,
                    }}
                    className={`absolute rounded-full overflow-hidden transition-transform duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FAF7F2] ${
                      isFocused
                        ? 'w-36 h-36 sm:w-44 sm:h-44 ring-4 ring-[#FAF7F2] shadow-[0_24px_55px_rgba(0,0,0,0.85)] z-20'
                        : 'w-28 h-28 sm:w-32 sm:h-32 ring-2 ring-[#FAF7F2]/35 opacity-92 hover:opacity-100 shadow-xl z-10'
                    }`}
                  >
                    <DishImage
                      src={dish.imageUrl}
                      alt={dish.name}
                      className="w-full h-full object-cover rounded-full"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Info Box positioned closely beside the middle food circle, moving slightly up with it */}
          {activeDish && (
            <div
              key={activeDish.id}
              style={{
                transform: `translateY(calc(-50% + ${boxTranslateY}px))`,
                opacity: boxOpacity,
              }}
              className="absolute right-[345px] sm:right-[492px] top-1/2 z-30 w-[215px] xl:w-[245px] bg-[#1C1410]/96 backdrop-blur-md border border-[#C86832]/50 rounded-2xl p-4 shadow-[0_20px_45px_rgba(0,0,0,0.75)] transition-opacity duration-200 will-change-transform"
            >
              <div className="flex items-center justify-between text-xs text-[#D89B72] mb-1">
                <span className="truncate pr-2">{activeDish.restaurant}</span>
                <span className="font-mono-tabular shrink-0">
                  {activeDish.currentCount}/{activeDish.targetCount}
                </span>
              </div>
              <h2 className="font-display text-base sm:text-lg font-semibold text-[#FAF7F2] leading-snug line-clamp-2 mb-2">
                {activeDish.name}
              </h2>
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2 font-mono-tabular">
                  <span className="text-lg font-semibold text-[#FAF7F2]">
                    ₹{activeDish.dropPrice}
                  </span>
                  <span className="text-xs text-[#9E9185] line-through">
                    ₹{activeDish.regularPrice}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectDish(activeDish)}
                  className="text-xs font-medium text-[#E89B6C] hover:text-white inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <span>Order</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Semicircle Orbital Controls positioned neatly below the right arc */}
        <div className="flex items-center gap-2 pr-6 -mt-4 z-30">
          <button
            type="button"
            onClick={() => rotateByStep(-1)}
            aria-label="Rotate semicircle backward"
            className="w-9 h-9 rounded-full border border-white/15 hover:border-[#C86832] flex items-center justify-center text-[#D8CEC2] hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? 'Resume semicircle rotation' : 'Pause semicircle rotation'}
            className="w-9 h-9 rounded-full border border-white/15 hover:border-[#C86832] flex items-center justify-center text-[#D8CEC2] hover:text-white transition-colors cursor-pointer"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => rotateByStep(1)}
            aria-label="Rotate semicircle forward"
            className="w-9 h-9 rounded-full border border-white/15 hover:border-[#C86832] flex items-center justify-center text-[#D8CEC2] hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
