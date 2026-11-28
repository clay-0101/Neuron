import bg from "../assets/bg-dots.webp";

/** Fixed dotted background image with a soft dark wash for readability. */
export function PageBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-0">
      <img src={bg} alt="" className="h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/20 to-transparent" />
    </div>
  );
}
