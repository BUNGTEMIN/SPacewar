/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { TikTokComment, Team } from '../types';
import { Sparkles, Gift, Send, Users } from 'lucide-react';

interface SidebarChatProps {
  comments: TikTokComment[];
  teamScore1: number;
  teamScore2: number;
  activeCount1: number;
  activeCount2: number;
  onSendManualMessage: (username: string, message: string) => void;
  onTriggerGiftSimulation: (giftName: string, team: Team) => void;
}

const LIVE_GIFTS = [
  { name: 'Rose 🌹', key: 'rose', emoji: '🌹', cost: '1 Coin', color: 'from-rose-500 to-pink-500', desc: 'Spawn Skirmisher (Fast but fragile)' },
  { name: 'Chili 🌶️', key: 'chili', emoji: '🌶️', cost: '5 Coins', color: 'from-amber-600 to-red-600', desc: 'Spawn Fire Laser Fighter' },
  { name: 'TikTok 🎵', key: 'tiktok', emoji: '🎵', cost: '20 Coins', color: 'from-cyan-500 to-fuchsia-500', desc: 'Spawn Laser Shield Tank' },
  { name: 'Universe 🪐', key: 'universe', emoji: '🪐', cost: '99 Coins', color: 'from-violet-600 to-indigo-800 animate-pulse', desc: 'SPAWN MEGA BOSS!' },
];

export const SidebarChat: React.FC<SidebarChatProps> = ({
  comments,
  teamScore1,
  teamScore2,
  activeCount1,
  activeCount2,
  onSendManualMessage,
  onTriggerGiftSimulation,
}) => {
  const [username, setUsername] = useState('PlayerOne');
  const [message, setMessage] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<Team>(1);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when comments update
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    
    // If user typed 1 or 2 as the absolute message, or prefixed with 1 or 2
    let checkedMessage = message;
    if (message.trim() === '1') {
      checkedMessage = '1';
    } else if (message.trim() === '2') {
      checkedMessage = '2';
    }

    onSendManualMessage(username.trim(), checkedMessage);
    setMessage('');
  };

  return (
    <div className="flex flex-col h-full bg-black/60 backdrop-blur-md border border-white/10 text-white w-full max-w-sm md:max-w-md pointer-events-auto shadow-2xl z-10 rounded-xl overflow-hidden">
      
      {/* Live Header Info */}
      <div className="p-4 border-b border-white/10 bg-black/40">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600"></span>
            </span>
            <div className="font-display font-medium uppercase tracking-[0.25em] text-xs text-red-400">
              TikTok LIVE
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-white/60 font-mono">
            <Users className="w-3 h-3 text-white/40" />
            <span>4.8K view</span>
          </div>
        </div>

        {/* Dynamic Kubu Faction Tug-Of-War Metrics */}
        <div className="grid grid-cols-2 gap-2 mt-2">
          {/* Kubu 1 status */}
          <div className="flex flex-col bg-red-950/35 border border-red-500/30 p-2.5 rounded-lg shadow-[0_0_10px_rgba(239,68,68,0.15)]">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest font-sans">Team Alpha</span>
              <span className="text-[9px] bg-red-950/60 text-red-300 px-1 py-0.5 rounded border border-red-500/20 font-mono font-bold">1</span>
            </div>
            <div className="text-xl font-bold font-mono text-red-500 mt-1">
              {teamScore1} <span className="text-[10px] text-white/40 font-normal">KO</span>
            </div>
            <div className="text-[10px] text-white/55 font-mono mt-0.5 flex justify-between">
              <span>Fighters:</span> 
              <span className="text-white font-semibold">{activeCount1}</span>
            </div>
          </div>

          {/* Kubu 2 status */}
          <div className="flex flex-col bg-blue-950/35 border border-blue-500/30 p-2.5 rounded-lg shadow-[0_0_10px_rgba(59,130,246,0.15)] block">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest font-sans">Team Beta</span>
              <span className="text-[9px] bg-blue-950/60 text-blue-300 px-1 py-0.5 rounded border border-blue-500/20 font-mono font-bold">2</span>
            </div>
            <div className="text-xl font-bold font-mono text-blue-400 mt-1">
              {teamScore2} <span className="text-[10px] text-white/40 font-normal">KO</span>
            </div>
            <div className="text-[10px] text-white/55 font-mono mt-0.5 flex justify-between">
              <span>Fighters:</span>
              <span className="text-white font-semibold">{activeCount2}</span>
            </div>
          </div>
        </div>

        {/* Multi-Team Percentage Bar */}
        <div className="mt-3 relative h-1.5 bg-white/5 rounded-full overflow-hidden flex">
          {activeCount1 + activeCount2 > 0 ? (
            <>
              <div 
                className="h-full bg-red-650 transition-all duration-500" 
                style={{ width: `${(activeCount1 / (activeCount1 + activeCount2)) * 100}%` }}
              />
              <div 
                className="h-full bg-blue-600 transition-all duration-500 flex-1"
              />
            </>
          ) : (
            <div className="w-full h-full bg-white/10" />
          )}
        </div>
      </div>

      {/* Real-time Scrolling Interactive Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[220px] scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {comments.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-white/40">
            <Sparkles className="w-7 h-7 opacity-35 mb-2 text-red-500 animate-pulse" />
            <p className="text-xs">Chating &quot;1&quot; atau &quot;2&quot; untuk spawning fighter!</p>
            <p className="text-[10px] text-white/30 mt-1">Simulator akan otomatis memproduksi penonton yang aktif.</p>
          </div>
        ) : (
          comments.map((cmt) => {
            const isGift = !!cmt.gift;
            
            return (
              <div
                key={cmt.id}
                className={`flex gap-2.5 items-start text-xs transition-transform duration-300 ${
                  isGift 
                    ? 'bg-gradient-to-r p-2.5 rounded-xl text-white border border-white/20 animate-pulse ring-1 ring-white/10 shadow-lg ' + cmt.gift?.color
                    : cmt.team === 1 
                      ? 'bg-red-950/20 border border-red-500/20 p-2.5 rounded-lg' 
                      : cmt.team === 2 
                        ? 'bg-blue-950/20 border border-blue-500/20 p-2.5 rounded-lg' 
                        : 'bg-white/5 border border-white/5 p-2.5 rounded-lg'
                }`}
              >
                {/* Simulated Mini Avatar circle */}
                <div 
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 select-none border ${
                    cmt.team === 1 
                      ? 'bg-gradient-to-tr from-red-950 to-red-800 text-red-200 border-red-500/30' 
                      : cmt.team === 2 
                        ? 'bg-gradient-to-tr from-blue-950 to-blue-800 text-blue-200 border-blue-500/30' 
                        : 'bg-gradient-to-tr from-stone-850 to-stone-750 text-white/80 border-white/10'
                  }`}
                >
                  {cmt.username.charAt(0).toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-[11px] text-white/95 truncate font-sans">
                      {cmt.username}
                    </span>
                    {cmt.team && (
                      <span className={`px-1.5 rounded text-[8px] font-sans font-extrabold uppercase tracking-wide ${
                        cmt.team === 1 
                          ? 'bg-red-500/20 text-red-400 border border-red-500/20' 
                          : 'bg-blue-500/20 text-blue-400 border border-blue-500/20'
                      }`}>
                        {cmt.team === 1 ? 'ALPHA' : 'BETA'}
                      </span>
                    )}
                  </div>
                  
                  {isGift ? (
                    <div className="mt-1 font-bold text-white flex items-center gap-1.5 select-none">
                      <span className="text-[13px] animate-bounce">{cmt.gift?.icon}</span>
                      <span className="text-white drop-shadow-md text-[11px]">
                        Mengirimkan <span className="underline italic">{cmt.gift?.name}</span> (x{cmt.gift?.count})
                      </span>
                    </div>
                  ) : (
                    <p className={`mt-0.5 leading-relaxed font-sans ${
                      cmt.message === '1' || cmt.message === '2' 
                        ? 'font-extrabold text-sm text-yellow-450' 
                        : 'text-white/85'
                    }`}>
                      {cmt.message}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Simulation Gifting Console Drawer */}
      <div className="p-3 border-t border-white/10 bg-black/50">
        <div className="flex items-center gap-1.5 mb-2 px-1 text-[10px] font-bold text-white/40 uppercase tracking-widest">
          <Gift className="w-3.5 h-3.5 text-red-500" />
          <span>Kirim Gift Simulator</span>
        </div>
        
        <div className="grid grid-cols-2 gap-1.5">
          {LIVE_GIFTS.map((gift) => (
            <button
              key={gift.key}
              onClick={() => onTriggerGiftSimulation(gift.key, selectedTeam)}
              className={`p-2 rounded-lg bg-black/40 border border-white/10 hover:border-white/25 hover:bg-white/5 text-left transition-all active:scale-[0.97] group cursor-pointer`}
              title={gift.desc}
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-sans">{gift.emoji}</span>
                <span className="text-[9px] text-white/40 font-mono tracking-wider">{gift.cost}</span>
              </div>
              <div className="text-[11px] font-bold text-white/90 mt-1 truncate group-hover:text-white">
                {gift.name.split(' ')[0]}
              </div>
              <div className="text-[9px] text-white/40 truncate leading-tight mt-0.5">
                {gift.desc.split(' (')[0]}
              </div>
            </button>
          ))}
        </div>
        
        {/* Destination Faction Select for Gift */}
        <div className="flex gap-2 items-center justify-between mt-3 px-1">
          <span className="text-[9px] text-white/45 font-mono uppercase tracking-wider">Target Gift:</span>
          <div className="flex gap-1">
            <button
              onClick={() => setSelectedTeam(1)}
              className={`px-3 py-1 text-[10px] font-bold rounded transition-all cursor-pointer border ${
                selectedTeam === 1 
                  ? 'bg-red-950/40 text-red-400 border-red-500/40 shadow-[0_0_10px_rgba(239,68,68,0.2)]' 
                  : 'bg-black/30 text-white/50 border-white/10'
              }`}
            >
              Team Alpha
            </button>
            <button
              onClick={() => setSelectedTeam(2)}
              className={`px-3 py-1 text-[10px] font-bold rounded transition-all cursor-pointer border ${
                selectedTeam === 2 
                  ? 'bg-blue-950/40 text-blue-400 border-blue-500/40 shadow-[0_0_10px_rgba(59,130,246,0.2)]' 
                  : 'bg-black/30 text-white/50 border-white/10'
              }`}
            >
              Team Beta
            </button>
          </div>
        </div>
      </div>

      {/* Manual Chat Input Form */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-white/10 bg-black/65 select-none text-white">
        
        {/* User setup grid */}
        <div className="grid grid-cols-3 gap-2 mb-2">
          <div className="col-span-1.8 font-sans">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value.substring(0, 15))}
              className="w-full bg-black/40 border border-white/10 px-2 py-1.5 rounded-lg text-xs font-semibold focus:outline-none focus:border-white/20 text-neutral-100 placeholder-white/30"
              maxLength={15}
            />
          </div>
          <div className="col-span-1 flex gap-1">
            <button
              type="button"
              onClick={() => onSendManualMessage(username, '1')}
              className="flex-1 bg-red-950/30 hover:bg-red-900/40 hover:text-red-300 text-red-400 font-bold rounded-lg text-xs transition-colors border border-red-500/25 cursor-pointer shadow-[0_0_8px_rgba(239,68,68,0.1)]"
              title="Spawn Team Alpha (1) normal fighter"
            >
              1
            </button>
            <button
              type="button"
              onClick={() => onSendManualMessage(username, '2')}
              className="flex-1 bg-blue-950/30 hover:bg-blue-900/40 hover:text-blue-300 text-blue-400 font-bold rounded-lg text-xs transition-colors border border-blue-500/25 cursor-pointer shadow-[0_0_8px_rgba(59,130,246,0.1)]"
              title="Spawn Team Beta (2) normal fighter"
            >
              2
            </button>
          </div>
        </div>

        {/* Real chat text box */}
        <div className="relative flex items-center">
          <input
            type="text"
            placeholder="Ketik '1' atau '2' untuk join..."
            value={message}
            onChange={(e) => setMessage(e.target.value.substring(0, 60))}
            className="w-full bg-black/40 border border-white/10 text-xs px-3 py-2.5 pr-10 rounded-lg text-white/90 placeholder-white/30 focus:outline-none focus:border-white/20"
            maxLength={60}
          />
          <button
            type="submit"
            className="absolute right-1 px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-red-400 transition-all cursor-pointer hover:text-red-300 hover:scale-105"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>

    </div>
  );
};
