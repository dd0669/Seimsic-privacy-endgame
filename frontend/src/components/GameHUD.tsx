// HUD overlay - score, wave, combo, and controls info
import { GameState } from './game-types';

interface GameHUDProps {
  state: GameState;
}

export default function GameHUD({ state }: GameHUDProps) {
  const cooldownPct = state.cooldown > 0 ? (1 - state.cooldown / state.maxCooldown) * 100 : 100;
  const shieldsAlive = state.shields.filter(s => s.hp > 0).length;

  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2" style={{ fontFamily: 'Roboto Mono, monospace' }}>
      {/* Left: Score + Combo */}
      <div className="flex items-center gap-6">
        <div>
          <div className="text-[10px] font-semibold tracking-[0.12em] uppercase" style={{ color: 'var(--fg-muted, #aaa)' }}>
            Score
          </div>
          <div className="text-xl font-black tabular-nums" style={{ color: 'var(--fg-base, #212121)' }}>
            {state.score.toLocaleString()}
          </div>
        </div>

        {state.comboCount >= 3 && (
          <div className="px-3 py-1 rounded-full text-sm font-bold text-white" style={{ background: 'var(--brand-100, #ff2882)' }}>
            {state.comboCount}x COMBO
          </div>
        )}
      </div>

      {/* Center: Wave info */}
      <div className="text-center">
        <div className="text-[10px] font-semibold tracking-[0.12em] uppercase" style={{ color: 'var(--fg-muted, #aaa)' }}>
          Wave
        </div>
        <div className="text-lg font-black" style={{ color: 'var(--fg-base, #212121)' }}>
          {state.wave + 1} <span className="text-sm font-normal" style={{ color: 'var(--fg-subtle, #7a7a7a)' }}>/ {state.maxWaves}</span>
        </div>
      </div>

      {/* Right: Shields + Cooldown */}
      <div className="flex items-center gap-6">
        <div>
          <div className="text-[10px] font-semibold tracking-[0.12em] uppercase" style={{ color: 'var(--fg-muted, #aaa)' }}>
            Shields
          </div>
          <div className="flex gap-1 mt-1">
            {state.shields.map(s => (
              <div key={s.id} className="w-3 h-3 rounded-sm" style={{
                background: s.hp > 0 ? 'var(--brand-100, #ff2882)' : 'var(--bg-subtle, rgba(42,42,42,0.04))',
                opacity: s.hp > 0 ? 1 : 0.3,
              }} />
            ))}
          </div>
        </div>

        <div className="w-16">
          <div className="text-[10px] font-semibold tracking-[0.12em] uppercase" style={{ color: 'var(--fg-muted, #aaa)' }}>
            Seismic
          </div>
          <div className="h-2 mt-1 rounded-full overflow-hidden" style={{ background: 'var(--bg-subtle, rgba(42,42,42,0.04))' }}>
            <div className="h-full rounded-full transition-all duration-100" style={{
              width: `${cooldownPct}%`,
              background: cooldownPct === 100 ? 'var(--brand-100, #ff2882)' : 'var(--fg-muted, #aaa)',
            }} />
          </div>
        </div>

        <div>
          <div className="text-[10px] font-semibold tracking-[0.12em] uppercase" style={{ color: 'var(--fg-muted, #aaa)' }}>
            Defeated
          </div>
          <div className="text-lg font-black tabular-nums" style={{ color: 'var(--fg-base, #212121)' }}>
            {state.enemiesDefeated}
          </div>
        </div>
      </div>
    </div>
  );
}
