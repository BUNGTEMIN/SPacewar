/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Team = 1 | 2; // 1 = Red (Left), 2 = Blue (Right)

export type ShipType = 'normal' | 'elite' | 'boss';

export interface Fighter {
  id: string;
  name: string;
  avatarSeed: string; // Used for unique canvas vector avatar generation
  emoji: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  team: Team;
  health: number;
  maxHealth: number;
  score: number;
  fireCooldown: number;
  fireRate: number; // Cooldown time in ms between shots
  type: ShipType;
  color: string; // Individual accent color
  shield: number;
  maxShield: number;
  laserType: 'normal' | 'double' | 'tracking' | 'pulse';
  lastHitBy?: string;
  giftName?: string;
  specialWeapon?: 'missile' | 'spread' | 'beam' | 'rapid';
  specialWeaponTime?: number;
}

export interface Laser {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  team: Team;
  damage: number;
  color: string;
  radius: number;
  type: 'normal' | 'pulse' | 'heavy' | 'homing';
  angle?: number;
  fighterId?: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  vy: number;
  color: string;
  alpha: number;
  size: number;
}

export interface TikTokComment {
  id: string;
  username: string;
  message: string;
  team?: Team;
  avatarSeed: string;
  gift?: {
    name: string;
    icon: string;
    count: number;
    color: string;
  };
  timestamp: Date;
}

export interface CommentTarget {
  id: string;
  username: string;
  message: string;
  avatarSeed: string;
  emoji: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  health: number;
  maxHealth: number;
  color: string;
  lastUpdated: number;
}

export interface GameSettings {
  autoSpawn: boolean;
  spawnInterval: number; // ms
  laserSpeed: number;
  fireRateMultiplier: number;
  soundEnabled: boolean;
  gameVolume: number;
  boundaryBounce: boolean;
  showHealthBars: boolean;
  showNames: boolean;
  starsCount: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  theme?: 'Nebula' | 'Asteroid Belt' | 'Void';
  airdropTriggerSeq?: number;
}

export interface Airdrop {
  id: string;
  x: number;
  y: number;
  vy: number;
  radius: number;
  type: 'hp_power' | 'skill_missile' | 'skill_spread' | 'skill_beam';
  pulseTimer: number;
}

