import React from 'react';

function BoyMascotSvg() {
  return (
    <svg viewBox="0 0 100 120" className="w-14 h-16 sm:w-16 sm:h-[72px] overflow-visible drop-shadow-[0_4px_6px_rgba(0,0,0,0.32)]">
      {/* Ground shadow */}
      <ellipse cx="50" cy="114" rx="18" ry="3.5" fill="rgba(0,0,0,0.28)" className="mascot-shadow" />

      <g className="mascot-body-bob">
        {/* Back Arm (Left arm) */}
        <g style={{ transformOrigin: '42px 58px' }} className="mascot-arm-back">
          <path d="M42 58 Q30 68 25 76" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M31 69 L24 78" stroke="#FFD6A5" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="23" cy="80" r="4.8" fill="#FFD6A5" stroke="#E0A96D" strokeWidth="0.8" />
        </g>

        {/* Back Leg */}
        <g style={{ transformOrigin: '45px 86px' }} className="mascot-leg-back">
          <rect x="40" y="84" width="9" height="17" rx="4" fill="#FFD6A5" />
          <rect x="40" y="96" width="9" height="6" rx="2" fill="#FFFFFF" />
          <ellipse cx="47" cy="105" rx="9" ry="4.8" fill="#1F2430" />
        </g>

        {/* Front Leg */}
        <g style={{ transformOrigin: '55px 86px' }} className="mascot-leg-front">
          <rect x="51" y="84" width="9" height="17" rx="4" fill="#FFD6A5" />
          <rect x="51" y="96" width="9" height="6" rx="2" fill="#FFFFFF" />
          <ellipse cx="58" cy="105" rx="9" ry="4.8" fill="#1F2430" />
        </g>

        {/* Red SD Shorts */}
        <path d="M35 76 L65 76 L67 91 L52 91 L50 86 L48 91 L33 91 Z" fill="#E11D48" stroke="#9F1239" strokeWidth="1" strokeLinejoin="round" />

        {/* White SD Shirt */}
        <path d="M36 52 Q50 49 64 52 L66 77 L34 77 Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
        {/* Red Tie */}
        <polygon points="50,53 53.5,57 52,70 50,73 48,70 46.5,57" fill="#E11D48" />
        <polygon points="48,52 52,52 51,56 49,56" fill="#BE123C" />

        {/* Head Group (bobs & tilts independently) */}
        <g style={{ transformOrigin: '50px 48px' }} className="mascot-head-bob">
          {/* Ear */}
          <circle cx="31" cy="34" r="4.5" fill="#FFD6A5" />
          {/* Face */}
          <circle cx="50" cy="31" r="20" fill="#FFD6A5" stroke="#E5B27C" strokeWidth="0.9" />
          {/* Black Hair & Bangs */}
          <path d="M30 28 C30 14, 70 14, 70 28 C64 21, 58 25, 52 21 C46 25, 38 22, 30 28 Z" fill="#1E1E24" />
          {/* Red SD Cap */}
          <path d="M31 23 C33 9, 67 9, 69 23 Z" fill="#E11D48" stroke="#9F1239" strokeWidth="0.9" />
          {/* Cap Visor pointing right (running direction) */}
          <path d="M58 19 Q76 19 79 25 Q68 27 57 23 Z" fill="#DC2626" stroke="#9F1239" strokeWidth="0.8" />
          {/* Eyes (blinking) */}
          <g className="mascot-blink" style={{ transformOrigin: '52px 32px' }}>
            <ellipse cx="47" cy="32" rx="3.4" ry="3.8" fill="#FFFFFF" stroke="#1E1E24" strokeWidth="0.8" />
            <circle cx="48.2" cy="32" r="1.8" fill="#1E1E24" />
            <circle cx="48.8" cy="31.2" r="0.6" fill="#FFFFFF" />
            <ellipse cx="58" cy="32" rx="3.4" ry="3.8" fill="#FFFFFF" stroke="#1E1E24" strokeWidth="0.8" />
            <circle cx="59.2" cy="32" r="1.8" fill="#1E1E24" />
            <circle cx="59.8" cy="31.2" r="0.6" fill="#FFFFFF" />
          </g>
          {/* Rosy cheeks */}
          <ellipse cx="40" cy="38" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="63" cy="38" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.65" />
          {/* Happy open smile */}
          <path d="M47 39 Q53 46 59 39 Z" fill="#FB7185" stroke="#BE123C" strokeWidth="0.8" />
          <path d="M50 42 Q53 44.5 56 42" stroke="#FDBA74" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </g>

        {/* Front Arm (Right arm) */}
        <g style={{ transformOrigin: '58px 58px' }} className="mascot-arm-front">
          <path d="M58 58 Q70 65 75 56" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M68 62 L76 54" stroke="#FFD6A5" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="77" cy="52" r="4.8" fill="#FFD6A5" stroke="#E0A96D" strokeWidth="0.8" />
        </g>
      </g>
    </svg>
  );
}

function GirlMascotSvg() {
  return (
    <svg viewBox="0 0 100 120" className="w-14 h-16 sm:w-16 sm:h-[72px] overflow-visible drop-shadow-[0_4px_6px_rgba(0,0,0,0.32)]">
      {/* Ground shadow */}
      <ellipse cx="50" cy="114" rx="18" ry="3.5" fill="rgba(0,0,0,0.28)" className="mascot-shadow" />

      <g className="mascot-body-bob" style={{ animationDelay: '0.18s' }}>
        {/* Back Hair Flow */}
        <path d="M27 32 C22 46, 26 56, 36 55 L64 55 C74 56, 78 46, 73 32 Z" fill="#1E1E24" className="mascot-head-bob" style={{ transformOrigin: '50px 48px' }} />

        {/* Back Arm */}
        <g style={{ transformOrigin: '42px 58px', animationDelay: '0.18s' }} className="mascot-arm-back">
          <path d="M42 58 Q30 68 25 76" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M31 69 L24 78" stroke="#FFD6A5" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="23" cy="80" r="4.8" fill="#FFD6A5" stroke="#E0A96D" strokeWidth="0.8" />
        </g>

        {/* Back Leg */}
        <g style={{ transformOrigin: '45px 86px', animationDelay: '0.18s' }} className="mascot-leg-back">
          <rect x="40" y="84" width="8.5" height="17" rx="4" fill="#FFD6A5" />
          <rect x="40" y="96" width="8.5" height="6" rx="2" fill="#FFFFFF" />
          <ellipse cx="47" cy="105" rx="9" ry="4.8" fill="#1F2430" />
        </g>

        {/* Front Leg */}
        <g style={{ transformOrigin: '55px 86px', animationDelay: '0.18s' }} className="mascot-leg-front">
          <rect x="51" y="84" width="8.5" height="17" rx="4" fill="#FFD6A5" />
          <rect x="51" y="96" width="8.5" height="6" rx="2" fill="#FFFFFF" />
          <ellipse cx="58" cy="105" rx="9" ry="4.8" fill="#1F2430" />
        </g>

        {/* Red SD Skirt */}
        <path d="M35 75 L65 75 L70 93 Q50 96 30 93 Z" fill="#E11D48" stroke="#9F1239" strokeWidth="1" strokeLinejoin="round" />

        {/* White SD Shirt + Pocket + Red Tie */}
        <path d="M36 52 Q50 49 64 52 L66 76 L34 76 Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
        <rect x="55" y="59" width="6.5" height="7" rx="1" fill="none" stroke="#64748B" strokeWidth="1" />
        <polygon points="48,53 51.5,57 50,70 48,73 46,70 44.5,57" fill="#E11D48" />
        <polygon points="46,52 50,52 49,56 47,56" fill="#BE123C" />

        {/* Head Group */}
        <g style={{ transformOrigin: '50px 48px', animationDelay: '0.18s' }} className="mascot-head-bob">
          {/* Hair Crown */}
          <path d="M27 36 C25 11, 75 11, 73 36 C73 48, 67 52, 62 50 L38 50 C33 52, 27 48, 27 36 Z" fill="#1E1E24" />
          {/* Face */}
          <circle cx="51" cy="33" r="18.5" fill="#FFD6A5" stroke="#E5B27C" strokeWidth="0.9" />
          {/* Swept Bangs */}
          <path d="M32 30 C35 16, 67 16, 70 30 C63 23, 56 20, 48 24 C42 27, 37 26, 32 30 Z" fill="#1E1E24" />
          {/* Cute Red Hair Ribbon */}
          <circle cx="35" cy="21" r="3.5" fill="#F43F5E" />
          <circle cx="39" cy="18" r="2.8" fill="#FB7185" />
          {/* Eyes (blinking) */}
          <g className="mascot-blink" style={{ transformOrigin: '53px 33px', animationDelay: '1.1s' }}>
            <ellipse cx="48" cy="33" rx="3.4" ry="3.8" fill="#FFFFFF" stroke="#1E1E24" strokeWidth="0.8" />
            <circle cx="49.2" cy="33" r="1.8" fill="#1E1E24" />
            <circle cx="49.8" cy="32.2" r="0.6" fill="#FFFFFF" />
            <ellipse cx="59" cy="33" rx="3.4" ry="3.8" fill="#FFFFFF" stroke="#1E1E24" strokeWidth="0.8" />
            <circle cx="60.2" cy="33" r="1.8" fill="#1E1E24" />
            <circle cx="60.8" cy="32.2" r="0.6" fill="#FFFFFF" />
          </g>
          {/* Rosy cheeks */}
          <ellipse cx="41" cy="39" rx="3.2" ry="1.9" fill="#FDA4AF" opacity="0.7" />
          <ellipse cx="64" cy="39" rx="3.2" ry="1.9" fill="#FDA4AF" opacity="0.7" />
          {/* Happy smile */}
          <path d="M48 40 Q54 47 60 40 Z" fill="#FB7185" stroke="#BE123C" strokeWidth="0.8" />
          <path d="M51 43 Q54 45.5 57 43" stroke="#FDBA74" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </g>

        {/* Front Arm */}
        <g style={{ transformOrigin: '58px 58px', animationDelay: '0.18s' }} className="mascot-arm-front">
          <path d="M58 58 Q70 65 75 56" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M68 62 L76 54" stroke="#FFD6A5" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="77" cy="52" r="4.8" fill="#FFD6A5" stroke="#E0A96D" strokeWidth="0.8" />
        </g>
      </g>
    </svg>
  );
}

export const RunningMascots: React.FC = () => {
  return (
    <div
      className="pointer-events-none select-none absolute -top-[58px] sm:-top-[66px] inset-x-0 h-16 sm:h-[72px] z-20 overflow-visible"
      aria-hidden="true"
    >
      {/* Articulated Running Boy */}
      <div className="absolute bottom-0 w-14 sm:w-16 mascot-runner-boy">
        <div className="w-full h-full mascot-flip-boy flex items-end justify-center">
          <BoyMascotSvg />
        </div>
      </div>

      {/* Articulated Running Girl */}
      <div className="absolute bottom-0 w-14 sm:w-16 mascot-runner-girl">
        <div className="w-full h-full mascot-flip-girl flex items-end justify-center">
          <GirlMascotSvg />
        </div>
      </div>
    </div>
  );
};
