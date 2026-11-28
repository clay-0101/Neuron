/** Underlined input with a small label, matching the auth screen style. */
export function AuthField({ label, id, trailing, ...inputProps }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-[11px] font-semibold">
        {label}
      </label>
      <div className="relative border-b border-white/25 transition-colors focus-within:border-white">
        <input
          id={id}
          name={id}
          required
          className="w-full bg-transparent py-2 pr-8 text-base text-ink outline-none placeholder:text-white/30"
          {...inputProps}
        />
        {trailing && <span className="absolute right-0 top-1/2 -translate-y-1/2">{trailing}</span>}
      </div>
    </div>
  );
}
