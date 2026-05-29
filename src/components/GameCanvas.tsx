/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState } from 'react';
import { Fighter, Laser, Particle, FloatingText, Team, GameSettings, ShipType, CommentTarget, Airdrop } from '../types';
import { audioManager } from '../utils/audio';
import { drawProfileCircle } from '../utils/avatar';
import { Shield, Sparkles, Trophy, Sword, Zap, RefreshCw, Volume2, VolumeX, ShieldAlert } from 'lucide-react';

interface GameCanvasProps {
  settings: GameSettings;
  onStatsChange: (stats: {
    teamScore1: number;
    teamScore2: number;
    activeCount1: number;
    activeCount2: number;
  }) => void;
  // Commands/Events passed down
  triggerSpawnEvent: { team: Team; type: ShipType; name: string; emoji: string; giftName?: string } | null;
  clearTrigger: number;
  selectedTeamToPlay: Team | 'none';
}

// Set up emojis for avatars
const EMOJIS_TEAM_1 = ['🔥', '👹', '☠️', '🦖', '🦁', '💥', '🌶️', '🚀', '🌋', '🥊', '☄️', '⚔️'];
const EMOJIS_TEAM_2 = ['❄️', '👽', '👾', '🤖', '🐳', '⚡', '🌀', '🌊', '🎯', '🔮', '🧊', '🛡️'];

export const GameCanvas: React.FC<GameCanvasProps> = ({
  settings,
  onStatsChange,
  triggerSpawnEvent,
  clearTrigger,
  selectedTeamToPlay,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Use refs in the render loop for 60fps performance without React re-render lag
  const fightersRef = useRef<Fighter[]>([]);
  const commentTargetsRef = useRef<CommentTarget[]>([]);
  const lasersRef = useRef<Laser[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  
  // Star background
  const starsRef = useRef<{ x: number; y: number; size: number; speed: number; opacity: number }[]>([]);
  
  // Asteroid Belt background debris objects
  const asteroidsRef = useRef<{ x: number; y: number; size: number; speed: number; angle: number; rotSpeed: number; sides: number; offsets: number[] }[]>([]);
  
  // Floating dynamic powerup/skill airdrops
  const airdropsRef = useRef<Airdrop[]>([]);
  const lastAirdropSeqRef = useRef(0);
  
  // Local score states synchronized to parent occasionally
  const scoreRef = useRef({ team1: 0, team2: 0 });

  // Keyboard controls for player ship
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const playerShipIdRef = useRef<string | null>(null);

  // Track Dimensions
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [lastStatsUpdate, setLastStatsUpdate] = useState(0);

  // Initialize Stars
  const initStars = (width: number, height: number, count: number) => {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 2 + 0.5,
        speed: Math.random() * 0.4 + 0.1,
        opacity: Math.random() * 0.7 + 0.3,
      });
    }
    starsRef.current = list;
  };

  // Initialize debris asteroid rocks for background aesthetics
  const initAsteroids = (width: number, height: number) => {
    const list = [];
    for (let i = 0; i < 22; i++) {
      const size = Math.random() * 20 + 8;
      const sides = Math.floor(Math.random() * 4) + 6;
      const offsets = [];
      for (let s = 0; s < sides; s++) {
        offsets.push(Math.random() * 0.4 + 0.8);
      }
      list.push({
        x: Math.random() * width,
        y: Math.random() * (height + 100) - 50, // allow starting offscreen
        size,
        speed: Math.random() * 0.23 + 0.08,
        angle: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() * 0.008 - 0.004),
        sides,
        offsets,
      });
    }
    asteroidsRef.current = list;
  };

  // Resize handler using ResizeObserver
  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      
      const targetW = Math.max(width, 400);
      const targetH = Math.max(height, 350);
      
      setDimensions({ width: targetW, height: targetH });
      
      // Update canvas size
      if (canvasRef.current) {
        canvasRef.current.width = targetW;
        canvasRef.current.height = targetH;
      }

      // Re-init stars & asteroids for new dimension grid
      initStars(targetW, targetH, settings.starsCount);
      initAsteroids(targetW, targetH);
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, [settings.starsCount]);

  // Handle Clear Battleground trigger
  useEffect(() => {
    if (clearTrigger > 0) {
      fightersRef.current = [];
      commentTargetsRef.current = [];
      lasersRef.current = [];
      particlesRef.current = [];
      floatingTextsRef.current = [];
      playerShipIdRef.current = null;
      scoreRef.current = { team1: 0, team2: 0 };
      
      // Notify parent
      onStatsChange({
        teamScore1: 0,
        teamScore2: 0,
        activeCount1: 0,
        activeCount2: 0,
      });

      // Spawn some floaties
      addFloatingText('BATTLEGROUND CLEARED!', dimensions.width / 2, dimensions.height / 2, '#ffffff', 20);
    }
  }, [clearTrigger]);

  // Player manual keyboard controls side-effects
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent browser scroll for games keys
      const gameKeys = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];
      if (gameKeys.includes(e.code) && selectedTeamToPlay !== 'none') {
        e.preventDefault();
      }
      keysPressed.current[e.code] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [selectedTeamToPlay]);

  // Handle spawn trigger from TikTok Live Sidebar
  useEffect(() => {
    if (triggerSpawnEvent) {
      spawnFighter(
        triggerSpawnEvent.team,
        triggerSpawnEvent.type,
        triggerSpawnEvent.name,
        triggerSpawnEvent.emoji,
        triggerSpawnEvent.giftName
      );
    }
  }, [triggerSpawnEvent]);

  // Setup sound settings on change
  useEffect(() => {
    audioManager.setMuted(!settings.soundEnabled);
    audioManager.setVolume(settings.gameVolume);
  }, [settings.soundEnabled, settings.gameVolume]);

  // Listen to manual dashboard-initiated airdrop requests
  useEffect(() => {
    const seq = settings.airdropTriggerSeq || 0;
    if (seq > lastAirdropSeqRef.current) {
      lastAirdropSeqRef.current = seq;
      spawnAirdrop();
    }
  }, [settings.airdropTriggerSeq]);

  // Handle space background theme changes, trigger immersive alerts & explosions!
  useEffect(() => {
    const currentTheme = settings.theme || 'Nebula';
    const midX = dimensions.width / 2;
    const midY = dimensions.height / 2;

    const burstColor = currentTheme === 'Void' 
      ? '#ffffff' 
      : currentTheme === 'Asteroid Belt' 
        ? '#d97706' 
        : '#c084fc';
        
    // Spawn warp particles
    for (let i = 0; i < 35; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      particlesRef.current.push({
        x: midX,
        y: midY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: Math.random() * 3 + 1,
        color: burstColor,
        alpha: 1.0,
        decay: Math.random() * 0.02 + 0.015,
      });
    }

    addFloatingText(
      `✦ ENTERING: ${currentTheme.toUpperCase()} SECTOR ✦`,
      midX,
      midY - 25,
      burstColor,
      14
    );

    if (settings.soundEnabled) {
      audioManager.playSpawn();
    }
  }, [settings.theme]);

  // Create Spark Particles on laser impact/explosion
  const createExplosionSparks = (x: number, y: number, color: string, count: number = 20, forceMultiplier: number = 1) => {
    const sparks: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (Math.random() * 4 + 1.5) * forceMultiplier;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: Math.random() * 2.5 + 1,
        color,
        alpha: 1,
        decay: Math.random() * 0.02 + 0.015,
      });
    }
    particlesRef.current.push(...sparks);
  };

  // Add floating textual notice
  const addFloatingText = (text: string, x: number, y: number, color: string, size: number = 12) => {
    floatingTextsRef.current.push({
      id: Math.random().toString(),
      text,
      x,
      y,
      vy: -0.8 - Math.random() * 0.7,
      color,
      alpha: 1,
      size,
    });
  };

  // Spawn dynamic falling airdrop items
  const spawnAirdrop = () => {
    const { width } = dimensions;
    const padding = 120;
    const x = Math.random() * (width - padding * 2) + padding;
    const y = -35; // fall from above top score boundary
    const vy = Math.random() * 0.7 + 0.5; // gentle downward speed
    
    const types: Airdrop['type'][] = ['hp_power', 'skill_missile', 'skill_spread', 'skill_beam'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const id = `airdrop_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    
    airdropsRef.current.push({
      id,
      x,
      y,
      vy,
      radius: 12.5,
      type: randomType,
      pulseTimer: 0,
    });

    // Notify arena
    const typeLabel = randomType === 'hp_power' 
      ? 'HEALTHPACK 💊' 
      : randomType === 'skill_missile' 
        ? 'TRACKING MISSILES 🚀' 
        : randomType === 'skill_spread' 
          ? 'SPREAD TRI-SHOT 🌌' 
          : 'PLASMA BEAM ⚡';

    addFloatingText(`🎁 AIRDROP SPONSOR: ${typeLabel} JATUH!`, x, 65, '#f59e0b', 10);
  };

  // Apply harvested airdrop power up inside cockpit!
  const applyAirdropPower = (
    fighter: Fighter, 
    type: Airdrop['type'], 
    customX?: number, 
    customY?: number
  ) => {
    const locX = customX !== undefined ? customX : fighter.x;
    const locY = customY !== undefined ? customY : fighter.y;
    
    // Play satisfying powerup chime/spawn SFX
    if (settings.soundEnabled) {
      audioManager.playSpawn();
    }

    if (type === 'hp_power') {
      // Full HP & Shield restoration + increment max caps
      fighter.maxHealth = Math.min(600, fighter.maxHealth + 25);
      fighter.health = fighter.maxHealth;
      fighter.maxShield = Math.max(120, fighter.maxShield || 60);
      fighter.shield = fighter.maxShield;

      addFloatingText(`💖 ${fighter.name}: HP & SHIELD ULTRA RECOVERY!`, locX, locY - 14, '#22c55e', 11);
      createExplosionSparks(locX, locY, '#22c55e', 18, 0.8);
    } else {
      let label = '';
      let color = '';
      if (type === 'skill_missile') {
        fighter.specialWeapon = 'missile';
        fighter.specialWeaponTime = 16000; // 16s of missiles
        label = 'TRACKING MISSILES 🚀';
        color = '#fb923c';
      } else if (type === 'skill_spread') {
        fighter.specialWeapon = 'spread';
        fighter.specialWeaponTime = 16000; // 16s of spread shots
        label = 'SPREAD TRI-SHOT 🌌';
        color = '#38bdf8';
      } else if (type === 'skill_beam') {
        fighter.specialWeapon = 'beam';
        fighter.specialWeaponTime = 14000; // 14s of plasma beams
        label = 'PLASMA BEAM CANNON ⚡';
        color = '#ec4899';
      }

      addFloatingText(`👾 ${fighter.name}: DAPAT UNIT ${label}!`, locX, locY - 14, color, 11);
      createExplosionSparks(locX, locY, color, 16, 0.8);
    }
  };

  const MOCK_COMMENTER_NAMES = [
    'tiktok_fanatic', 'clash_lord', 'galaxy_scout', 'chatter_box', 'balloon_hunter',
    'stream_watcher', 'mega_gift_sender', 'bocil_space', 'nebula_warrior', 'orbit_runner',
    'fokus_gaming', 'sultan_gabut', 'live_hunter', 'comet_catcher', 'star_gazer'
  ];

  const MOCK_TARGET_COMMENTS = [
    'Tembak aku dong! Poin gratis! 🎯💥',
    'Gilaaa seru abis pertandingannya! 🔥🚀',
    'Tim Alpha ayo satukan kekuatan! 🔴💪',
    'Kubu Beta jagoan gua senggol dong! 🔵✨',
    'Host, tembak target netral ini! 🚀🔫',
    'Ada balon komen terbang wkwk lucu banget 😂',
    'Tembakin balonnya dapet bonus point lho! 📢💎',
    'Bantu tap tap layar dan kirim mawar gaes! 🌹📱',
    'Rekomendasi gift apa nih yang mantap? 🪐⚡',
    'Waaah laser ungunya ngeri bgt cuy! ☄️👾',
    'Merah mendominasi panggung saat ini! 🔴🏆',
    'Biru butuh pertolongan medis kawan-kawan! 🔵🚑',
    'Anjay mech boss nya gede bener dah! 🤖💀',
    'Ada yang pernah dapet Universe gift di sini? 🪐'
  ];

  const MOCK_EMOJIS = ['💬', '🎈', '📢', '🍿', '💡', '💎', '🎨', '🎯', '👑', '🌈', '🍭', '🔋', '🔮', '🎉'];

  const spawnCommentTarget = () => {
    const { width, height } = dimensions;
    
    // Spawn in the central area, around midline or anywhere with proper margins
    const x = Math.random() * (width - 240) + 120;
    const y = Math.random() * (height - 200) + 100;
    
    const name = MOCK_COMMENTER_NAMES[Math.floor(Math.random() * MOCK_COMMENTER_NAMES.length)];
    const comment = MOCK_TARGET_COMMENTS[Math.floor(Math.random() * MOCK_TARGET_COMMENTS.length)];
    const emoji = MOCK_EMOJIS[Math.floor(Math.random() * MOCK_EMOJIS.length)];
    
    const newTarget: CommentTarget = {
      id: 'ct_' + Math.random().toString(),
      username: name,
      message: comment,
      avatarSeed: name + Math.random().toString(),
      emoji,
      x,
      y,
      vx: (Math.random() * 0.8 - 0.4),
      vy: (Math.random() * 0.8 - 0.4),
      radius: 20,
      health: 80,
      maxHealth: 80,
      color: '#10b981', // Emerald green
      lastUpdated: Date.now() + Math.random() * 3000,
    };
    
    commentTargetsRef.current.push(newTarget);
    createExplosionSparks(x, y, '#10b981', 10, 0.4);
  };

  // Helper: Spawning new fighters
  const spawnFighter = (
    team: Team,
    type: ShipType,
    name: string,
    emoji: string,
    giftName?: string
  ) => {
    const { width, height } = dimensions;
    const isLeft = team === 1;
    
    // Position inside their respective grids
    let spawnX = isLeft 
      ? Math.random() * (width * 0.35) + 30 
      : width - 30 - Math.random() * (width * 0.35);
    const spawnY = Math.random() * (height - 80) + 40;

    // Define Ship configurations
    let radius = 22;
    let maxHealth = 100;
    let fireRate = 1200; // ms
    let color = isLeft ? '#ff323c' : '#00bfff';
    let baseEmoji = emoji;
    let maxShield = 0;
    let laserType: 'normal' | 'double' | 'tracking' | 'pulse' = 'normal';

    if (type === 'elite') {
      radius = 28;
      maxHealth = 180;
      maxShield = 50;
      fireRate = 950;
      laserType = 'double';
      color = isLeft ? '#ffa500' : '#00ffaa';
    } else if (type === 'boss') {
      radius = 42;
      maxHealth = 650;
      maxShield = 250;
      fireRate = 750;
      laserType = 'tracking';
      color = isLeft ? '#ff00aa' : '#8a2be2';
      
      // Boss spawning voice or siren trigger
      audioManager.playBossSiren();
    }

    // Roll some nice emojis if empty
    if (!baseEmoji) {
      const array = isLeft ? EMOJIS_TEAM_1 : EMOJIS_TEAM_2;
      baseEmoji = array[Math.floor(Math.random() * array.length)];
    }

    const newFighter: Fighter = {
      id: Math.random().toString(),
      name,
      avatarSeed: name + Math.random().toString(),
      emoji: baseEmoji,
      x: spawnX,
      y: spawnY,
      vx: (isLeft ? 1.2 : -1.2) + (Math.random() * 0.8 - 0.4),
      vy: Math.random() * 1.5 - 0.75,
      radius,
      team,
      health: maxHealth,
      maxHealth,
      shield: maxShield,
      maxShield,
      score: 0,
      fireCooldown: Math.random() * 600, // random offset so they do not all fire at same key frame
      fireRate,
      type,
      color,
      laserType,
      giftName,
    };

    // If we want this to be the player controlled ship
    const playerControlled = selectedTeamToPlay === team && !playerShipIdRef.current;
    if (playerControlled) {
      playerShipIdRef.current = newFighter.id;
      newFighter.name = `⭐ HOST: ${newFighter.name}`;
      newFighter.health = maxHealth * 1.5; // Hosting user gets a buff!
      newFighter.maxHealth = maxHealth * 1.5;
      newFighter.shield = maxShield + 50;
      newFighter.maxShield = maxShield + 50;
      newFighter.laserType = 'pulse'; // Special pulse blasters for the host
    }

    fightersRef.current.push(newFighter);
    audioManager.playSpawn();

    // Trigger visual floatie
    addFloatingText(
      giftName ? `🎁 ${name}: ${giftName}!` : `✨ ${name} JOINED!`, 
      spawnX, 
      spawnY - 20, 
      giftName ? '#e11d48' : color, 
      type === 'boss' ? 14 : 11
    );

    // Blast some sparks at portal boundary
    createExplosionSparks(spawnX, spawnY, color, 12, 0.4);
  };

  // Core Game Loop
  useEffect(() => {
    let animationFrameId: number;
    
    // Main update system ran 60 times a second
    const update = () => {
      const { width, height } = dimensions;
      const midLineX = width / 2;
      
      const fighters = fightersRef.current;
      const commentTargets = commentTargetsRef.current;
      const lasers = lasersRef.current;
      const particles = particlesRef.current;
      const floatingTexts = floatingTextsRef.current;

      // --- Maintain and Process Balloon Comment Targets ---
      while (commentTargets.length < 3) {
        spawnCommentTarget();
      }

      const nowTime = Date.now();
      commentTargets.forEach((ct) => {
        // Slow active drifting
        ct.x += ct.vx;
        ct.y += ct.vy;

        // Bounce boundaries across full arena
        const padding = ct.radius + 15;
        if (ct.x < padding) {
          ct.x = padding;
          ct.vx = Math.abs(ct.vx) * 0.8;
        }
        if (ct.x > width - padding) {
          ct.x = width - padding;
          ct.vx = -Math.abs(ct.vx) * 0.8;
        }
        if (ct.y < padding + 35) {
          ct.y = padding + 35;
          ct.vy = Math.abs(ct.vy) * 0.8;
        }
        if (ct.y > height - padding) {
          ct.y = height - padding;
          ct.vy = -Math.abs(ct.vy) * 0.8;
        }

        // Periodically refresh/fetch a new comment (every 4 to 7 seconds)
        if (nowTime - ct.lastUpdated > 4500 + Math.random() * 3000) {
          ct.lastUpdated = nowTime;
          ct.message = MOCK_TARGET_COMMENTS[Math.floor(Math.random() * MOCK_TARGET_COMMENTS.length)];
          if (Math.random() > 0.45) {
            ct.username = MOCK_COMMENTER_NAMES[Math.floor(Math.random() * MOCK_COMMENTER_NAMES.length)];
            ct.emoji = MOCK_EMOJIS[Math.floor(Math.random() * MOCK_EMOJIS.length)];
            ct.avatarSeed = ct.username + Math.random().toString();
          }
          // Spawn cosmetic spark puff
          createExplosionSparks(ct.x, ct.y, '#10b981', 6, 0.4);
          addFloatingText('💬 REFRESHED', ct.x, ct.y - 12, '#10b981', 8);
        }
      });

      // --- Spawning and Processing Airdrops ---
      if (airdropsRef.current.length < 3 && Math.random() < 0.0015) {
        spawnAirdrop();
      }

      const airdrops = airdropsRef.current;
      for (let i = airdrops.length - 1; i >= 0; i--) {
        const drop = airdrops[i];
        
        // Let it fall downwards
        drop.y += drop.vy;
        drop.pulseTimer += 0.05;

        // Delete if item goes completely offscreen bottom
        if (drop.y > height + 40) {
          airdrops.splice(i, 1);
          continue;
        }

        // Collision 1: Fighter touches/crashes into any raw falling airdrop
        let collected = false;
        for (let j = 0; j < fighters.length; j++) {
          const f = fighters[j];
          const dx = f.x - drop.x;
          const dy = f.y - drop.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < f.radius + drop.radius) {
            applyAirdropPower(f, drop.type);
            airdrops.splice(i, 1);
            collected = true;
            break;
          }
        }

        if (collected) continue;

        // Collision 2: Lasers shoot/impact the airdrop capsule from afar!
        for (let k = lasers.length - 1; k >= 0; k--) {
          const l = lasers[k];
          const dx = l.x - drop.x;
          const dy = l.y - drop.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < l.radius + drop.radius) {
            let luckyFighter = fighters.find(f => f.id === l.fighterId);
            
            if (!luckyFighter) {
              const teamFighters = fighters.filter(f => f.team === l.team);
              if (teamFighters.length > 0) {
                luckyFighter = teamFighters.reduce((prev, curr) => {
                  const d1 = Math.hypot(curr.x - drop.x, curr.y - drop.y);
                  const d2 = Math.hypot(prev.x - drop.x, prev.y - drop.y);
                  return d1 < d2 ? curr : prev;
                });
              }
            }

            if (luckyFighter) {
              applyAirdropPower(luckyFighter, drop.type, drop.x, drop.y);
            }

            createExplosionSparks(drop.x, drop.y, '#f59e0b', 18, 1.1);
            if (settings.soundEnabled) {
              audioManager.playExplosion(false);
            }

            lasers.splice(k, 1);
            airdrops.splice(i, 1);
            collected = true;
            break;
          }
        }
      }

      // --- 1. Process Stars Drift Background ---
      starsRef.current.forEach((star) => {
        // Slow stars speed down slightly if 'Void' is active
        const starSpeed = settings.theme === 'Void' ? star.speed * 0.4 : star.speed;
        star.y += starSpeed; // Drift downwards to create space movement
        if (star.y > height) {
          star.y = 0;
          star.x = Math.random() * width;
        }
      });

      // --- 1.1 Process Asteroids Drift Background ---
      if (settings.theme === 'Asteroid Belt') {
        asteroidsRef.current.forEach((ast) => {
          // Drifting downwards
          ast.y += ast.speed;
          ast.angle += ast.rotSpeed;
          // Loop around boundaries
          if (ast.y > height + 50) {
            ast.y = -50;
            ast.x = Math.random() * width;
          }
        });
      }

      // --- 2. Process Player Control Operations ---
      const playerShip = fighters.find(f => f.id === playerShipIdRef.current);
      if (playerShip && selectedTeamToPlay !== 'none') {
        const speed = 3.5;
        playerShip.vx = 0;
        playerShip.vy = 0;

        // Space blasters tracking WASD or arrow keys
        if (keysPressed.current['KeyW'] || keysPressed.current['ArrowUp']) playerShip.vy = -speed;
        if (keysPressed.current['KeyS'] || keysPressed.current['ArrowDown']) playerShip.vy = speed;
        if (keysPressed.current['KeyA'] || keysPressed.current['ArrowLeft']) playerShip.vx = -speed;
        if (keysPressed.current['KeyD'] || keysPressed.current['ArrowRight']) playerShip.vx = speed;

        // Trigger laser manually
        if (keysPressed.current['Space'] && playerShip.fireCooldown <= 0) {
          playerShip.fireCooldown = playerShip.fireRate * settings.fireRateMultiplier * 0.4; // Faster manuals
          fireLaser(playerShip);
        }
      } else {
        // If player deleted their team or left play, reset id
        if (playerShipIdRef.current && !playerShip) {
          playerShipIdRef.current = null;
        }
      }

      // --- 3. Process Fighter Positions & Automated Shooting ---
      fighters.forEach((f) => {
        const isPlayer = f.id === playerShipIdRef.current;

        // Move fighter
        f.x += f.vx;
        f.y += f.vy;

        // Simple passive deceleration/damping for smoother idle drifting
        if (!isPlayer) {
          f.vx += (Math.random() * 0.2 - 0.1);
          f.vy += (Math.random() * 0.2 - 0.1);
          
          // Clamp velocity to comfortable ranges so they don't slingshot out
          const maxVel = f.type === 'elite' ? 1.8 : f.type === 'boss' ? 0.7 : 1.4;
          const mag = Math.sqrt(f.vx * f.vx + f.vy * f.vy);
          if (mag > maxVel) {
            f.vx = (f.vx / mag) * maxVel;
            f.vy = (f.vy / mag) * maxVel;
          }
        }

        // --- Boundary limits ensuring Kubu 1 remains LEFT and Kubu 2 stays RIGHT ---
        const padding = f.radius + 5;
        
        // Horizontal boundaries
        if (f.team === 1) {
          // Left boundary limit
          if (f.x < padding) {
            f.x = padding;
            f.vx = Math.abs(f.vx) * (settings.boundaryBounce ? 0.8 : 0.3);
          }
          // Center line divider limit
          if (f.x > midLineX - padding) {
            f.x = midLineX - padding;
            f.vx = -Math.abs(f.vx) * (settings.boundaryBounce ? 0.8 : 0.3);
          }
        } else {
          // Center line divider limit
          if (f.x < midLineX + padding) {
            f.x = midLineX + padding;
            f.vx = Math.abs(f.vx) * (settings.boundaryBounce ? 0.8 : 0.3);
          }
          // Right boundary limit
          if (f.x > width - padding) {
            f.x = width - padding;
            f.vx = -Math.abs(f.vx) * (settings.boundaryBounce ? 0.8 : 0.3);
          }
        }

        // Vertical boundary limits
        if (f.y < padding + 35) { // Top padding for scoreboard
          f.y = padding + 35;
          f.vy = Math.abs(f.vy) * (settings.boundaryBounce ? 0.8 : 0.3);
        }
        if (f.y > height - padding) {
          f.y = height - padding;
          f.vy = -Math.abs(f.vy) * (settings.boundaryBounce ? 0.8 : 0.3);
        }

        // Decrement special weapon timer
        if (f.specialWeapon && f.specialWeaponTime !== undefined && f.specialWeaponTime > 0) {
          f.specialWeaponTime -= 16.67;
          if (f.specialWeaponTime <= 0) {
            f.specialWeapon = undefined;
            f.specialWeaponTime = undefined;
            addFloatingText('⚡ WEAPON COOLDOWN', f.x, f.y - 12, '#94a3b8', 8);
          }
        }

        // --- Automated Combat Shoot Decision ---
        if (f.fireCooldown > 0) {
          f.fireCooldown -= 16.67; // decrement approx milliseconds at 60fps
        }

        if (!isPlayer && f.fireCooldown <= 0) {
          f.fireCooldown = f.fireRate * settings.fireRateMultiplier;
          
          // Find closest target on opposite side to rotate facing direction
          const targets = fighters.filter((t) => t.team !== f.team);
          if (targets.length > 0) {
            let closest: Fighter | null = null;
            let minDist = Infinity;
            
            targets.forEach((t) => {
              const dx = t.x - f.x;
              const dy = t.y - f.y;
              const dist = dx * dx + dy * dy;
              if (dist < minDist) {
                minDist = dist;
                closest = t;
              }
            });

            if (closest) {
              // Direct ship angle and shoot!
              const target: Fighter = closest;
              const dx = target.x - f.x;
              const dy = target.y - f.y;
              const angle = Math.atan2(dy, dx);
              
              fireLaser(f, angle);
            }
          } else {
            // No direct target, shoot straight across
            const defaultAngle = f.team === 1 ? 0 : Math.PI;
            fireLaser(f, defaultAngle);
          }
        }
      });

      // --- 4. Process Lasers Positions & Dynamic Actions ---
      for (let i = lasers.length - 1; i >= 0; i--) {
        const l = lasers[i];
        
        // Homing laser recalculates angles towards closest opposite fighter
        if (l.type === 'homing') {
          const targets = fighters.filter((f) => f.team !== l.team);
          if (targets.length > 0) {
            let closest: Fighter = targets[0];
            let minDist = Infinity;
            targets.forEach((t) => {
              const dx = t.x - l.x;
              const dy = t.y - l.y;
              const d = dx * dx + dy * dy;
              if (d < minDist) {
                minDist = d;
                closest = t;
              }
            });

            // Adjust velocity vector towards target gently
            const tx = closest.x - l.x;
            const ty = closest.y - l.y;
            const d = Math.sqrt(tx * tx + ty * ty);
            if (d > 5) {
              const desiredVx = (tx / d) * settings.laserSpeed;
              const desiredVy = (ty / d) * settings.laserSpeed;
              // Steering strength
              l.vx = l.vx * 0.94 + desiredVx * 0.06;
              l.vy = l.vy * 0.94 + desiredVy * 0.06;
            }
          }
        }

        l.x += l.vx;
        l.y += l.vy;

        // Delete laser if flies outside screen limits
        if (l.x < -20 || l.x > width + 20 || l.y < -20 || l.y > height + 20) {
          lasers.splice(i, 1);
          continue;
        }

        // Collision test: Laser vs Balloon Comment Targets
        let hitSomething = false;

        for (let j = commentTargets.length - 1; j >= 0; j--) {
          const ctTarget = commentTargets[j];
          const dx = ctTarget.x - l.x;
          const dy = ctTarget.y - l.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < ctTarget.radius + l.radius) {
            hitSomething = true;
            lasers.splice(i, 1);

            ctTarget.health -= l.damage;
            audioManager.playHit();
            createExplosionSparks(l.x, l.y, '#10b981', 8, 0.4);

            addFloatingText(
              `-${l.damage}`, 
              l.x + (Math.random() * 10 - 5), 
              l.y - 10, 
              '#10b981', 
              10
            );

            // Check if balloon targets exploded
            if (ctTarget.health <= 0) {
              commentTargets.splice(j, 1);
              audioManager.playExplosion(false);
              createExplosionSparks(ctTarget.x, ctTarget.y, '#10b981', 25, 1.2);
              
              const bulletTeam = l.team; // 1 = Alpha, 2 = Beta
              const teamColor = bulletTeam === 1 ? '#ef4444' : '#3b82f6';
              const teamName = bulletTeam === 1 ? 'ALPHA' : 'BETA';
              
              // Increment score
              if (bulletTeam === 1) {
                scoreRef.current.team1 += 2;
              } else {
                scoreRef.current.team2 += 2;
              }

              // Floating score notice
              addFloatingText(
                `${teamName} +2 BONUS! 💥`, 
                ctTarget.x, 
                ctTarget.y - 18, 
                teamColor, 
                12
              );
            }

            break; // Stop testing other potential targets for this laser
          }
        }

        if (hitSomething) {
          continue; // advance to next laser immediately
        }

        // Collision test: Laser vs Fighters on opposite team
        const potentialTargets = fighters.filter((f) => f.team !== l.team);
        
        for (let j = 0; j < potentialTargets.length; j++) {
          const target = potentialTargets[j];
          const dx = target.x - l.x;
          const dy = target.y - l.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < target.radius + l.radius) {
            hitSomething = true;
            lasers.splice(i, 1);

            // Execute damage
            let damage = l.damage;
            
            // Apply shields first
            if (target.shield > 0) {
              const shieldDmg = Math.min(target.shield, damage);
              target.shield -= shieldDmg;
              damage -= shieldDmg;
              
              // Spark blue shield burst
              createExplosionSparks(l.x, l.y, '#00ffff', 6, 0.4);
            }

            if (damage > 0) {
              target.health -= damage;
              target.lastHitBy = l.id.split('_')[0]; // Store the shooter name/id
            }

            audioManager.playHit();
            
            // Damage spark explosion
            createExplosionSparks(l.x, l.y, l.color, 10, 0.5);

            // Small Floating combat text
            addFloatingText(
              `-${l.damage}`, 
              l.x + (Math.random() * 10 - 5), 
              l.y - 10, 
              target.shield > 0 && damage === 0 ? '#00ffff' : '#ff4500', 
              10
            );

            // Check if KO'd
            if (target.health <= 0) {
              onFighterKilled(target, fighters, lasers, scoreRef);
            }

            break; // Stop testing other potential targets for this laser
          }
        }
      }

      // --- 5. Process Floating Text drift & fading ---
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y += ft.vy;
        ft.alpha -= 0.016; // approximately fade over 1 second
        if (ft.alpha <= 0) {
          floatingTexts.splice(i, 1);
        }
      }

      // --- 6. Process Sparks Particles drift & fading ---
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
        }
      }

      // --- 7. Regularly push Stats to React components ---
      const now = Date.now();
      if (now - lastStatsUpdate > 300) { // Throttle updates every 300ms to avoid bottleneck lines
        setLastStatsUpdate(now);
        
        // Count active on each side
        const count1 = fighters.filter(f => f.team === 1).length;
        const count2 = fighters.filter(f => f.team === 2).length;

        onStatsChange({
          teamScore1: scoreRef.current.team1,
          teamScore2: scoreRef.current.team2,
          activeCount1: count1,
          activeCount2: count2,
        });
      }

      // Render updated frame
      draw();

      animationFrameId = requestAnimationFrame(update);
    };

    // Main Draw Function drawing entities on canvas
    const draw = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      const { width, height } = dimensions;

      // 1. Clear background & space depth gradients
      const currentTheme = settings.theme || 'Nebula';

      if (currentTheme === 'Void') {
        ctx.fillStyle = '#010103';
        ctx.fillRect(0, 0, width, height);
      } else if (currentTheme === 'Asteroid Belt') {
        // Deep space starry dust
        ctx.fillStyle = '#050406';
        ctx.fillRect(0, 0, width, height);

        // Subdued dusty orange & brown nebula glow
        ctx.save();
        const aGrad = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, Math.max(width, height) * 0.75);
        aGrad.addColorStop(0, 'rgba(40, 24, 15, 0.4)');
        aGrad.addColorStop(0.5, 'rgba(20, 15, 12, 0.2)');
        aGrad.addColorStop(1, 'rgba(3, 2, 2, 0)');
        ctx.fillStyle = aGrad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      } else {
        // Default 'Nebula' theme
        ctx.fillStyle = '#06060c';
        ctx.fillRect(0, 0, width, height);

        // Multiple colorful nebulas!
        // Magenta/Purple Core
        ctx.save();
        const nGrad = ctx.createRadialGradient(width * 0.4, height * 0.45, 30, width * 0.4, height * 0.45, Math.max(width, height) * 0.55);
        nGrad.addColorStop(0, 'rgba(35, 2, 45, 0.55)');
        nGrad.addColorStop(0.5, 'rgba(12, 5, 25, 0.25)');
        nGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = nGrad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();

        // Turquoise/Blue nebula side bloom
        ctx.save();
        const bGrad = ctx.createRadialGradient(width * 0.7, height * 0.65, 10, width * 0.7, height * 0.65, Math.max(width, height) * 0.5);
        bGrad.addColorStop(0, 'rgba(0, 32, 40, 0.45)');
        bGrad.addColorStop(0.6, 'rgba(2, 10, 20, 0.2)');
        bGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bGrad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      // 2. Draw drift Stars
      ctx.fillStyle = '#ffffff';
      starsRef.current.forEach((s) => {
        ctx.save();
        // Make stars dimmer and more tactical in void mode
        const alpha = currentTheme === 'Void' ? s.opacity * 0.25 : s.opacity;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        // Slightly smaller in Void mode for distance contrast
        const size = currentTheme === 'Void' ? s.size * 0.75 : s.size;
        ctx.arc(s.x, s.y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 2.1 Draw background debris asteroids if theme is Asteroid Belt
      if (currentTheme === 'Asteroid Belt') {
        asteroidsRef.current.forEach((ast) => {
          ctx.save();
          ctx.translate(ast.x, ast.y);
          ctx.rotate(ast.angle);

          // Asteroid contour shadow
          ctx.shadowBlur = 5;
          ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';

          // Render jagged asteroid using stored procedural side offsets
          ctx.beginPath();
          for (let i = 0; i < ast.sides; i++) {
            const angle = (i / ast.sides) * Math.PI * 2;
            const r = ast.size * ast.offsets[i];
            const px = Math.cos(angle) * r;
            const py = Math.sin(angle) * r;
            if (i === 0) {
              ctx.moveTo(px, py);
            } else {
              ctx.lineTo(px, py);
            }
          }
          ctx.closePath();

          // Dark rocky gradient reflecting starry gleam
          const rockGrad = ctx.createLinearGradient(-ast.size, -ast.size, ast.size, ast.size);
          rockGrad.addColorStop(0, '#555150'); 
          rockGrad.addColorStop(0.5, '#2f2b2a'); 
          rockGrad.addColorStop(1, '#151312'); 
          ctx.fillStyle = rockGrad;
          ctx.fill();

          // Outer thin rim highlighter
          ctx.strokeStyle = '#6e6967';
          ctx.lineWidth = 0.5;
          ctx.stroke();

          // Small procedural detail craters
          ctx.fillStyle = '#1a1716';
          ctx.beginPath();
          ctx.arc(-ast.size * 0.25, ast.size * 0.1, ast.size * 0.18, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.beginPath();
          ctx.arc(ast.size * 0.2, -ast.size * 0.25, ast.size * 0.13, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        });
      }

      // 2.2 Draw active floating supply airdrops
      airdropsRef.current.forEach((drop) => {
        ctx.save();
        ctx.translate(drop.x, drop.y);

        // Calculate periodic golden neon pulse scale using the pulseTimer
        const pulse = 2 + Math.sin(drop.pulseTimer) * 1.5;
        let color = '#38bdf8'; // cyan for spread
        let textMarker = 'SPREAD';
        let emoji = '🌌';

        if (drop.type === 'hp_power') {
          color = '#22c55e'; // green
          textMarker = 'MEDKIT';
          emoji = '💊';
        } else if (drop.type === 'skill_missile') {
          color = '#fb923c'; // orange
          textMarker = 'ROCKET';
          emoji = '🚀';
        } else if (drop.type === 'skill_beam') {
          color = '#ec4899'; // hot pink
          textMarker = 'PLASMA';
          emoji = '⚡';
        }

        // Draw outer pulsing shield glow ring
        ctx.shadowBlur = 10 + pulse;
        ctx.shadowColor = color;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        
        ctx.beginPath();
        ctx.arc(0, 0, drop.radius + pulse * 0.5, 0, Math.PI * 2);
        ctx.stroke();

        // Draw solid background metal box capsule (rounded square)
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)'; // Slate-900 transparent fill
        ctx.strokeStyle = '#e2e8f0'; // light aluminum border
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        const sqSize = drop.radius * 1.6;
        ctx.roundRect(-sqSize / 2, -sqSize / 2, sqSize, sqSize, 4);
        ctx.fill();
        ctx.stroke();

        // Draw tiny colored corner locks inside the rounded square
        ctx.fillStyle = color;
        ctx.fillRect(-sqSize/2, -sqSize/2, 3, 3);
        ctx.fillRect(sqSize/2 - 3, -sqSize/2, 3, 3);
        ctx.fillRect(-sqSize/2, sqSize/2 - 3, 3, 3);
        ctx.fillRect(sqSize/2 - 3, sqSize/2 - 3, 3, 3);

        // Center emoji marker
        ctx.font = '11px Apple Color Emoji, Segoe UI Emoji, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emoji, 0, -1);

        // Little textual sub-bracket helper tag underneath
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 7.5px monospace';
        ctx.fillText(textMarker, 0, sqSize / 2 + 10);

        ctx.restore();
      });

      // 3. Render middle separator line (TikTok live border)
      ctx.save();
      const gradient = ctx.createLinearGradient(width / 2, 0, width / 2, height);
      gradient.addColorStop(0, 'rgba(255, 30, 100, 0.1)');
      gradient.addColorStop(0.2, 'rgba(255, 30, 200, 0.7)');
      gradient.addColorStop(0.5, 'rgba(255, 255, 255, 1.0)');
      gradient.addColorStop(0.8, 'rgba(0, 200, 255, 0.7)');
      gradient.addColorStop(1, 'rgba(0, 100, 255, 0.1)');

      ctx.strokeStyle = gradient;
      // Core glowing stroke shadow
      ctx.shadowBlur = 18;
      ctx.shadowColor = 'rgba(255, 100, 180, 0.8)';
      ctx.lineWidth = 4;
      
      // Dashed style line
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(width / 2, 0);
      ctx.lineTo(width / 2, height);
      ctx.stroke();

      // Draw secondary glowing boundary lines beside center line
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255, 0.12)';
      ctx.lineWidth = 1;
      ctx.setLineDash([]);
      
      ctx.beginPath();
      ctx.moveTo(width / 2 - 40, 0);
      ctx.lineTo(width / 2 - 40, height);
      ctx.moveTo(width / 2 + 40, 0);
      ctx.lineTo(width / 2 + 40, height);
      ctx.stroke();

      // Draw middle dividing labels
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.textAlign = 'center';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('VS', width / 2, height * 0.15);
      ctx.fillText('VS', width / 2, height * 0.5);
      ctx.fillText('VS', width / 2, height * 0.85);

      ctx.restore();

      // 4. Render Lasers
      lasersRef.current.forEach((l) => {
        ctx.save();
        ctx.shadowBlur = 14;
        ctx.shadowColor = l.color;
        
        ctx.fillStyle = l.color;
        ctx.beginPath();
        
        // Render lasers as long capsule pills
        const laserAngle = Math.atan2(l.vy, l.vx);
        const lLength = l.radius * 3.5;
        ctx.translate(l.x, l.y);
        ctx.rotate(laserAngle);
        ctx.fillRect(-lLength/2, -l.radius, lLength, l.radius * 2);

        ctx.restore();
      });

      // 5. Render Fighters (profile photo circles)
      fightersRef.current.forEach((f) => {
        const isPlayer = f.id === playerShipIdRef.current;
        const healthPct = Math.max(0, f.health / f.maxHealth);
        const shieldPct = f.maxShield > 0 ? f.shield / f.maxShield : 0;

        // Draw profile circle using the avatar utility
        drawProfileCircle(
          ctx, 
          f.x, 
          f.y, 
          f.radius, 
          f.team, 
          f.avatarSeed, 
          f.emoji, 
          healthPct, 
          f.type === 'boss'
        );

        // Render shield overlay if shield is active/charged
        if (f.shield > 0) {
          ctx.save();
          ctx.strokeStyle = `rgba(0, 242, 254, ${0.3 + shieldPct * 0.5})`;
          ctx.lineWidth = f.type === 'boss' ? 4 : 2;
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#00f2fe';
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius + 6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Render name/stats tag above
        if (settings.showNames) {
          ctx.save();
          ctx.fillStyle = f.team === 1 ? '#ffccd3' : '#cceeff';
          ctx.font = `bold ${f.type === 'boss' ? '11px' : '9px'} sans-serif`;
          ctx.textAlign = 'center';
          ctx.shadowBlur = 2;
          ctx.shadowColor = '#000000';
          
          // Truncate name to make it look clean
          const pName = f.name.length > 11 ? f.name.substring(0, 10) + '..' : f.name;
          ctx.fillText(pName, f.x, f.y - f.radius - (f.maxShield > 0 ? 15 : 10));
          
          if (f.score > 0) {
            ctx.fillStyle = '#ffd700';
            ctx.font = '8px monospace';
            ctx.fillText(`🏆 Kills: ${f.score}`, f.x, f.y - f.radius - (f.maxShield > 0 ? 25 : 20));
          }
          ctx.restore();
        }

        // Render health bars above
        if (settings.showHealthBars) {
          ctx.save();
          
          const barW = f.radius * 1.5;
          const barH = 3;
          const barY = f.y + f.radius + 8;
          const barX = f.x - barW / 2;

          // Draw back bar
          ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
          ctx.fillRect(barX, barY, barW, barH);

          // Draw health level
          ctx.fillStyle = f.team === 1 ? '#ef4444' : '#0ea5e9';
          ctx.fillRect(barX, barY, barW * healthPct, barH);

          // Render secondary smaller shield bar if has shield
          if (f.maxShield > 0 && shieldPct > 0) {
            ctx.fillStyle = '#06b6d4';
            ctx.fillRect(barX, barY + 4, barW * shieldPct, 2);
          }

          ctx.restore();
        }

        // Render decorative "Host player" yellow star badge or halo indicators
        if (isPlayer) {
          ctx.save();
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          // Draw a small host triangle indicator at the bottom
          ctx.moveTo(f.x, f.y - f.radius - 8);
          ctx.lineTo(f.x - 5, f.y - f.radius - 15);
          ctx.lineTo(f.x + 5, f.y - f.radius - 15);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      });

      // 5.5. Render Balloon Comment Targets
      commentTargetsRef.current.forEach((ct) => {
        const healthPct = Math.max(0, ct.health / ct.maxHealth);
        
        // Draw the avatar circle
        drawProfileCircle(
          ctx,
          ct.x,
          ct.y,
          ct.radius,
          3, // team 3 (Neutral)
          ct.avatarSeed,
          ct.emoji,
          healthPct
        );

        // Draw small HP bar below balloon
        if (settings.showHealthBars) {
          ctx.save();
          const barW = ct.radius * 1.5;
          const barH = 3;
          const barY = ct.y + ct.radius + 6;
          const barX = ct.x - barW / 2;

          // Back shadow bar
          ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
          ctx.fillRect(barX, barY, barW, barH);

          // Front green bar
          ctx.fillStyle = '#10b981';
          ctx.fillRect(barX, barY, barW * healthPct, barH);
          ctx.restore();
        }

        // Draw sleek floating speech bubble
        ctx.save();

        ctx.font = 'bold 9px sans-serif';
        const nameText = `@${ct.username}`;
        const msgText = ct.message;
        const nameWidth = ctx.measureText(nameText).width;
        
        ctx.font = '9px sans-serif';
        const msgWidth = ctx.measureText(msgText).width;
        
        const bubbleW = Math.max(nameWidth, msgWidth) + 16;
        const bubbleH = 26;
        
        const bubbleX = ct.x - bubbleW / 2;
        const bubbleY = ct.y - ct.radius - bubbleH - 14;

        // Draw speech bubble frame/shadow
        ctx.shadowBlur = 8;
        ctx.shadowColor = 'rgba(16, 185, 129, 0.3)';
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.6)';
        ctx.lineWidth = 1;
        ctx.fillStyle = 'rgba(6, 10, 15, 0.85)';
        
        ctx.beginPath();
        const bRadius = 6;
        ctx.moveTo(bubbleX + bRadius, bubbleY);
        ctx.lineTo(bubbleX + bubbleW - bRadius, bubbleY);
        ctx.quadraticCurveTo(bubbleX + bubbleW, bubbleY, bubbleX + bubbleW, bubbleY + bRadius);
        ctx.lineTo(bubbleX + bubbleW, bubbleY + bubbleH - bRadius);
        ctx.quadraticCurveTo(bubbleX + bubbleW, bubbleY + bubbleH, bubbleX + bubbleW - bRadius, bubbleY + bubbleH);
        
        // Tail
        ctx.lineTo(ct.x + 5, bubbleY + bubbleH);
        ctx.lineTo(ct.x, bubbleY + bubbleH + 6);
        ctx.lineTo(ct.x - 5, bubbleY + bubbleH);
        
        ctx.lineTo(bubbleX + bRadius, bubbleY + bubbleH);
        ctx.quadraticCurveTo(bubbleX, bubbleY + bubbleH, bubbleX, bubbleY + bubbleH - bRadius);
        ctx.lineTo(bubbleX, bubbleY + bRadius);
        ctx.quadraticCurveTo(bubbleX, bubbleY, bubbleX + bRadius, bubbleY);
        ctx.closePath();
        
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;

        // Write username
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(nameText, bubbleX + 8, bubbleY + 10);

        // Write live comment message
        ctx.fillStyle = '#f8fafc';
        ctx.font = '9px sans-serif';
        ctx.fillText(msgText, bubbleX + 8, bubbleY + 20);

        ctx.restore();
      });

      // 6. Render sparks particles
      particlesRef.current.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 7. Render Floating Damage text
      floatingTextsRef.current.forEach((ft) => {
        ctx.save();
        ctx.globalAlpha = ft.alpha;
        ctx.fillStyle = ft.color;
        ctx.font = `bold ${ft.size}px monospace`;
        ctx.textAlign = 'center';
        ctx.shadowBlur = 4;
        ctx.shadowColor = '#000000';
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });
    };

    // Helper: Laser Firing Physics trigger
    const fireLaser = (f: Fighter, angleOverride?: number) => {
      const isLeft = f.team === 1;
      const angle = angleOverride !== undefined ? angleOverride : (isLeft ? 0 : Math.PI);
      
      const speed = settings.laserSpeed;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;

      const pOffset = f.radius + 8;
      const startX = f.x + Math.cos(angle) * pOffset;
      const startY = f.y + Math.sin(angle) * pOffset;
      const baseLaserId = `${f.id}_${Date.now()}`;

      // Airdrop Skill Weapon 1: SPREAD (Fires 3 spread lasers)
      if (f.specialWeapon === 'spread') {
        const spreadAngles = [angle - 0.25, angle, angle + 0.25];
        spreadAngles.forEach((sa, idx) => {
          lasersRef.current.push({
            id: `${baseLaserId}_spread_${idx}`,
            x: f.x + Math.cos(sa) * pOffset,
            y: f.y + Math.sin(sa) * pOffset,
            vx: Math.cos(sa) * speed,
            vy: Math.sin(sa) * speed,
            team: f.team,
            damage: 25,
            color: '#38bdf8', // Bright Neon Cyan/Blue
            radius: 3,
            type: 'normal',
            fighterId: f.id,
          });
        });
        audioManager.playLaser('double');
        return;
      }

      // Airdrop Skill Weapon 2: MISSILE (Fires strong homing rocketry)
      if (f.specialWeapon === 'missile') {
        lasersRef.current.push({
          id: `${baseLaserId}_missile`,
          x: startX,
          y: startY,
          vx,
          vy,
          team: f.team,
          damage: 55,
          color: '#fb923c', // Bright rocket orange
          radius: 5,
          type: 'homing',
          fighterId: f.id,
        });
        audioManager.playLaser('heavy');
        return;
      }

      // Airdrop Skill Weapon 3: BEAM (Fires high velocity plasma pulse beam)
      if (f.specialWeapon === 'beam') {
        lasersRef.current.push({
          id: `${baseLaserId}_beam`,
          x: startX,
          y: startY,
          vx: vx * 1.35,
          vy: vy * 1.35,
          team: f.team,
          damage: 75,
          color: '#ec4899', // Hot pink laser beam
          radius: 5.5,
          type: 'normal',
          fighterId: f.id,
        });
        audioManager.playLaser('heavy');
        return;
      }

      // Customize size/damage based on ship types
      let damage = 20;
      let radius = 2.5;
      let laserColor = f.color;
      let laserType: 'normal' | 'homing' | 'heavy' = 'normal';

      if (f.type === 'elite') {
        damage = 35;
        radius = 3.5;
      } else if (f.type === 'boss') {
        damage = 60;
        radius = 5.2;
        laserType = 'homing';
      }

      if (f.laserType === 'pulse') {
        damage = 45;
        radius = 4;
        laserColor = '#f59e0b'; // glowing gold for Host Player pulse
      }

      // Airdrop Skill Weapon 4: RAPID (Standard double rate lasers with distinct yellow light)
      if (f.specialWeapon === 'rapid') {
        laserColor = '#fbbf24';
        damage = 22;
      }

      if (f.laserType === 'double') {
        // Fire two offset lasers
        const offsetAngleLeft = angle - 0.15;
        const offsetAngleRight = angle + 0.15;

        lasersRef.current.push({
          id: baseLaserId + '_L',
          x: f.x + Math.cos(offsetAngleLeft) * pOffset,
          y: f.y + Math.sin(offsetAngleLeft) * pOffset,
          vx: Math.cos(offsetAngleLeft) * speed,
          vy: Math.sin(offsetAngleLeft) * speed,
          team: f.team,
          damage,
          color: laserColor,
          radius,
          type: 'normal',
          fighterId: f.id,
        });

        lasersRef.current.push({
          id: baseLaserId + '_R',
          x: f.x + Math.cos(offsetAngleRight) * pOffset,
          y: f.y + Math.sin(offsetAngleRight) * pOffset,
          vx: Math.cos(offsetAngleRight) * speed,
          vy: Math.sin(offsetAngleRight) * speed,
          team: f.team,
          damage,
          color: laserColor,
          radius,
          type: 'normal',
          fighterId: f.id,
        });

        audioManager.playLaser('double');
      } else {
        // Standard single laser or tracking boss orb
        lasersRef.current.push({
          id: baseLaserId,
          x: startX,
          y: startY,
          vx,
          vy,
          team: f.team,
          damage,
          color: laserColor,
          radius,
          type: laserType,
          fighterId: f.id,
        });

        audioManager.playLaser(f.type === 'boss' ? 'heavy' : (f.team === 2 ? 'enemy' : 'normal'));
      }
    };

    // Helper: Handles aftermath of KO'd ship
    const onFighterKilled = (
      target: Fighter,
      fighters: Fighter[],
      lasers: Laser[],
      scoreRef: React.MutableRefObject<{ team1: number; team2: number }>
    ) => {
      // Pull ship out of active squad
      const idx = fighters.findIndex((f) => f.id === target.id);
      if (idx !== -1) {
        fighters.splice(idx, 1);
      }

      // Play major explosion sound and visual shocks
      audioManager.playExplosion(target.type === 'boss');
      createExplosionSparks(target.x, target.y, target.color, target.type === 'boss' ? 55 : 24, 1.4);
      addFloatingText('🔥 K.O.!', target.x, target.y - 15, '#ff0000', target.type === 'boss' ? 16 : 12);

      // Increment opposite team's point score
      const winnerTeam = target.team === 1 ? 2 : 1;
      if (winnerTeam === 1) {
        scoreRef.current.team1 += 1;
      } else {
        scoreRef.current.team2 += 1;
      }

      // Check if candidate shooter killed it, rewards them points/shield
      if (target.lastHitBy) {
        const shooter = fighters.find((f) => f.id === target.lastHitBy);
        if (shooter) {
          shooter.score += 1;
          
          // Re-boost shields as kill-reward
          if (shooter.maxShield > 0) {
            shooter.shield = Math.min(shooter.maxShield, shooter.shield + 25);
            addFloatingText('⚡ SHIELD +25', shooter.x, shooter.y - 12, '#00ffff', 9);
          }
        }
      }
    };

    // Begin looping
    animationFrameId = requestAnimationFrame(update);
    
    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [dimensions, settings, selectedTeamToPlay]);

  return (
    <div 
      ref={containerRef} 
      className="relative flex-1 h-full w-full bg-neutral-950 overflow-hidden cursor-crosshair flex flex-col items-center justify-center p-0 select-none border border-neutral-900 rounded-xl"
    >
      <canvas 
        ref={canvasRef} 
        className="block w-full h-full"
      />

      {/* Manual Host Controls Badge */}
      {selectedTeamToPlay !== 'none' && (
        <div className="absolute top-3 left-4 bg-neutral-950/90 border border-yellow-600/50 px-3 py-1.5 rounded-lg flex items-center gap-2 text-[11px] font-mono text-yellow-400 font-bold tracking-wide shadow-md backdrop-blur">
          <Zap className="w-3.5 h-3.5 fill-current animate-bounce" />
          <span>ANDA BERMAIN: {selectedTeamToPlay === 1 ? 'KUBU 1 (KIRI)' : 'KUBU 2 (KANAN)'} (Gunakan WASD/Arah & Spasi untuk Tembak)</span>
        </div>
      )}

      {/* Floating alert if Boss is active */}
      {fightersRef.current.some(f => f.type === 'boss') && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-red-950/95 text-red-100 border border-red-500/50 px-5 py-2.5 rounded-xl uppercase font-extrabold tracking-widest flex items-center gap-3 text-xs shadow-2xl animate-pulse backdrop-blur">
          <ShieldAlert className="w-5 h-5 text-red-500 animate-spin" />
          <span>PERINGATAN: MECH-BOSS DI PERTEMPURAN!</span>
        </div>
      )}
    </div>
  );
};
