export function Footer() {
  return (
    <footer className="bg-[#150F0C] text-[#D8CEC2] border-t border-white/10 py-12">
      <div className="max-w-[1240px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-display text-xl font-semibold text-[#FAF7F2]">Savora</p>
          <p className="text-xs text-[#9E9185] mt-1">
            Collective CrowdDrops, zero-waste bakery &amp; surprise bags, daily homemade tiffins,
            NGO bulk meals, and group bill splitting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#B5A99B]">
          <a href="#crowddrops" className="hover:text-[#FAF7F2] transition-colors">
            CrowdDrops
          </a>
          <a href="#surplus" className="hover:text-[#FAF7F2] transition-colors">
            Surplus &amp; Surprise Bags
          </a>
          <a href="#charity" className="hover:text-[#FAF7F2] transition-colors">
            Charity
          </a>
          <a href="#tiffin" className="hover:text-[#FAF7F2] transition-colors">
            Tiffins
          </a>
          <a href="#billsplit" className="hover:text-[#FAF7F2] transition-colors">
            Bill Split
          </a>
        </div>
      </div>
    </footer>
  );
}
