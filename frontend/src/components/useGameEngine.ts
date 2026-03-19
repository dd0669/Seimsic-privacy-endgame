// Custom hook: game state + logic for Seismic Privacy Endgame
import { useState, useCallback, useRef, useEffect } from 'react';
import {
  GameState, Enemy, SeismicWave,
  CANVAS_WIDTH, CANVAS_HEIGHT, HERO_SIZE,
  WAVE_EXPAND_SPEED, WAVE_MAX_RADIUS, WAVE_DURATION,
  COOLDOWN_MAX, ENEMY_TYPES, SHIELD_LABELS, WAVE_CONFIG,
} from './game-types';

function createInitialShields() {
  const shieldY = CANVAS_HEIGHT - 60;
  const gap = CANVAS_WIDTH / (SHIELD_LABELS.length + 1);
  return SHIELD_LABELS.map((label, i) => ({
    id: i,
    x: gap * (i + 1),
    y: shieldY,
    hp: 3,
    maxHp: 3,
    label,
  }));
}

function spawnEnemy(waveIndex: number, id: number): Enemy {
  const cfg = WAVE_CONFIG[Math.min(waveIndex, WAVE_CONFIG.length - 1)];
  const type = cfg.types[Math.floor(Math.random() * cfg.types.length)];
  const info = ENEMY_TYPES[type];
  const side = Math.floor(Math.random() * 3); // 0=top, 1=left, 2=right
  let x: number, y: number;
  if (side === 0) {
    x = 40 + Math.random() * (CANVAS_WIDTH - 80);
    y = -30;
  } else if (side === 1) {
    x = -30;
    y = 40 + Math.random() * (CANVAS_HEIGHT * 0.4);
  } else {
    x = CANVAS_WIDTH + 30;
    y = 40 + Math.random() * (CANVAS_HEIGHT * 0.4);
  }
  return {
    id,
    x, y,
    speed: info.speed * (1 + waveIndex * 0.08),
    hp: info.hp + Math.floor(waveIndex * 0.3),
    maxHp: info.hp + Math.floor(waveIndex * 0.3),
    type,
    width: 36,
    height: 36,
  };
}

function getInitialState(): GameState {
  return {
    phase: 'menu',
    score: 0,
    wave: 0,
    maxWaves: WAVE_CONFIG.length,
    heroPos: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 },
    enemies: [],
    seismicWaves: [],
    shields: createInitialShields(),
    cooldown: 0,
    maxCooldown: COOLDOWN_MAX,
    comboCount: 0,
    comboTimer: 0,
    shakeIntensity: 0,
    enemiesDefeated: 0,
    totalEnemiesInWave: WAVE_CONFIG[0].count,
    enemiesSpawned: 0,
  };
}

export function useGameEngine() {
  const [state, setState] = useState<GameState>(getInitialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  const enemyIdRef = useRef(100);
  const waveIdRef = useRef(0);
  const frameRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const spawnTimerRef = useRef(0);

  const startGame = useCallback(() => {
    const s = getInitialState();
    s.phase = 'playing';
    s.wave = 0;
    s.totalEnemiesInWave = WAVE_CONFIG[0].count;
    s.enemiesSpawned = 0;
    enemyIdRef.current = 100;
    waveIdRef.current = 0;
    spawnTimerRef.current = 0;
    setState(s);
  }, []);

  const fireSeismicWave = useCallback(() => {
    setState(prev => {
      if (prev.cooldown > 0 || prev.phase !== 'playing') return prev;
      const w: SeismicWave = {
        id: waveIdRef.current++,
        x: prev.heroPos.x,
        y: prev.heroPos.y,
        radius: 10,
        maxRadius: WAVE_MAX_RADIUS,
        damage: 1,
        startTime: Date.now(),
      };
      return { ...prev, seismicWaves: [...prev.seismicWaves, w], cooldown: COOLDOWN_MAX, shakeIntensity: 6 };
    });
  }, []);

  // Game loop
  const tick = useCallback(() => {
    setState(prev => {
      if (prev.phase !== 'playing') return prev;
      const now = Date.now();
      let { enemies, seismicWaves, shields, heroPos, cooldown, score, comboCount, comboTimer, shakeIntensity, wave, enemiesDefeated, totalEnemiesInWave, enemiesSpawned } = prev;

      // Clone for mutation
      enemies = enemies.map(e => ({ ...e }));
      seismicWaves = seismicWaves.map(w => ({ ...w }));
      shields = shields.map(s => ({ ...s }));
      heroPos = { ...heroPos };

      // Move hero
      const speed = 4;
      const keys = keysRef.current;
      if (keys.has('arrowleft') || keys.has('a')) heroPos.x = Math.max(HERO_SIZE / 2, heroPos.x - speed);
      if (keys.has('arrowright') || keys.has('d')) heroPos.x = Math.min(CANVAS_WIDTH - HERO_SIZE / 2, heroPos.x + speed);
      if (keys.has('arrowup') || keys.has('w')) heroPos.y = Math.max(HERO_SIZE / 2, heroPos.y - speed);
      if (keys.has('arrowdown') || keys.has('s')) heroPos.y = Math.min(CANVAS_HEIGHT - HERO_SIZE / 2, heroPos.y + speed);

      // Spawn enemies
      spawnTimerRef.current++;
      if (spawnTimerRef.current >= 40 && enemiesSpawned < totalEnemiesInWave) {
        spawnTimerRef.current = 0;
        const newEnemy = spawnEnemy(wave, enemyIdRef.current++);
        enemies.push(newEnemy);
        enemiesSpawned++;
      }

      // Move enemies toward nearest shield
      for (const e of enemies) {
        const aliveShields = shields.filter(s => s.hp > 0);
        if (aliveShields.length === 0) {
          // Move toward hero
          const dx = heroPos.x - e.x;
          const dy = heroPos.y - e.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          e.x += (dx / dist) * e.speed;
          e.y += (dy / dist) * e.speed;
        } else {
          let nearest = aliveShields[0];
          let minD = Infinity;
          for (const s of aliveShields) {
            const d = Math.sqrt((s.x - e.x) ** 2 + (s.y - e.y) ** 2);
            if (d < minD) { minD = d; nearest = s; }
          }
          const dx = nearest.x - e.x;
          const dy = nearest.y - e.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          e.x += (dx / dist) * e.speed;
          e.y += (dy / dist) * e.speed;
        }
      }

      // Expand seismic waves and check hits
      let newKills = 0;
      for (const w of seismicWaves) {
        w.radius = Math.min(w.radius + WAVE_EXPAND_SPEED, w.maxRadius);
        // Check enemy collision
        for (let i = enemies.length - 1; i >= 0; i--) {
          const e = enemies[i];
          const dist = Math.sqrt((e.x - w.x) ** 2 + (e.y - w.y) ** 2);
          if (dist <= w.radius + e.width / 2 && dist >= w.radius - WAVE_EXPAND_SPEED - e.width / 2) {
            e.hp -= w.damage;
            if (e.hp <= 0) {
              enemies.splice(i, 1);
              newKills++;
              enemiesDefeated++;
            }
          }
        }
      }

      // Remove expired waves
      seismicWaves = seismicWaves.filter(w => now - w.startTime < WAVE_DURATION);

      // Combo system
      if (newKills > 0) {
        comboCount += newKills;
        comboTimer = 90; // frames
        score += newKills * 100 * Math.max(1, Math.floor(comboCount / 3));
      }
      if (comboTimer > 0) comboTimer--;
      else comboCount = 0;

      // Enemy attacks shields
      for (const e of enemies) {
        for (const s of shields) {
          if (s.hp <= 0) continue;
          const dist = Math.sqrt((e.x - s.x) ** 2 + (e.y - s.y) ** 2);
          if (dist < 30) {
            s.hp--;
            e.hp = 0; // enemy dies on impact
          }
        }
      }
      enemies = enemies.filter(e => e.hp > 0);

      // Cooldown
      if (cooldown > 0) cooldown--;

      // Shake decay
      if (shakeIntensity > 0) shakeIntensity = Math.max(0, shakeIntensity - 0.5);

      // Check wave completion
      const allSpawned = enemiesSpawned >= totalEnemiesInWave;
      const allDead = enemies.length === 0 && allSpawned;

      if (allDead) {
        if (wave + 1 >= WAVE_CONFIG.length) {
          return { ...prev, phase: 'victory' as const, score, enemies: [], seismicWaves: [], heroPos, shields, cooldown, comboCount, comboTimer, shakeIntensity, enemiesDefeated, wave, totalEnemiesInWave, enemiesSpawned };
        }
        // Next wave
        const nextWave = wave + 1;
        const nextCfg = WAVE_CONFIG[nextWave];
        return { ...prev, wave: nextWave, totalEnemiesInWave: nextCfg.count, enemiesSpawned: 0, enemies: [], seismicWaves, heroPos, shields, cooldown, score: score + 500, comboCount, comboTimer, shakeIntensity, enemiesDefeated, phase: 'playing' as const };
      }

      // Check game over (all shields destroyed)
      const allShieldsDown = shields.every(s => s.hp <= 0);
      if (allShieldsDown) {
        return { ...prev, phase: 'gameover' as const, score, enemies, seismicWaves, heroPos, shields, cooldown, comboCount, comboTimer, shakeIntensity, enemiesDefeated, wave, totalEnemiesInWave, enemiesSpawned };
      }

      return { ...prev, enemies, seismicWaves, shields, heroPos, cooldown, score, comboCount, comboTimer, shakeIntensity, enemiesDefeated, wave, totalEnemiesInWave, enemiesSpawned };
    });
  }, []);

  // Key listeners
  useEffect(() => {
    const handleDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key.toLowerCase());
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        fireSeismicWave();
      }
    };
    const handleUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', handleDown);
    window.addEventListener('keyup', handleUp);
    return () => {
      window.removeEventListener('keydown', handleDown);
      window.removeEventListener('keyup', handleUp);
    };
  }, [fireSeismicWave]);

  // RAF loop
  useEffect(() => {
    if (state.phase !== 'playing') {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    let running = true;
    const loop = () => {
      if (!running) return;
      frameRef.current++;
      tick();
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      running = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [state.phase, tick]);

  return { state, startGame, fireSeismicWave };
}
