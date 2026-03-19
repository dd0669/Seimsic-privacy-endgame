// Game renderer - draws the game board with canvas-like SVG
import { GameState, CANVAS_WIDTH, CANVAS_HEIGHT, HERO_SIZE, ENEMY_TYPES } from './game-types';
import StoneHero from './StoneHero';

interface GameRendererProps {
  state: GameState;
  onFire: () => void;
}

function EnemySprite({ type, x, y, hp, maxHp }: { type: string; x: number; y: number; hp: number; maxHp: number }) {
  const info = ENEMY_TYPES[type as keyof typeof ENEMY_TYPES];
  const hpPct = hp / maxHp;
  return (
    <g transform={`translate(${x - 18}, ${y - 18})`}>
      {/* Enemy body */}
      <rect width="36" height="36" rx="6" fill={info.color} opacity="0.9" />
      {/* Skull icon */}
      <text x="18" y="22" textAnchor="middle" fontSize="18" fill="#fff">{info.emoji}</text>
      {/* HP bar */}
      <rect x="2" y="-6" width="32" height="4" rx="2" fill="rgba(0,0,0,0.3)" />
      <rect x="2" y="-6" width={32 * hpPct} height="4" rx="2" fill={hpPct > 0.5 ? '#22c55e' : hpPct > 0.25 ? '#f59e0b' : '#ef4444'} />
      {/* Label */}
      <text x="18" y="-10" textAnchor="middle" fontSize="8" fill={info.color} fontWeight="700" fontFamily="Roboto Mono, monospace">
        {info.label}
      </text>
    </g>
  );
}

function ShieldNode({ x, y, hp, maxHp, label }: { x: number; y: number; hp: number; maxHp: number; label: string }) {
  const alive = hp > 0;
  const hpPct = hp / maxHp;
  return (
    <g transform={`translate(${x}, ${y})`} opacity={alive ? 1 : 0.3}>
      {/* Shield glow */}
      {alive && (
        <circle r="28" fill="none" stroke="var(--brand-100, #ff2882)" strokeWidth="1.5" opacity="0.3">
          <animate attributeName="r" values="28;34;28" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.3;0.1;0.3" dur="2s" repeatCount="indefinite" />
        </circle>
      )}
      {/* Shield icon */}
      <path d="M-14,-18 L0,-24 L14,-18 L14,4 Q14,18 0,24 Q-14,18 -14,4 Z"
        fill={alive ? 'var(--brand-100, #ff2882)' : '#555'}
        opacity={alive ? 0.85 : 0.4}
        stroke={alive ? '#fff' : '#666'}
        strokeWidth="1.5"
      />
      {/* Lock icon inside */}
      <rect x="-5" y="-8" width="10" height="8" rx="2" fill="#fff" opacity="0.9" />
      <path d="M-3,-8 L-3,-12 Q-3,-16 0,-16 Q3,-16 3,-12 L3,-8" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.9" />
      {/* Label */}
      <text y="38" textAnchor="middle" fontSize="9" fill="var(--fg-subtle, #7a7a7a)" fontWeight="700" fontFamily="Roboto Mono, monospace" letterSpacing="0.05em">
        {label}
      </text>
      {/* HP dots */}
      <g transform="translate(-10, 28)">
        {Array.from({ length: maxHp }).map((_, i) => (
          <circle key={i} cx={i * 10} cy="0" r="3" fill={i < hp ? '#22c55e' : 'rgba(255,255,255,0.15)'} stroke="rgba(255,255,255,0.2)" strokeWidth="0.5" />
        ))}
      </g>
    </g>
  );
}

export default function GameRenderer({ state, onFire }: GameRendererProps) {
  const shakeX = state.shakeIntensity > 0 ? (Math.random() - 0.5) * state.shakeIntensity : 0;
  const shakeY = state.shakeIntensity > 0 ? (Math.random() - 0.5) * state.shakeIntensity : 0;

  return (
    <svg
      viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
      className="w-full h-full"
      style={{ maxHeight: '70vh' }}
      onClick={onFire}
    >
      <defs>
        {/* Grid pattern */}
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--border-base, rgba(42,42,42,0.04))" strokeWidth="0.5" />
        </pattern>
        {/* Seismic wave gradient */}
        <radialGradient id="waveGrad">
          <stop offset="0%" stopColor="var(--brand-100, #ff2882)" stopOpacity="0" />
          <stop offset="70%" stopColor="var(--brand-100, #ff2882)" stopOpacity="0.25" />
          <stop offset="100%" stopColor="var(--brand-100, #ff2882)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g transform={`translate(${shakeX}, ${shakeY})`}>
        {/* Background */}
        <rect width={CANVAS_WIDTH} height={CANVAS_HEIGHT} fill="var(--bg-chat, #fcfcfc)" rx="12" />
        <rect width={CANVAS_WIDTH} height={CANVAS_HEIGHT} fill="url(#grid)" rx="12" />

        {/* Zone labels */}
        <text x={CANVAS_WIDTH / 2} y="24" textAnchor="middle" fontSize="10" fill="var(--fg-muted, #aaa)" fontFamily="Roboto Mono, monospace" letterSpacing="0.15em" fontWeight="600">
          SEISMIC DEFENSE ZONE
        </text>

        {/* Seismic waves */}
        {state.seismicWaves.map(w => (
          <circle key={w.id} cx={w.x} cy={w.y} r={w.radius}
            fill="none"
            stroke="var(--brand-100, #ff2882)"
            strokeWidth={Math.max(1, 4 - w.radius / 40)}
            opacity={Math.max(0, 1 - w.radius / w.maxRadius)}
          />
        ))}
        {state.seismicWaves.map(w => (
          <circle key={`fill-${w.id}`} cx={w.x} cy={w.y} r={w.radius}
            fill="url(#waveGrad)"
            opacity={Math.max(0, 0.4 - w.radius / w.maxRadius)}
          />
        ))}

        {/* Shields */}
        {state.shields.map(s => (
          <ShieldNode key={s.id} {...s} />
        ))}

        {/* Enemies */}
        {state.enemies.map(e => (
          <EnemySprite key={e.id} type={e.type} x={e.x} y={e.y} hp={e.hp} maxHp={e.maxHp} />
        ))}

        {/* Hero */}
        <g transform={`translate(${state.heroPos.x - HERO_SIZE / 2}, ${state.heroPos.y - HERO_SIZE / 2})`}>
          <StoneHero size={HERO_SIZE} isAttacking={state.seismicWaves.length > 0} />
        </g>

        {/* Cooldown indicator around hero */}
        {state.cooldown > 0 && (
          <circle cx={state.heroPos.x} cy={state.heroPos.y} r={HERO_SIZE / 2 + 6}
            fill="none" stroke="var(--fg-muted, #aaa)" strokeWidth="2"
            strokeDasharray={`${(1 - state.cooldown / state.maxCooldown) * 220} 220`}
            transform={`rotate(-90, ${state.heroPos.x}, ${state.heroPos.y})`}
            opacity="0.5"
          />
        )}
      </g>
    </svg>
  );
}
