export function Logo({
  inverted = false,
  compact = false,
  onClick,
}: {
  inverted?: boolean;
  compact?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 text-left group focus:outline-none"
      aria-label="UzhavanKart Home"
    >
      <div
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
          inverted
            ? "bg-white/15 border border-white/25 text-white"
            : "bg-[#1B5E20] text-white shadow-sm"
        }`}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-[#8BC34A]"
        >
          <path d="M12 21V11" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M12 13C12 8.5 15.5 5 20 5C20 9.5 16.5 13 12 13Z"
            fill="currentColor"
            fillOpacity="0.9"
          />
          <path d="M12 15C12 11.2 9 8.2 5 8.2C5 12 8 15 12 15Z" fill="#FFFFFF" fillOpacity="0.92" />
          <path d="M6.5 20.5H17.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <span
            className={`font-heading block text-lg font-bold tracking-wide ${
              inverted ? "text-white" : "text-[#1B5E20]"
            }`}
          >
            UzhavanKart
          </span>
          <span
            className={`block text-[10px] font-medium tracking-widest uppercase ${
              inverted ? "text-white/75" : "text-[#795548]"
            }`}
          >
            Smart Farming Tools
          </span>
        </div>
      )}
    </button>
  );
}
