// Game screen overlays: Menu, Game Over, Victory
import StoneHero from './StoneHero';
import { GameState } from './game-types';

interface OverlayProps {
  state: GameState;
  onStart: () => void;
}

function MenuScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 z-10 rounded-xl" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(16,16,16,0.95) 100%)' }}>
      <div className="relative">
        <StoneHero size={120} />
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-24 h-4 rounded-full opacity-20" style={{ background: 'var(--brand-100, #ff2882)', filter: 'blur(8px)' }} />
      </div>

      <div className="text-center">
        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
          SEISMIC PRIVACY
        </h1>
        <h2 className="text-lg md:text-xl font-bold mt-1" style={{ color: 'var(--brand-100, #ff2882)' }}>
          ENDGAME
        </h2>
        <p className="text-sm mt-3 max-w-xs mx-auto" style={{ color: 'rgba(255,255,255,0.5)' }}>
          Protect your crypto privacy shields from hackers using seismic waves!
        </p>
      </div>

      <button
        onClick={onStart}
        className="px-8 py-3 rounded-lg font-bold text-white text-lg transition-all hover:scale-105 active:scale-95"
        style={{ background: 'var(--brand-100, #ff2882)', boxShadow: '0 0 30px rgba(255,40,130,0.4)' }}
      >
        START GAME
      </button>

      <div className="flex gap-8 mt-2">
        <div className="text-center">
          <div className="text-xs font-mono font-bold text-white opacity-60">WASD / Arrows</div>
          <div className="text-[10px] font-mono" style={{ color: 'rgba(255,255,255,0.35)' }}>Move</div>
        </div>
        <div className="text-center">
          <div className="text-xs font-mono font-bold text-white opacity-60">Space / Click</div>
          <div className="text-[10px] font-mono" style={{ color: 'rgba(255,255,255,0.35)' }}>Seismic Wave</div>
        </div>
      </div>
    </div>
  );
}

function GameOverScreen({ state, onStart }: OverlayProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 z-10 rounded-xl" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(40,0,0,0.95) 100%)' }}>
      <StoneHero size={80} />
      <h2 className="text-3xl font-black text-white">PRIVACY BREACHED</h2>
      <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>All shields have been destroyed</p>

      <div className="flex gap-8 mt-2">
        <div className="text-center">
          <div className="text-[10px] font-semibold tracking-[0.12em] uppercase" style={{ color: 'rgba(255,255,255,0.4)' }}>Score</div>
          <div className="text-2xl font-black text-white tabular-nums">{state.score.toLocaleString()}</div>
        </div>
        <div className="text-center">
          <div className="text-[10px] font-semibold tracking-[0.12em] uppercase" style={{ color: 'rgba(255,255,255,0.4)' }}>Wave</div>
          <div className="text-2xl font-black text-white">{state.wave + 1}</div>
        </div>
        <div className="text-center">
          <div className="text-[10px] font-semibold tracking-[0.12em] uppercase" style={{ color: 'rgba(255,255,255,0.4)' }}>Defeated</div>
          <div className="text-2xl font-black text-white tabular-nums">{state.enemiesDefeated}</div>
        </div>
      </div>

      <button
        onClick={onStart}
        className="px-8 py-3 rounded-lg font-bold text-white text-lg transition-all hover:scale-105 active:scale-95 mt-2"
        style={{ background: 'var(--brand-100, #ff2882)' }}
      >
        TRY AGAIN
      </button>
    </div>
  );
}

function VictoryScreen({ state, onStart }: OverlayProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 z-10 rounded-xl" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,20,40,0.95) 100%)' }}>
      <div className="relative">
        <StoneHero size={100} />
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-32 h-6 rounded-full opacity-30" style={{ background: 'var(--brand-100, #ff2882)', filter: 'blur(12px)' }} />
      </div>
      <h2 className="text-3xl font-black" style={{ color: 'var(--brand-100, #ff2882)' }}>PRIVACY SECURED!</h2>
      <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>All threats neutralized. Your data is safe.</p>

      <div className="flex gap-8 mt-2">
        <div className="text-center">
          <div className="text-[10px] font-semibold tracking-[0.12em] uppercase" style={{ color: 'rgba(255,255,255,0.4)' }}>Final Score</div>
          <div className="text-3xl font-black text-white tabular-nums">{state.score.toLocaleString()}</div>
        </div>
        <div className="text-center">
          <div className="text-[10px] font-semibold tracking-[0.12em] uppercase" style={{ color: 'rgba(255,255,255,0.4)' }}>Shields</div>
          <div className="text-3xl font-black text-white">{state.shields.filter(s => s.hp > 0).length}/{state.shields.length}</div>
        </div>
        <div className="text-center">
          <div className="text-[10px] font-semibold tracking-[0.12em] uppercase" style={{ color: 'rgba(255,255,255,0.4)' }}>Defeated</div>
          <div className="text-3xl font-black text-white tabular-nums">{state.enemiesDefeated}</div>
        </div>
      </div>

      <button
        onClick={onStart}
        className="px-8 py-3 rounded-lg font-bold text-white text-lg transition-all hover:scale-105 active:scale-95 mt-2"
        style={{ background: 'var(--brand-100, #ff2882)', boxShadow: '0 0 30px rgba(255,40,130,0.4)' }}
      >
        PLAY AGAIN
      </button>
    </div>
  );
}

export { MenuScreen, GameOverScreen, VictoryScreen };
