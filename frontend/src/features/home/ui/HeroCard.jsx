import hand from "../../../assets/hand-dots.webp";

/** Tall rounded card with the dotted hand artwork. */
export function HeroCard() {
  return (
    <aside className="relative min-h-[460px] overflow-hidden rounded-[28px] border border-line bg-card">
      <img src={hand} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />

      <p className="relative z-10 pt-7 text-center text-3xl font-semibold tracking-tight">Neuron</p>

      <div className="absolute inset-x-0 bottom-0 z-10 px-7 pb-6">
        <h2 className="text-center font-serif text-5xl leading-[0.95] text-[#f3ecdc]">
          Think it through.
          <br />
          Then make it real.
        </h2>
        <div className="mt-8 flex justify-between font-mono text-[10px] uppercase tracking-wider text-white/40">
          <span>neuron.ai</span>
          <span>workspace</span>
        </div>
      </div>
    </aside>
  );
}
