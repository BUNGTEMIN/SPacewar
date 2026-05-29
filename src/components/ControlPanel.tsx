/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GameSettings, Team, ShipType } from '../types';
import { Sword, RotateCcw, Sliders, Volume2, Eye, Gift } from 'lucide-react';

interface ControlPanelProps {
  settings: GameSettings;
  onSettingsChange: (newSettings: GameSettings) => void;
  onClearBattle: () => void;
  selectedTeamToPlay: Team | 'none';
  onSelectedTeamToPlayChange: (val: Team | 'none') => void;
  onManualSpawn: (team: Team, type: ShipType) => void;
  autoCommentActive: boolean;
  onAutoCommentChange: (active: boolean) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  settings,
  onSettingsChange,
  onClearBattle,
  selectedTeamToPlay,
  onSelectedTeamToPlayChange,
  onManualSpawn,
  autoCommentActive,
  onAutoCommentChange,
}) => {
  return (
    <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-xl p-5 text-white font-sans w-full grid grid-cols-1 md:grid-cols-3 gap-6 shadow-2xl select-none z-10">
      
      {/* 1. Tactical Command Controls */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 border-b border-white/10 pb-2 text-red-400 font-bold text-xs uppercase tracking-widest font-display">
          <Sword className="w-4 h-4 text-red-505" />
          <span>Tactical Deployer</span>
        </div>
        
        <div className="space-y-3">
          {/* Team Alpha Spawns */}
          <div className="flex flex-col gap-1.5 p-2.5 rounded-lg bg-red-950/15 border border-red-500/20 shadow-[0_0_8px_rgba(239,68,68,0.08)]">
            <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest font-mono">Team Alpha (Kiri)</span>
            <div className="grid grid-cols-3 gap-1">
              <button
                onClick={() => onManualSpawn(1, 'normal')}
                className="py-1 px-1.5 bg-red-950/40 hover:bg-red-900/50 hover:text-white border border-red-500/20 text-[10px] text-red-200 font-bold rounded cursor-pointer transition-colors"
              >
                Normal
              </button>
              <button
                onClick={() => onManualSpawn(1, 'elite')}
                className="py-1 px-1.5 bg-amber-950/40 hover:bg-amber-900/50 hover:text-white border border-amber-500/20 text-[10px] text-amber-200 font-bold rounded cursor-pointer transition-colors"
              >
                Elite
              </button>
              <button
                onClick={() => onManualSpawn(1, 'boss')}
                className="py-1 px-1.5 bg-red-650 hover:bg-red-550 text-[10px] text-white font-bold rounded cursor-pointer transition-all shadow-[0_0_10px_rgba(220,38,38,0.25)]"
              >
                BOSS
              </button>
            </div>
          </div>

          {/* Team Beta Spawns */}
          <div className="flex flex-col gap-1.5 p-2.5 rounded-lg bg-blue-950/15 border border-blue-500/20 shadow-[0_0_8px_rgba(59,130,246,0.08)]">
            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest font-mono">Team Beta (Kanan)</span>
            <div className="grid grid-cols-3 gap-1">
              <button
                onClick={() => onManualSpawn(2, 'normal')}
                className="py-1 px-1.5 bg-blue-950/40 hover:bg-blue-900/50 hover:text-white border border-blue-500/20 text-[10px] text-blue-200 font-bold rounded cursor-pointer transition-colors"
              >
                Normal
              </button>
              <button
                onClick={() => onManualSpawn(2, 'elite')}
                className="py-1 px-1.5 bg-emerald-950/40 hover:bg-emerald-900/50 hover:text-white border border-emerald-500/20 text-[10px] text-emerald-200 font-bold rounded cursor-pointer transition-colors"
              >
                Elite
              </button>
              <button
                onClick={() => onManualSpawn(2, 'boss')}
                className="py-1 px-1.5 bg-blue-600 hover:bg-blue-500 text-[10px] text-white font-bold rounded cursor-pointer transition-all shadow-[0_0_10px_rgba(37,99,235,0.25)]"
              >
                BOSS
              </button>
            </div>
          </div>
        </div>

        {/* Clear game button */}
        <button
          onClick={onClearBattle}
          className="flex items-center justify-center gap-2 mt-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all cursor-pointer text-xs font-bold text-white/95 active:scale-[0.98] shadow-sm"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>WIPE BATTLEGROUND</span>
        </button>
      </div>

      {/* 2. Audio & Visual HUD Adjustments */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 border-b border-white/10 pb-2 text-red-400 font-bold text-xs uppercase tracking-widest font-display">
          <Sliders className="w-4 h-4 text-red-505" />
          <span>Sistem & Integrasi</span>
        </div>
        
        {/* Play as client selector */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-white/50 uppercase tracking-widest font-mono">Kendalikan Kapal (Host Play)</label>
          <div className="grid grid-cols-3 gap-1">
            <button
              onClick={() => onSelectedTeamToPlayChange(1)}
              className={`py-1.5 text-[11px] font-bold rounded transition-all cursor-pointer border ${
                selectedTeamToPlay === 1 
                  ? 'bg-red-650 text-white border-red-500/40 shadow-[0_0_10px_rgba(239,68,68,0.25)]' 
                  : 'bg-black/40 text-white/60 hover:text-white border-white/10 hover:bg-white/5'
              }`}
            >
              Alpha
            </button>
            <button
              onClick={() => onSelectedTeamToPlayChange(2)}
              className={`py-1.5 text-[11px] font-bold rounded transition-all cursor-pointer border ${
                selectedTeamToPlay === 2 
                  ? 'bg-blue-600 text-white border-blue-500/40 shadow-[0_0_10px_rgba(59,130,246,0.25)]' 
                  : 'bg-black/40 text-white/60 hover:text-white border-white/10 hover:bg-white/5'
              }`}
            >
              Beta
            </button>
            <button
              onClick={() => onSelectedTeamToPlayChange('none')}
              className={`py-1.5 text-[11px] font-bold rounded transition-all cursor-pointer border ${
                selectedTeamToPlay === 'none' 
                  ? 'bg-white/10 text-white border-white/25' 
                  : 'bg-black/40 text-white/60 hover:text-white border-white/10 hover:bg-white/5'
              }`}
            >
              Spectator
            </button>
          </div>
        </div>

        {/* AI Comment storm simulation toggle */}
        <div className="flex items-center justify-between p-2.5 rounded-lg bg-black/40 border border-white/10 mt-1">
          <div className="flex flex-col">
            <span className="text-xs font-sans font-bold text-white/95">Simulasi Komentar</span>
            <span className="text-[9px] text-white/40">Mulai komentar TikTok otomatis</span>
          </div>
          <button
            onClick={() => onAutoCommentChange(!autoCommentActive)}
            className={`px-3 py-1.5 rounded text-[10px] font-bold transition-all cursor-pointer border ${
              autoCommentActive 
                ? 'bg-red-650 hover:bg-red-550 text-white border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]' 
                : 'bg-white/5 hover:bg-white/10 text-white/50 border-white/10'
            }`}
          >
            {autoCommentActive ? 'LIVE ACTIVE' : 'LIVE PAUSED'}
          </button>
        </div>

        {/* Sound sliders & toggler */}
        <div className="flex items-center gap-3 mt-1 justify-between">
          <div className="flex items-center gap-1.5 text-xs text-white/80 font-sans font-semibold">
            <button 
              onClick={() => onSettingsChange({ ...settings, soundEnabled: !settings.soundEnabled })}
              className="p-1.5 hover:bg-white/5 rounded-lg border border-transparent hover:border-white/10 cursor-pointer text-white/70 hover:text-white"
            >
              {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-white/30" />}
            </button>
            <span>Volume Synth</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={settings.gameVolume}
            onChange={(e) => onSettingsChange({ ...settings, gameVolume: parseFloat(e.target.value) })}
            className="w-24 accent-red-500 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
            disabled={!settings.soundEnabled}
          />
        </div>
      </div>

      {/* 3. Game Settings & Physics Tweaks */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 border-b border-white/10 pb-2 text-red-400 font-bold text-xs uppercase tracking-widest font-display">
          <Eye className="w-4 h-4 text-red-505" />
          <span>Fisika & HUD Visual</span>
        </div>

        <div className="space-y-2">
          {/* Laser velocity speed */}
          <div className="flex items-center justify-between text-xs text-white/80 font-medium">
            <span>Kecepatan Laser</span>
            <span className="font-mono font-bold text-red-400">{settings.laserSpeed} px</span>
          </div>
          <input
            type="range"
            min="4"
            max="16"
            step="1"
            value={settings.laserSpeed}
            onChange={(e) => onSettingsChange({ ...settings, laserSpeed: parseInt(e.target.value) })}
            className="w-full accent-red-500 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
          />

          {/* Fire Rate Multiplier offset */}
          <div className="flex items-center justify-between text-xs text-white/80 font-medium mt-1">
            <span>Kerapatan Tembakan</span>
            <span className="font-mono font-bold text-red-400">
              {settings.fireRateMultiplier === 0.5 ? 'SANGAT CEPAT' : settings.fireRateMultiplier === 1 ? 'NORMAL' : 'LAMBAT'}
            </span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.5"
            value={settings.fireRateMultiplier}
            onChange={(e) => onSettingsChange({ ...settings, fireRateMultiplier: parseFloat(e.target.value) })}
            className="w-full h-1 accent-red-500 bg-white/10 rounded-lg appearance-none cursor-pointer"
          />

          {/* Toggle names and indicators */}
          <div className="flex justify-between items-center gap-2 mt-2">
            <label className="flex items-center gap-1.5 text-[10px] text-white/50 font-sans cursor-pointer select-none">
              <input
                type="checkbox"
                checked={settings.showNames}
                onChange={(e) => onSettingsChange({ ...settings, showNames: e.target.checked })}
                className="accent-red-550 rounded bg-black/40 border-white/20"
              />
              <span>Username</span>
            </label>

            <label className="flex items-center gap-1.5 text-[10px] text-white/50 font-sans cursor-pointer select-none">
              <input
                type="checkbox"
                checked={settings.showHealthBars}
                onChange={(e) => onSettingsChange({ ...settings, showHealthBars: e.target.checked })}
                className="accent-red-550 rounded bg-black/40 border-white/20"
              />
              <span>HP Bar</span>
            </label>
          </div>

          {/* Core Space Aesthetic Background Theme Options */}
          <div className="mt-4 border-t border-white/10 pt-3 flex flex-col">
            <label className="text-[10px] font-bold text-white/50 uppercase tracking-widest font-mono block mb-2">Tema Latar Angkasa</label>
            <div className="grid grid-cols-3 gap-1 mb-2">
              {(['Nebula', 'Asteroid Belt', 'Void'] as const).map((themeName) => (
                <button
                  key={themeName}
                  type="button"
                  onClick={() => onSettingsChange({ ...settings, theme: themeName })}
                  className={`py-1.5 px-1 text-[9px] font-bold rounded border transition-all cursor-pointer text-center truncate ${
                    (settings.theme || 'Nebula') === themeName
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/35 shadow-[0_0_8px_rgba(245,158,11,0.15)]'
                      : 'bg-black/30 hover:bg-black/55 text-white/40 hover:text-white border-white/5'
                  }`}
                >
                  {themeName === 'Asteroid Belt' ? 'Asteroid' : themeName}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                const themes = ['Nebula', 'Asteroid Belt', 'Void'] as const;
                const current = settings.theme || 'Nebula';
                const filtered = themes.filter((t) => t !== current);
                const randTheme = filtered[Math.floor(Math.random() * filtered.length)];
                onSettingsChange({ ...settings, theme: randTheme });
              }}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 mt-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 hover:text-white text-[10px] font-bold border border-amber-500/20 transition-all cursor-pointer active:scale-[0.98] uppercase tracking-wider font-mono shadow-sm"
            >
              <span>PUTAR TEMA RANDOM 🪐</span>
            </button>
          </div>

          {/* Fitur Airdrop Simulasi */}
          <div className="mt-4 border-t border-white/10 pt-3 flex flex-col">
            <label className="text-[10px] font-bold text-white/50 uppercase tracking-widest font-mono block mb-1">Airdrop & Senjata Spesial</label>
            <p className="text-[8.5px] text-white/35 leading-normal mb-2.5">
              Kirim airdrop ransum darurat ke arena. Jika ditembak atau ditabrak jet tempur kawan/lawan, memicu perbaikan HP Max atau mengaktifkan skill senjata khusus (Missile, Spread, Beam)!
            </p>
            <button
              type="button"
              onClick={() => {
                onSettingsChange({
                  ...settings,
                  airdropTriggerSeq: (settings.airdropTriggerSeq || 0) + 1,
                });
              }}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 hover:text-white text-[10px] font-bold border border-emerald-500/20 transition-all cursor-pointer active:scale-[0.98] uppercase tracking-wider font-mono shadow-md"
            >
              <Gift className="w-3.5 h-3.5 text-emerald-400 animate-bounce" />
              <span>KIRIM AIRDROP SPESIAL 📦</span>
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};
