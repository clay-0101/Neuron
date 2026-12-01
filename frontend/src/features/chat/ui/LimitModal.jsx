// Popup shown when the user has used up their daily message limit
export function LimitModal({ onClose }) {
  return (
    // Full-screen dark overlay, centered content
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
      <div className="panel w-full max-w-sm rounded-3xl p-6 text-center">
        <h2 className="text-lg font-semibold">Daily limit reached</h2>
        <p className="mt-2 text-sm text-white/60">
          You have used all your messages for today. Please try again tomorrow.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-5 rounded-full bg-white px-5 py-2 text-black"
        >
          OK
        </button>
      </div>
    </div>
  );
}