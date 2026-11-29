interface EmblemMarkProps {
  className?: string;
}

export function EmblemMark({ className = 'w-8 h-8' }: EmblemMarkProps) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <polygon
        points="46,10 154,10 190,46 190,154 154,190 46,190 10,154 10,46"
        stroke="#394250"
        strokeWidth="4"
        fill="#07080A"
      />
      <path d="M80 34L34 100L80 166H58L12 100L58 34H80Z" fill="#E6ECF4" />
      <path d="M86 58L56 100L86 142H73L43 100L73 58H86Z" fill="#848E9E" opacity="0.7" />
      <path d="M120 34H142L188 100L142 166H120L166 100L120 34Z" fill="#A6B0BF" />
      <path d="M114 58H127L157 100L127 142H114L144 100L114 58Z" fill="#5D6675" opacity="0.75" />
      <rect x="95" y="20" width="10" height="160" fill="#D95D24" />
      <path
        d="M100 72L128 100L100 128L72 100L100 72Z"
        fill="#0B0D10"
        stroke="#EA7338"
        strokeWidth="4"
      />
      <path d="M100 84L116 100L100 116L84 100L100 84Z" fill="#EA7338" />
    </svg>
  );
}

interface GameLogoLockupProps {
  compact?: boolean;
  centered?: boolean;
}

export function GameLogoLockup({ compact = false, centered = false }: GameLogoLockupProps) {
  return (
    <div
      className={`flex flex-col ${centered ? 'items-center text-center' : 'items-start text-left'}`}
    >
      <div
        className={`flex items-center ${compact ? 'gap-3.5' : 'gap-4 sm:gap-5'} ${
          centered ? 'flex-col sm:flex-row' : ''
        }`}
      >
        <div
          className={`shrink-0 border border-[#2F3744] bg-[#0B0D10]/95 p-2 shadow-lg ${
            compact ? 'h-14 w-14' : 'h-16 w-16 sm:h-20 sm:w-20'
          }`}
        >
          <EmblemMark className="h-full w-full" />
        </div>

        <div
          className={`hidden sm:block w-px bg-[#2D3440] ${compact ? 'h-12' : 'h-16'}`}
          aria-hidden="true"
        />

        <div>
          <p
            className={`font-display font-semibold tracking-[0.38em] text-[#9CA5B4] ${
              compact ? 'text-xs' : 'text-xs sm:text-sm'
            }`}
          >
            THE LAST
          </p>
          <h1
            className={`font-display font-bold tracking-[0.07em] text-[#ECEFF5] leading-none ${
              compact ? 'mt-1 text-2xl sm:text-4xl' : 'mt-1 text-3xl sm:text-5xl lg:text-[3.35rem]'
            }`}
          >
            PROGRAMMER
          </h1>
          <div
            className={`mt-2.5 flex items-center gap-2 ${centered ? 'justify-center sm:justify-start' : ''}`}
            aria-hidden="true"
          >
            <span className="h-[3px] w-16 bg-[#D95D24]" />
            <span className="h-px flex-1 max-w-[180px] bg-[#2D3440]" />
          </div>
          <p
            className={`mt-2.5 font-sans-body font-medium tracking-[0.18em] text-[#A8B1C0] uppercase ${
              compact ? 'text-[11px]' : 'text-xs sm:text-[13px]'
            }`}
          >
            One World. One Survivor. One Last Chance.
          </p>
        </div>
      </div>
    </div>
  );
}
