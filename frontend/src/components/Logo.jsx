/** Neuron mark: eight bars radiating from a centre point. */
export function LogoMark({ size = 28, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="square">
        <path d="M16 3v8M16 21v8M3 16h8M21 16h8" />
        <path d="M7 7l5.5 5.5M19.5 19.5L25 25M25 7l-5.5 5.5M12.5 19.5L7 25" opacity=".55" />
      </g>
    </svg>
  );
}

export function Logo({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 font-semibold tracking-tight text-white ${className}`}>
      <LogoMark size={20} />
      Neuron
    </span>
  );
}
