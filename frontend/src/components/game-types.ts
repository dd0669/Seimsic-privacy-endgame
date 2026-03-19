// Game types and constants for Seismic Privacy Endgame

export interface Position {
  x: number;
  y: number;
}

export interface Enemy {
  id: number;
  x: number;
  y: number;
  speed: number;
  hp: number;
  maxHp: number;
  type: 'hacker' | 'phishing' | 'malware' | 'ransomware';
  width: number;
  height: number;
}

export interface SeismicWave {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  damage: number;
  startTime: number;
}

export interface Shield {
  id: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  label: string;
}

export interface GameState {
  phase: 'menu' | 'playing' | 'gameover' | 'victory';
  score: number;
  wave: number;
  maxWaves: number;
  heroPos: Position;
  enemies: Enemy[];
  seismicWaves: SeismicWave[];
  shields: Shield[];
  cooldown: number;
  maxCooldown: number;
  comboCount: number;
  comboTimer: number;
  shakeIntensity: number;
  enemiesDefeated: number;
  totalEnemiesInWave: number;
  enemiesSpawned: number;
}

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 500;
export const HERO_SIZE = 64;
export const WAVE_EXPAND_SPEED = 6;
export const WAVE_MAX_RADIUS = 160;
export const WAVE_DURATION = 400; // ms
export const COOLDOWN_MAX = 30; // frames
export const ENEMY_TYPES: Record<Enemy['type'], {
  color: string;
  speed: number;
  hp: number;
  label: string;
  emoji: string;
}> = {
  hacker: { color: '#ef4444', speed: 1.2, hp: 2, label: 'Hacker', emoji: '' },
  phishing: { color: '#f59e0b', speed: 1.8, hp: 1, label: 'Phishing', emoji: '' },
  malware: { color: '#8b5cf6', speed: 0.8, hp: 4, label: 'Malware', emoji: '' },
  ransomware: { color: '#dc2626', speed: 0.6, hp: 6, label: 'Ransomware', emoji: '' },
};

export const SHIELD_LABELS = [
  'Private Key',
  'Seed Phrase',
  'ZK Proof',
  'Encrypted TX',
];

export const WAVE_CONFIG: { count: number; types: Enemy['type'][] }[] = [
  { count: 5, types: ['hacker', 'phishing'] },
  { count: 8, types: ['hacker', 'phishing', 'malware'] },
  { count: 10, types: ['hacker', 'phishing', 'malware'] },
  { count: 12, types: ['hacker', 'phishing', 'malware', 'ransomware'] },
  { count: 15, types: ['hacker', 'phishing', 'malware', 'ransomware'] },
];
