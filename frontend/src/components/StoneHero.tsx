// Stone Hero SVG character component
// Draws the cute stone guardian from the uploaded image

interface StoneHeroProps {
  size?: number;
  className?: string;
  isAttacking?: boolean;
  facingLeft?: boolean;
}

export default function StoneHero({ size = 80, className = '', isAttacking = false, facingLeft = false }: StoneHeroProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 140"
      className={`${className} ${isAttacking ? 'animate-attack' : ''}`}
      style={{ transform: facingLeft ? 'scaleX(-1)' : undefined }}
    >
      {/* Body */}
      <rect x="25" y="40" width="70" height="70" rx="12" fill="#8B6914" />
      {/* Head */}
      <rect x="30" y="10" width="60" height="45" rx="10" fill="#9B7424" />
      {/* Cat on head */}
      <ellipse cx="60" cy="12" rx="10" ry="8" fill="#F5D6A0" />
      <circle cx="56" cy="10" r="1.2" fill="#333" />
      <circle cx="64" cy="10" r="1.2" fill="#333" />
      <path d="M58 13 Q60 15 62 13" stroke="#333" strokeWidth="0.8" fill="none" />
      {/* Cat ears */}
      <polygon points="52,5 50,0 55,4" fill="#F5D6A0" />
      <polygon points="68,5 70,0 65,4" fill="#F5D6A0" />
      {/* Eyes */}
      <circle cx="45" cy="35" r="3" fill="#333" />
      <circle cx="75" cy="35" r="3" fill="#333" />
      <circle cx="46" cy="34" r="1" fill="#fff" />
      <circle cx="76" cy="34" r="1" fill="#fff" />
      {/* Smile */}
      <path d="M50 42 Q60 50 70 42" stroke="#333" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Left arm */}
      <rect x="10" y="50" width="18" height="40" rx="8" fill="#7A5E14" />
      {/* Right arm holding flowers */}
      <rect x="92" y="50" width="18" height="40" rx="8" fill="#7A5E14" />
      {/* Flowers in hand */}
      <g transform="translate(95, 45)">
        <line x1="5" y1="15" x2="5" y2="0" stroke="#4a8" strokeWidth="2" />
        <line x1="9" y1="15" x2="9" y2="2" stroke="#4a8" strokeWidth="2" />
        <line x1="1" y1="15" x2="1" y2="3" stroke="#4a8" strokeWidth="2" />
        <circle cx="5" cy="-2" r="4" fill="#FF69B4" />
        <circle cx="9" cy="0" r="3" fill="#FFD700" />
        <circle cx="1" cy="1" r="3.5" fill="#fff" />
      </g>
      {/* Legs */}
      <rect x="32" y="108" width="22" height="28" rx="6" fill="#6B5010" />
      <rect x="66" y="108" width="22" height="28" rx="6" fill="#6B5010" />
      {/* Seismic wave effect when attacking */}
      {isAttacking && (
        <g className="seismic-waves">
          <circle cx="60" cy="80" r="30" fill="none" stroke="var(--brand-100, #ff2882)" strokeWidth="2" opacity="0.8">
            <animate attributeName="r" from="30" to="80" dur="0.5s" repeatCount="1" />
            <animate attributeName="opacity" from="0.8" to="0" dur="0.5s" repeatCount="1" />
          </circle>
          <circle cx="60" cy="80" r="20" fill="none" stroke="var(--brand-100, #ff2882)" strokeWidth="3" opacity="0.6">
            <animate attributeName="r" from="20" to="60" dur="0.4s" repeatCount="1" />
            <animate attributeName="opacity" from="0.6" to="0" dur="0.4s" repeatCount="1" />
          </circle>
        </g>
      )}
    </svg>
  );
}
