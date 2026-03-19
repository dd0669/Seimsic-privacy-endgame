import { useGameEngine } from './components/useGameEngine';
import GameRenderer from './components/GameRenderer';
import GameHUD from './components/GameHUD';
import { MenuScreen, GameOverScreen, VictoryScreen } from './components/GameOverlays';

export default function App() {
  const { state, startGame, fireSeismicWave } = useGameEngine();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4" style={{ background: 'var(--bg-chat-nav, #f4f4f4)' }}>
      <div className="w-full max-w-[860px]">
        {/* Title bar */}
        <div className="flex items-center justify-between mb-3 px-1">
          <div>
            <h1 className="text-lg font-black tracking-tight" style={{ color: 'var(--fg-base, #212121)' }}>
              SEISMIC PRIVACY<span style={{ color: 'var(--brand-100, #ff2882)' }}> ENDGAME</span>
            </h1>
          </div>
          {state.phase === 'playing' && (
            <div className="text-[10px] font-mono font-semibold tracking-[0.1em] uppercase px-3 py-1 rounded-full"
              style={{ color: 'var(--fg-subtle, #7a7a7a)', background: 'var(--bg-subtle, rgba(42,42,42,0.04))' }}>
              Wave {state.wave + 1} / {state.maxWaves}
            </div>
          )}
        </div>

        {/* Game container */}
        <div className="relative rounded-xl overflow-hidden" style={{ border: '1px solid var(--border-strong, rgba(42,42,42,0.08))', background: 'var(--bg-base-opaque, #fff)' }}>
          {/* HUD */}
          {state.phase === 'playing' && <GameHUD state={state} />}

          {/* Divider */}
          {state.phase === 'playing' && (
            <div className="mx-4" style={{ height: '1px', background: 'var(--border-base, rgba(42,42,42,0.04))' }} />
          )}

          {/* Game area */}
          <div className="relative" style={{ aspectRatio: '8/5' }}>
            <GameRenderer state={state} onFire={fireSeismicWave} />

            {/* Overlays */}
            {state.phase === 'menu' && <MenuScreen onStart={startGame} />}
            {state.phase === 'gameover' && <GameOverScreen state={state} onStart={startGame} />}
            {state.phase === 'victory' && <VictoryScreen state={state} onStart={startGame} />}
          </div>
        </div>

        {/* Controls hint */}
        {state.phase === 'playing' && (
          <div className="flex justify-center gap-6 mt-3">
            <span className="text-[10px] font-mono" style={{ color: 'var(--fg-muted, #aaa)' }}>
              <kbd className="px-1.5 py-0.5 rounded text-[9px] font-bold" style={{ background: 'var(--bg-subtle, rgba(42,42,42,0.04))', border: '1px solid var(--border-strong, rgba(42,42,42,0.08))' }}>WASD</kbd> Move
            </span>
            <span className="text-[10px] font-mono" style={{ color: 'var(--fg-muted, #aaa)' }}>
              <kbd className="px-1.5 py-0.5 rounded text-[9px] font-bold" style={{ background: 'var(--bg-subtle, rgba(42,42,42,0.04))', border: '1px solid var(--border-strong, rgba(42,42,42,0.08))' }}>SPACE</kbd> Seismic Wave
            </span>
            <span className="text-[10px] font-mono" style={{ color: 'var(--fg-muted, #aaa)' }}>
              <kbd className="px-1.5 py-0.5 rounded text-[9px] font-bold" style={{ background: 'var(--bg-subtle, rgba(42,42,42,0.04))', border: '1px solid var(--border-strong, rgba(42,42,42,0.08))' }}>CLICK</kbd> Seismic Wave
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
