import logoImg from "../assets/logo.jpg";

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
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white transition-transform duration-200 group-hover:scale-105 ${
          inverted
            ? "border border-white/25 shadow-sm"
            : "border border-[#1B5E20]/15 shadow-sm"
        }`}
      >
        <img
          src={logoImg}
          alt="UzhavanKart logo"
          className="h-full w-full object-contain p-0.5"
        />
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
