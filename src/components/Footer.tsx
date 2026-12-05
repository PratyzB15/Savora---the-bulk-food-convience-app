'use client';

interface FooterProps {
  onOpenArcade: () => void;
}

export function Footer({ onOpenArcade }: FooterProps) {
  return (
    <footer className="bg-[#150F0C] text-[#D8CEC2] border-t border-white/10 py-12">
      <div className="max-w-[1240px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-display text-xl font-semibold text-[#FAF7F2]">Savora</p>
          <p className="text-xs text-[#9E9185] mt-1">
            Collective CrowdDrops, zero-waste bakery &amp; surprise bags, automatic order recovery,
            scheduled pickups, daily homemade tiffins, NGO bulk meals, and group bill splitting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-[#B5A99B]">
          <a href="#crowddrops" className="hover:text-[#FAF7F2] transition-colors">
            CrowdDrops
          </a>
          <a href="#tiffin" className="hover:text-[#FAF7F2] transition-colors">
            Tiffins
          </a>
          <a href="#gym" className="hover:text-[#FAF7F2] transition-colors">
            Gym Fuel
          </a>
          <a href="#surplus" className="hover:text-[#FAF7F2] transition-colors">
            After-7PM Fresh (7PM+)
          </a>
          <a href="#festivals" className="hover:text-[#FAF7F2] transition-colors">
            Festivals
          </a>
          <a href="#charity" className="hover:text-[#FAF7F2] transition-colors">
            Charity
          </a>
          <a href="#recovery" className="hover:text-[#FAF7F2] transition-colors">
            Order Recovery
          </a>
          <a href="#schedule" className="hover:text-[#FAF7F2] transition-colors">
            Schedule Order
          </a>
          <button
            type="button"
            onClick={onOpenArcade}
            className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
          >
            Arcade
          </button>
          <a href="#billsplit" className="hover:text-[#FAF7F2] transition-colors">
            Bill Split
          </a>
        </div>
      </div>
    </footer>
  );
}
