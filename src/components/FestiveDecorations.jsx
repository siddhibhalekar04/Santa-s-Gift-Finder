/**
 * Lightweight Cohesive Christmas SVG Decorations
 * -----------------------------------------------
 * Styled in our midnight navy, emerald green, champagne gold, and subtle crimson palette.
 * All decorative SVGs are strictly `aria-hidden="true"` and non-interactive (`pointer-events-none`).
 */

export function FairyLightsString({ className = '' }) {
  const bulbs = [
    { x: 32, y: 18, color: '#F5E6B8', delay: '0s' },
    { x: 96, y: 26, color: '#34D399', delay: '0.6s' },
    { x: 164, y: 20, color: '#E05666', delay: '1.1s' },
    { x: 232, y: 28, color: '#E2C15A', delay: '0.3s' },
    { x: 300, y: 19, color: '#34D399', delay: '1.4s' },
    { x: 368, y: 27, color: '#F5E6B8', delay: '0.8s' },
    { x: 436, y: 20, color: '#E05666', delay: '0.2s' },
    { x: 504, y: 28, color: '#E2C15A', delay: '1.2s' },
    { x: 572, y: 19, color: '#34D399', delay: '0.5s' },
    { x: 640, y: 26, color: '#F5E6B8', delay: '1.5s' },
    { x: 708, y: 20, color: '#E05666', delay: '0.9s' },
    { x: 768, y: 25, color: '#E2C15A', delay: '0.4s' },
  ];

  return (
    <div className={`pointer-events-none w-full overflow-hidden ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 800 42"
        fill="none"
        preserveAspectRatio="none"
        className="h-7 w-full sm:h-9"
      >
        <path
          d="M0 10 Q100 32 200 14 T400 16 T600 14 T800 18"
          stroke="rgba(212,175,55,0.35)"
          strokeWidth="1.5"
        />
        {bulbs.map((b, i) => (
          <g
            key={i}
            className="animate-bulb-glow"
            style={{ '--bulb-delay': b.delay, '--bulb-duration': `${2.4 + (i % 3) * 0.55}s` }}
          >
            <circle cx={b.x} cy={b.y} r="7.5" fill={b.color} opacity="0.18" />
            <rect x={b.x - 1.8} y={b.y - 5.5} width="3.6" height="3.2" rx="1" fill="#D4AF37" />
            <circle cx={b.x} cy={b.y} r="3.4" fill={b.color} />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function HangingOrnament({ color = 'gold', size = 'md', className = '', delay = '0s' }) {
  const palette =
    color === 'crimson'
      ? { body: '#9B1C2E', highlight: '#E05666', stroke: '#E2C15A' }
      : color === 'emerald'
        ? { body: '#0F5132', highlight: '#34D399', stroke: '#E2C15A' }
        : { body: '#B08A24', highlight: '#F5E6B8', stroke: '#F5E6B8' };

  const dims = size === 'sm' ? 'h-14 w-8' : 'h-20 w-10';

  return (
    <svg
      viewBox="0 0 40 84"
      fill="none"
      aria-hidden="true"
      style={{ '--swing-delay': delay }}
      className={`pointer-events-none animate-ornament-swing ${dims} ${className}`}
    >
      <line x1="20" y1="0" x2="20" y2="42" stroke="rgba(212,175,55,0.55)" strokeWidth="1.2" />
      <rect x="16" y="40" width="8" height="5" rx="1.5" fill="#D4AF37" />
      <circle cx="20" cy="59" r="14" fill={palette.body} stroke={palette.stroke} strokeWidth="1.2" />
      <path d="M12 56C14 52 17 50 20 50" stroke={palette.highlight} strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      <circle cx="20" cy="60" r="2.2" fill="#F5E6B8" opacity="0.8" />
    </svg>
  );
}

export function CutePineTree({ className = 'h-16 w-14' }) {
  return (
    <svg viewBox="0 0 64 76" fill="none" aria-hidden="true" className={`pointer-events-none ${className}`}>
      {/* Trunk */}
      <rect x="27" y="61" width="10" height="11" rx="2" fill="#5C3D2E" />
      {/* Layers */}
      <path d="M32 10L16 32H48L32 10Z" fill="#146C43" />
      <path d="M32 23L11 47H53L32 23Z" fill="#0F5132" />
      <path d="M32 37L6 63H58L32 37Z" fill="#0B3F29" />
      {/* Snow dusting */}
      <path d="M23 22.5C26 24.5 29 22 32 23.5C35 22 38 24.5 41 22.5" stroke="#F8F5EE" strokeWidth="2.4" strokeLinecap="round" opacity="0.88" />
      <path d="M17 42.5C22 45 27 42 32 44C37 42 42 45 47 42.5" stroke="#F8F5EE" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
      {/* Star topper */}
      <path d="M32 2L34.2 7.2L39.8 7.6L35.5 11.2L36.8 16.6L32 13.7L27.2 16.6L28.5 11.2L24.2 7.6L29.8 7.2L32 2Z" fill="#E2C15A" />
      {/* Glowing baubles */}
      <circle cx="28" cy="29" r="2.2" fill="#E05666" className="animate-bulb-glow" style={{ '--bulb-delay': '0.2s' }} />
      <circle cx="38" cy="39" r="2.4" fill="#F5E6B8" className="animate-bulb-glow" style={{ '--bulb-delay': '0.9s' }} />
      <circle cx="22" cy="49" r="2.3" fill="#E2C15A" className="animate-bulb-glow" style={{ '--bulb-delay': '1.3s' }} />
      <circle cx="34" cy="54" r="2.5" fill="#E05666" className="animate-bulb-glow" style={{ '--bulb-delay': '0.5s' }} />
      <circle cx="44" cy="56" r="2.1" fill="#34D399" className="animate-bulb-glow" style={{ '--bulb-delay': '1.1s' }} />
    </svg>
  );
}

export function CuteSnowman({ className = 'h-20 w-18' }) {
  return (
    <svg viewBox="0 0 80 92" fill="none" aria-hidden="true" className={`pointer-events-none ${className}`}>
      {/* Shadow */}
      <ellipse cx="40" cy="84" rx="22" ry="5" fill="rgba(0,0,0,0.32)" />
      {/* Arms */}
      <path d="M23 53L9 45M9 45L11 39M9 45L5 48" stroke="#7A5638" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M57 53L71 45M71 45L69 39M71 45L75 48" stroke="#7A5638" strokeWidth="2.5" strokeLinecap="round" />
      {/* Body */}
      <circle cx="40" cy="63" r="19" fill="#F8F5EE" />
      <circle cx="40" cy="36" r="13.5" fill="#F8F5EE" />
      {/* Cozy buttons */}
      <circle cx="40" cy="58" r="2.2" fill="#0C172B" />
      <circle cx="40" cy="67" r="2.2" fill="#0C172B" />
      {/* Scarf */}
      <rect x="27" y="45" width="26" height="6" rx="3" fill="#C83244" />
      <path d="M46 49L51 64L44 65L42 49" fill="#9B1C2E" />
      <rect x="44" y="61" width="6.5" height="2" rx="1" fill="#E2C15A" />
      {/* Face */}
      <circle cx="35.5" cy="34" r="1.8" fill="#0C172B" />
      <circle cx="44.5" cy="34" r="1.8" fill="#0C172B" />
      <circle cx="32.5" cy="38" r="2" fill="#F08A96" opacity="0.55" />
      <circle cx="47.5" cy="38" r="2" fill="#F08A96" opacity="0.55" />
      <path d="M40 36L50 38.5L40 40.5Z" fill="#E98A2B" />
      {/* Hat */}
      <rect x="24" y="21" width="32" height="5" rx="2.5" fill="#0C172B" />
      <rect x="29" y="7" width="22" height="16" rx="3" fill="#152642" />
      <rect x="29" y="18" width="22" height="3.5" fill="#E2C15A" />
    </svg>
  );
}

export function CuteSantaIcon({ className = 'h-12 w-12' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={`pointer-events-none ${className}`}>
      {/* Hat */}
      <path d="M16 26C16 14 26 8 36 8C45 8 52 14 54 24L44 26H16Z" fill="#C83244" />
      <circle cx="54" cy="23" r="5" fill="#F8F5EE" />
      <rect x="13" y="23" width="36" height="7" rx="3.5" fill="#F8F5EE" />
      {/* Face */}
      <circle cx="32" cy="37" r="14" fill="#F7D7C4" />
      {/* Eyes & cheeks */}
      <circle cx="27" cy="35" r="2" fill="#0C172B" />
      <circle cx="37" cy="35" r="2" fill="#0C172B" />
      <circle cx="23.5" cy="39" r="2.2" fill="#E05666" opacity="0.4" />
      <circle cx="40.5" cy="39" r="2.2" fill="#E05666" opacity="0.4" />
      {/* Beard */}
      <path d="M18 39C18 50 24 57 32 57C40 57 46 50 46 39C42 42 36 43 32 41C28 43 22 42 18 39Z" fill="#F8F5EE" />
      {/* Mustache & Nose */}
      <circle cx="32" cy="38.5" r="3" fill="#E05666" />
      <path d="M32 40.5C29 43 25 43 24 41.5M32 40.5C35 43 39 43 40 41.5" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function CuteReindeer({ className = 'h-20 w-20' }) {
  return (
    <svg viewBox="0 0 84 84" fill="none" aria-hidden="true" className={`pointer-events-none ${className}`}>
      {/* Antlers */}
      <path d="M31 28L23 11M23 11L17 15M23 11L27 6M53 28L61 11M61 11L67 15M61 11L57 6" stroke="#E2C15A" strokeWidth="2.8" strokeLinecap="round" />
      {/* Ears */}
      <ellipse cx="24" cy="34" rx="7" ry="4" transform="rotate(-22 24 34)" fill="#8C5A3C" />
      <ellipse cx="60" cy="34" rx="7" ry="4" transform="rotate(22 60 34)" fill="#8C5A3C" />
      {/* Collar */}
      <path d="M26 65C32 70 52 70 58 65" stroke="#C83244" strokeWidth="6" strokeLinecap="round" />
      <circle cx="42" cy="70" r="4.5" fill="#E2C15A" />
      {/* Head */}
      <ellipse cx="42" cy="46" rx="18" ry="20" fill="#A06B47" />
      <ellipse cx="42" cy="54" rx="12" ry="9" fill="#D4A67F" />
      {/* Eyes */}
      <circle cx="35" cy="42" r="2.3" fill="#0C172B" />
      <circle cx="49" cy="42" r="2.3" fill="#0C172B" />
      {/* Red nose */}
      <circle cx="42" cy="52" r="5" fill="#C83244" className="animate-bulb-glow" />
      <circle cx="40.5" cy="50.5" r="1.5" fill="#F08A96" opacity="0.85" />
    </svg>
  );
}

export function AnimatedGiftBox({ className = 'h-16 w-16', color = 'crimson', loading = false }) {
  const palette =
    color === 'emerald'
      ? { box: '#0F5132', lid: '#146C43', ribbon: '#E2C15A' }
      : { box: '#9B1C2E', lid: '#C83244', ribbon: '#E2C15A' };

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`gift-box-animated ${loading ? 'gift-box-loading' : ''} ${className}`}
    >
      {/* Box body */}
      <rect x="12" y="29" width="40" height="27" rx="4" fill={palette.box} />
      <rect x="28" y="29" width="8" height="27" fill={palette.ribbon} />
      {/* Animated lid */}
      <g className="gift-lid">
        <rect x="8" y="20" width="48" height="10" rx="3" fill={palette.lid} />
        <rect x="28" y="20" width="8" height="10" fill={palette.ribbon} />
        <path d="M32 20C27 10 18 11 19 18C20 20 26 20 32 20Z" stroke={palette.ribbon} strokeWidth="3.5" fill="none" strokeLinejoin="round" />
        <path d="M32 20C37 10 46 11 45 18C44 20 38 20 32 20Z" stroke={palette.ribbon} strokeWidth="3.5" fill="none" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function CandyCaneBell({ className = 'h-12 w-12' }) {
  return (
    <svg viewBox="0 0 56 56" fill="none" aria-hidden="true" className={`pointer-events-none ${className}`}>
      {/* Candy cane */}
      <path
        d="M17 48V18C17 11 27 11 27 18"
        stroke="#F8F5EE"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M17 42L20 39M17 32L20 29M17 22L20 19"
        stroke="#C83244"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Golden bell */}
      <path d="M37 19C30 19 26 25 26 34L22 39H52L48 34C48 25 44 19 37 19Z" fill="#D4AF37" />
      <circle cx="37" cy="42" r="3.5" fill="#F5E6B8" />
      <path d="M33 17C33 13 41 13 41 17" stroke="#9B1C2E" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
