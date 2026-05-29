/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { SidebarChat } from './components/SidebarChat';
import { ControlPanel } from './components/ControlPanel';
import { GameSettings, TikTokComment, Team, ShipType } from './types';
import { 
  Sword, Trophy, Volume2, Gamepad2, Info, Monitor, ExternalLink, 
  Settings2, Activity, ShieldAlert, Sparkles, MessageSquare, ListMusic 
} from 'lucide-react';

const MOCK_USERNAMES = [
  'budi_gaming', 'rizky_laser', 'siti_chubby', 'gamer_cihuy', 'raffi_cool', 'king_space', 
  'anisa_cute', 'bocil_kematian', 'doni_pro', 'mega_blaster', 'rara_cantik', 'hendra_galaxy',
  'andrian_99', 'fanny_beast', 'lia_safitri', 'denny_star', 'windah_kw', 'putra_id',
  'gading_marten', 'ndoro_beast', 'neng_geulis', 'mas_ganteng', 'sultan_gabut', 'bang_temin_real',
  'lord_bintang', 'kartika_sari', 'wahyu_blaster', 'citra_scout', 'ahmad_vortex', 'santi_star'
];

const MOCK_CHATTER = [
  'gaspoll lorr!', 'ayo tim biru jangan mau kalah!', 'gila bossnya kuat banget!',
  'tim merah mendominasi cuy', 'rose meluncur lorr!', 'kubu 1 solid parah!', 'kubu 2 ayo push!',
  'seru banget nontonnya', 'bocil gaming masuk kubu 1', 'hajar mbohh!', 'kabur kocakk wkwk', 
  'tembus pertahanannya guys1', 'gila laser ungunya ngeri', 'GG WP!', 'pencet 1 buruan!',
  'kirimin gift duku biar sangar', 'join kubu merah gaes', 'biru lebih op dibilangin', 'pencet 2 gess!',
  'bantu tap tap layar dong', 'gila rame bet', 'merah ayo menang hiks', 'rose dikirim mase'
];

const MOCK_EMOJIS_RED = ['🔥', '👹', '☠️', '🦖', '🦁', '🚀', '🌋', '🥊'];
const MOCK_EMOJIS_BLUE = ['❄️', '👽', '👾', '🤖', '⚡', '🌀', '🌊', '🎯'];

export default function App() {
  // Client-side Router State
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);
    
    // Intercept manual pushState & replaceState to update react routing smoothly
    const originalPushState = window.history.pushState;
    const originalReplaceState = window.history.replaceState;
    
    window.history.pushState = function (...args) {
      originalPushState.apply(window.history, args);
      handleLocationChange();
    };
    
    window.history.replaceState = function (...args) {
      originalReplaceState.apply(window.history, args);
      handleLocationChange();
    };

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
    };
  }, []);

  const navigate = (to: string) => {
    window.history.pushState({}, '', to);
  };

  // Base parameters
  const [settings, setSettings] = useState<GameSettings>({
    autoSpawn: true,
    spawnInterval: 1200,
    laserSpeed: 9,
    fireRateMultiplier: 1.0,
    soundEnabled: true,
    gameVolume: 0.25,
    boundaryBounce: true,
    showHealthBars: true,
    showNames: true,
    starsCount: 120,
    difficulty: 'medium',
    theme: 'Nebula',
  });

  const [comments, setComments] = useState<TikTokComment[]>([]);
  const [stats, setStats] = useState({
    teamScore1: 0,
    teamScore2: 0,
    activeCount1: 0,
    activeCount2: 0,
  });

  // Action events passed down to Canvas
  const [spawnTrigger, setSpawnTrigger] = useState<{
    team: Team;
    type: ShipType;
    name: string;
    emoji: string;
    giftName?: string;
  } | null>(null);

  const [clearTrigger, setClearTrigger] = useState(0);
  const [selectedTeamToPlay, setSelectedTeamToPlay] = useState<Team | 'none'>('none');
  const [autoCommentActive, setAutoCommentActive] = useState(true);

  // Cross-tab Realtime P2P Synchronization via BroadcastChannel API
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const channel = new BroadcastChannel('tiktok_space_battle_sync');
      channelRef.current = channel;

      channel.onmessage = (event) => {
        const { type, payload } = event.data;
        switch (type) {
          case 'ROUTE_NAVIGATE':
            navigate(payload);
            break;
          case 'SPAWN_TRIGGER':
            setSpawnTrigger(payload);
            break;
          case 'CLEAR_BATTLE':
            setClearTrigger((prev) => prev + 1);
            setComments([]);
            break;
          case 'SETTINGS_CHANGE':
            setSettings(payload);
            break;
          case 'STATS_CHANGE':
            setStats(payload);
            break;
          case 'TEAM_PLAY_CHANGE':
            setSelectedTeamToPlay(payload);
            break;
          case 'COMMENT_LOG_SYNC':
            setComments(payload);
            break;
          case 'AUTO_COMMENT_CHANGE':
            setAutoCommentActive(payload);
            break;
        }
      };

      return () => {
        channel.close();
      };
    }
  }, []);

  // Sync state helpers
  const broadcastSettings = (newSettings: GameSettings) => {
    setSettings(newSettings);
    channelRef.current?.postMessage({ type: 'SETTINGS_CHANGE', payload: newSettings });
  };

  const broadcastSelectedTeamToPlay = (team: Team | 'none') => {
    setSelectedTeamToPlay(team);
    channelRef.current?.postMessage({ type: 'TEAM_PLAY_CHANGE', payload: team });
  };

  const broadcastAutoCommentChange = (active: boolean) => {
    setAutoCommentActive(active);
    channelRef.current?.postMessage({ type: 'AUTO_COMMENT_CHANGE', payload: active });
  };

  // Stats updates coming from actual render canvas loop
  const handleStatsChange = useCallback((newStats: typeof stats) => {
    setStats(newStats);
    // Broadcast active stats so the separate Dashboard tab reflects real time outcomes
    channelRef.current?.postMessage({ type: 'STATS_CHANGE', payload: newStats });
  }, []);

  // Flush trigger after feeding canvas
  useEffect(() => {
    if (spawnTrigger) {
      setSpawnTrigger(null);
    }
  }, [spawnTrigger]);

  // Handle trigger from manual spawing inside bottom control desk
  const handleManualSpawn = (team: Team, type: ShipType) => {
    const isRed = team === 1;
    const name = `ControlUnit_${Math.floor(Math.random() * 900 + 100)}`;
    const pool = isRed ? MOCK_EMOJIS_RED : MOCK_EMOJIS_BLUE;
    const emoji = pool[Math.floor(Math.random() * pool.length)];

    const trigger = {
      team,
      type,
      name,
      emoji,
      giftName: type === 'boss' ? 'MECH BOSS 🪐' : type === 'elite' ? 'Heavy Fleet 🚀' : undefined,
    };

    setSpawnTrigger(trigger);
    channelRef.current?.postMessage({ type: 'SPAWN_TRIGGER', payload: trigger });
  };

  // Callback to feed comments from manual inputs or gifts
  const addComment = useCallback((username: string, message: string, team?: Team, gift?: TikTokComment['gift'], isIncoming = false) => {
    const newComment: TikTokComment = {
      id: Math.random().toString(),
      username,
      message,
      team,
      avatarSeed: username + Math.random().toString(),
      gift,
      timestamp: new Date(),
    };

    setComments((prev) => {
      const slice = prev.length > 35 ? prev.slice(prev.length - 35) : prev;
      const updated = [...slice, newComment];
      
      if (!isIncoming) {
        channelRef.current?.postMessage({ type: 'COMMENT_LOG_SYNC', payload: updated });
      }
      return updated;
    });

    // Translate special votes into Spawning fighters on screen
    const rawMsg = message.trim();
    const cleanMsg = message.toLowerCase();
    const isAlpha = rawMsg === '1' || cleanMsg.includes('kubu 1') || cleanMsg.includes('join 1') || team === 1;
    const isBeta = rawMsg === '2' || cleanMsg.includes('kubu 2') || cleanMsg.includes('join 2') || team === 2;

    if (isAlpha) {
      const pool = MOCK_EMOJIS_RED;
      const emoji = pool[Math.floor(Math.random() * pool.length)];
      const trigger = {
        team: 1 as Team,
        type: 'normal' as ShipType,
        name: username,
        emoji,
      };
      setSpawnTrigger(trigger);
      if (!isIncoming) {
        channelRef.current?.postMessage({ type: 'SPAWN_TRIGGER', payload: trigger });
      }
    } else if (isBeta) {
      const pool = MOCK_EMOJIS_BLUE;
      const emoji = pool[Math.floor(Math.random() * pool.length)];
      const trigger = {
        team: 2 as Team,
        type: 'normal' as ShipType,
        name: username,
        emoji,
      };
      setSpawnTrigger(trigger);
      if (!isIncoming) {
        channelRef.current?.postMessage({ type: 'SPAWN_TRIGGER', payload: trigger });
      }
    }
  }, []);

  // Handle comments submitted manually in the bottom form
  const handleSendManualComment = (username: string, message: string) => {
    // Determine if typing '1' or '2'
    let team: Team | undefined;
    if (message.trim() === '1') team = 1;
    if (message.trim() === '2') team = 2;

    addComment(username, message, team);
  };

  // Handle triggers of Gifting simulation
  const handleTriggerGiftSimulation = (giftKey: string, team: Team) => {
    const sender = MOCK_USERNAMES[Math.floor(Math.random() * MOCK_USERNAMES.length)];
    const isRed = team === 1;
    
    let giftName = 'Rose';
    let giftIcon = '🌹';
    let giftColor = 'from-rose-600 to-pink-500';
    let count = 1;
    let shipType: ShipType = 'normal';

    switch (giftKey) {
      case 'rose':
        giftName = 'Mawar 🌹';
        giftIcon = '🌹';
        giftColor = 'from-red-600 to-rose-400';
        shipType = 'normal'; // Skirmisher
        count = Math.floor(Math.random() * 5) + 1;
        break;
      case 'chili':
        giftName = 'Cabai Pedas 🌶️';
        giftIcon = '🌶️';
        giftColor = 'from-amber-600 to-red-600';
        shipType = 'elite';
        count = 1;
        break;
      case 'tiktok':
        giftName = 'TikTok Logo 🎵';
        giftIcon = '🎵';
        giftColor = 'from-teal-400 to-fuchsia-600';
        shipType = 'elite';
        count = 1;
        break;
      case 'universe':
        giftName = 'ALAM SEMESTA 🪐';
        giftIcon = '🪐';
        giftColor = 'from-purple-800 via-indigo-950 to-neutral-950';
        shipType = 'boss';
        count = 1;
        break;
    }

    addComment(sender, `mengirimkan ${giftName}`, team, {
      name: giftName,
      icon: giftIcon,
      count,
      color: giftColor,
    });

    // Spawn specialized heavy fighter
    const pool = isRed ? MOCK_EMOJIS_RED : MOCK_EMOJIS_BLUE;
    const emoji = pool[Math.floor(Math.random() * pool.length)];

    const trigger = {
      team,
      type: shipType,
      name: sender,
      emoji: giftKey === 'universe' ? '🪐' : emoji,
      giftName: giftName,
    };

    setSpawnTrigger(trigger);
    channelRef.current?.postMessage({ type: 'SPAWN_TRIGGER', payload: trigger });
  };

  // Wipe battlefield
  const handleClearBattle = () => {
    setClearTrigger((prev) => prev + 1);
    setComments([]);
    channelRef.current?.postMessage({ type: 'CLEAR_BATTLE' });
  };

  // Autonomous TikTok Live chat Simulator Loop
  useEffect(() => {
    if (!autoCommentActive) return;

    const interval = setInterval(() => {
      const roll = Math.random();
      const username = MOCK_USERNAMES[Math.floor(Math.random() * MOCK_USERNAMES.length)];

      if (roll < 0.45) {
        const assignedTeam: Team = Math.random() > 0.5 ? 1 : 2;
        addComment(username, assignedTeam === 1 ? '1' : '2', assignedTeam);
      } else if (roll < 0.85) {
        const randomChat = MOCK_CHATTER[Math.floor(Math.random() * MOCK_CHATTER.length)];
        const guessedTeam: Team | undefined = randomChat.includes('merah') || randomChat.includes('1') 
          ? 1 
          : randomChat.includes('biru') || randomChat.includes('2') 
            ? 2 
            : undefined;

        addComment(username, randomChat, guessedTeam);
      } else {
        const randGift = ['rose', 'chili', 'tiktok', 'universe'][Math.floor(Math.random() * 4)];
        const giftKey = randGift === 'universe' && Math.random() > 0.25 ? 'rose' : randGift;
        const targetTeam: Team = Math.random() > 0.5 ? 1 : 2;
        handleTriggerGiftSimulation(giftKey, targetTeam);
      }
    }, Math.random() * 700 + 750);

    return () => clearInterval(interval);
  }, [autoCommentActive, addComment]);

  // Initial spawner setup for fast visual background
  useEffect(() => {
    setTimeout(() => {
      for (let i = 0; i < 4; i++) {
        const name1 = `PrajuritRed_${i+1}`;
        const name2 = `PrajuritBlue_${i+1}`;
        setSpawnTrigger({ team: 1, type: 'normal', name: name1, emoji: MOCK_EMOJIS_RED[i % MOCK_EMOJIS_RED.length] });
        setTimeout(() => {
          setSpawnTrigger({ team: 2, type: 'normal', name: name2, emoji: MOCK_EMOJIS_BLUE[i % MOCK_EMOJIS_BLUE.length] });
        }, 150);
      }
    }, 400);
  }, []);

  const isDashboard = currentPath === '/dash' || currentPath === '/dash/';

  // 1. GAME-ONLY ROUTE (Main Default View `/`)
  if (!isDashboard) {
    return (
      <div 
        id="obs-capture-arena"
        className="relative w-screen h-screen bg-[#020205] overflow-hidden select-none"
      >
        {/* Absolute Game Canvas spanning the entire window view edge to edge */}
        <div className="absolute inset-0 w-full h-full z-10">
          <GameCanvas
            settings={settings}
            onStatsChange={handleStatsChange}
            triggerSpawnEvent={spawnTrigger}
            clearTrigger={clearTrigger}
            selectedTeamToPlay={selectedTeamToPlay}
          />
        </div>

        {/* Dynamic score streamer banner overlaid subtly */}
        <div className="absolute top-5 left-1/2 -translate-x-1/2 z-20 pointer-events-none w-full max-w-lg px-4">
          <div className="flex items-center justify-between bg-black/50 backdrop-blur-md border border-white/5 rounded-full px-5 py-2.5 shadow-2xl">
            {/* Team Red Score */}
            <div className="flex items-center gap-2 font-mono">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-red-400 leading-none">ALPHA</span>
                <span className="text-sm font-black text-red-500">{stats.teamScore1}</span>
              </div>
            </div>

            {/* Title Badge Indicator */}
            <div className="flex flex-col items-center">
              <span className="text-[11px] font-display font-light text-white/55 tracking-widest leading-none">
                BATTLEGROUND
              </span>
              <span className="text-[8px] font-mono text-emerald-400 mt-0.5 tracking-wider uppercase">
                ● LIVE SYNC
              </span>
            </div>

            {/* Team Blue Score */}
            <div className="flex items-center gap-2 font-mono text-right">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-blue-400 leading-none">BETA</span>
                <span className="text-sm font-black text-blue-400">{stats.teamScore2}</span>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
            </div>
          </div>
        </div>

        {/* Pristine Full Window Game View without overlays */}
      </div>
    );
  }

  // 2. STRIP-DOWN DASHBOARD ROUTE (`/dash`)
  return (
    <div className="flex flex-col h-screen w-screen bg-[#04040a] text-white p-4 font-sans select-none overflow-hidden relative">
      {/* Background Matrix overlays for high tech aesthetic */}
      <div className="absolute inset-0 sophisticated-grid opacity-30 pointer-events-none z-0" />
      <div className="absolute inset-0 sophisticated-grid-large opacity-15 pointer-events-none z-0" />

      {/* DASHBOARD HEADER */}
      <header className="bg-black/40 backdrop-blur-lg border border-white/10 rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-4 shadow-xl z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-tr from-emerald-600 to-emerald-500 rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.3)] animate-pulse">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <h1 className="font-display font-black text-sm sm:text-base tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-white to-teal-400">
              TIKTOK SPACE BATTLE DESK
            </h1>
            <span className="text-[10px] text-white/40 font-mono tracking-widest uppercase">
              Live Streamer Console Panel
            </span>
          </div>
        </div>

        {/* Live Score Metrics */}
        <div className="flex items-center gap-5 bg-black/60 border border-white/10 rounded-lg px-4 py-1.5 font-mono">
          <div className="text-center">
            <span className="text-[9px] font-bold text-red-400 uppercase tracking-widest block">Team Alpha</span>
            <span className="text-base font-black text-red-500 block">{stats.teamScore1}</span>
            <span className="text-[9px] text-white/40 block">Qty: {stats.activeCount1}</span>
          </div>
          
          <div className="text-white/25 text-[11px] font-bold italic h-6 flex items-center border-l border-r border-white/10 px-3">VS</div>
          
          <div className="text-center">
            <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest block">Team Beta</span>
            <span className="text-base font-black text-blue-400 block">{stats.teamScore2}</span>
            <span className="text-[9px] text-white/40 block">Qty: {stats.activeCount2}</span>
          </div>
        </div>

        {/* Navigation Action Launching button */}
        <div className="flex items-center gap-2">
          {/* Quick link to / displaying game arena only */}
          <button
            onClick={() => window.open('/', '_blank')}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold font-sans cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_12px_rgba(16,185,129,0.3)]"
          >
            <span>BUKA WINDOW DISPLAY (OBS)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* DASHBOARD WORKSPACE BODY */}
      <main className="flex-1 flex flex-col lg:flex-row gap-4 min-h-0 mt-4 z-10">
        
        {/* LEFT COMPONENT: Embedded Preview game monitor canvas */}
        <div className="flex-1 flex flex-col gap-3 min-w-0 min-h-0">
          <div className="flex-1 min-h-0 relative rounded-xl overflow-hidden border border-white/10 shadow-[0_0_20px_rgba(0,0,0,0.85)]">
            <GameCanvas
              settings={settings}
              onStatsChange={handleStatsChange}
              triggerSpawnEvent={spawnTrigger}
              clearTrigger={clearTrigger}
              selectedTeamToPlay={selectedTeamToPlay}
            />
            {/* Hover screen Badge showing monitor badge */}
            <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-lg text-[9px] font-mono text-white/60 pointer-events-none z-20">
              👀 Preview Monitor Aktif • Sesuai Layar OBS
            </div>
          </div>

          {/* Settings deployment controllers */}
          <div className="shrink-0">
            <ControlPanel
              settings={settings}
              onSettingsChange={broadcastSettings}
              onClearBattle={handleClearBattle}
              selectedTeamToPlay={selectedTeamToPlay}
              onSelectedTeamToPlayChange={broadcastSelectedTeamToPlay}
              onManualSpawn={handleManualSpawn}
              autoCommentActive={autoCommentActive}
              onAutoCommentChange={broadcastAutoCommentChange}
            />
          </div>
        </div>

        {/* RIGHT COMPONENT: TikTok chat feed stream simulator */}
        <div className="w-full lg:w-96 shrink-0 h-[380px] lg:h-full lg:max-h-full">
          <SidebarChat
            comments={comments}
            teamScore1={stats.teamScore1}
            teamScore2={stats.teamScore2}
            activeCount1={stats.activeCount1}
            activeCount2={stats.activeCount2}
            onSendManualMessage={handleSendManualComment}
            onTriggerGiftSimulation={handleTriggerGiftSimulation}
          />
        </div>

      </main>
    </div>
  );
}

