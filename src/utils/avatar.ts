/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Procedural Avatar and Profile Photo generator to ensure beautiful, standalone visual profile circles

export interface ColorScheme {
  primary: string;
  secondary: string;
  bgGradStart: string;
  bgGradEnd: string;
  glow: string;
}

const COLOR_SCHEMES_TEAM_1: ColorScheme[] = [
  { primary: '#ff003c', secondary: '#f39c12', bgGradStart: '#4a000e', bgGradEnd: '#1a0005', glow: 'rgba(255, 0, 60, 0.6)' },
  { primary: '#ff3e3e', secondary: '#e74c3c', bgGradStart: '#3c1010', bgGradEnd: '#1e0505', glow: 'rgba(255, 62, 62, 0.6)' },
  { primary: '#e67e22', secondary: '#f1c40f', bgGradStart: '#3d1c02', bgGradEnd: '#1d0c00', glow: 'rgba(230, 126, 34, 0.6)' },
  { primary: '#ff00aa', secondary: '#9b59b6', bgGradStart: '#300020', bgGradEnd: '#150010', glow: 'rgba(255, 0, 170, 0.6)' },
];

const COLOR_SCHEMES_TEAM_2: ColorScheme[] = [
  { primary: '#00ccff', secondary: '#3498db', bgGradStart: '#002b47', bgGradEnd: '#00101c', glow: 'rgba(0, 204, 255, 0.6)' },
  { primary: '#00ffaa', secondary: '#2ecc71', bgGradStart: '#003820', bgGradEnd: '#00150a', glow: 'rgba(0, 255, 170, 0.6)' },
  { primary: '#3d3dff', secondary: '#8e44ad', bgGradStart: '#11113b', bgGradEnd: '#06061c', glow: 'rgba(61, 61, 255, 0.6)' },
  { primary: '#00f2fe', secondary: '#4facfe', bgGradStart: '#002e40', bgGradEnd: '#00121a', glow: 'rgba(0, 242, 254, 0.6)' },
];

export function getTeamColorScheme(team: 1 | 2 | 3, seed: string): ColorScheme {
  // Hash the seed to consistently get the same color scheme
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);
  
  if (team === 3) {
    const neutralSchemes = [
      { primary: '#10b981', secondary: '#34d399', bgGradStart: '#064e3b', bgGradEnd: '#022c22', glow: 'rgba(16, 185, 129, 0.6)' },
      { primary: '#059669', secondary: '#10b981', bgGradStart: '#042f2e', bgGradEnd: '#011c14', glow: 'rgba(5, 150, 105, 0.6)' }
    ];
    return neutralSchemes[hash % neutralSchemes.length];
  }
  
  const schemes = team === 1 ? COLOR_SCHEMES_TEAM_1 : COLOR_SCHEMES_TEAM_2;
  return schemes[hash % schemes.length];
}

// Draw a beautiful profile photo with a glowing ring, procedural spaceship icon, or custom emoji/initials
export function drawProfileCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  team: 1 | 2 | 3,
  seed: string,
  emoji: string,
  healthPercent: number,
  isBoss: boolean = false
) {
  const scheme = getTeamColorScheme(team, seed);
  
  // 1. Draw Outer Glow Ring (Health-dependent thickness or size)
  ctx.save();
  ctx.shadowBlur = isBoss ? 20 : 12;
  ctx.shadowColor = scheme.primary;
  
  // Decreasing health dims the glow
  const currentGlowAlpha = Math.max(0.2, healthPercent);
  ctx.strokeStyle = team === 1 
    ? `rgba(255, 0, 60, ${currentGlowAlpha})` 
    : team === 2
      ? `rgba(0, 204, 255, ${currentGlowAlpha})`
      : `rgba(16, 185, 129, ${currentGlowAlpha})`;
    
  ctx.lineWidth = isBoss ? 5 : 3;
  ctx.beginPath();
  ctx.arc(x, y, radius + 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
 
  // 2. Draw Solid Background Circle with Gradient
  ctx.save();
  const grad = ctx.createRadialGradient(x, y, 2, x, y, radius);
  grad.addColorStop(0, scheme.bgGradStart);
  grad.addColorStop(1, scheme.bgGradEnd);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  
  // Outer boundary line
  ctx.strokeStyle = `rgba(255, 255, 255, 0.25)`;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
 
  // 3. Draw Procedural Space Emblem/Wings in background
  ctx.save();
  ctx.strokeStyle = team === 1 
    ? 'rgba(255, 50, 50, 0.4)' 
    : team === 2
      ? 'rgba(50, 200, 255, 0.4)'
      : 'rgba(50, 220, 130, 0.4)';
  ctx.lineWidth = isBoss ? 2 : 1.5;
  ctx.beginPath();
  
  // Generate geometric star/spaceship wings based on seed
  let hashNum = 0;
  for (let i = 0; i < seed.length; i++) {
    hashNum += seed.charCodeAt(i);
  }
  const wingsNum = 3 + (hashNum % 4); // 3 to 6 wings
  
  for (let i = 0; i < wingsNum; i++) {
    const angle = (i * (Math.PI * 2)) / wingsNum;
    const fromX = x + Math.cos(angle) * (radius * 0.4);
    const fromY = y + Math.sin(angle) * (radius * 0.4);
    const toX = x + Math.cos(angle) * (radius * 0.95);
    const toY = y + Math.sin(angle) * (radius * 0.95);
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
  }
  ctx.stroke();
  ctx.restore();

  // 4. Draw emoji or initial at the center
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // Set font size proportionally
  const fontSize = Math.floor(radius * 1.1);
  ctx.font = `${fontSize}px system-ui, sans-serif`;
  
  // Let the emoji center perfectly
  ctx.fillText(emoji || '👽', x, y + (radius * 0.05));
  ctx.restore();

  // 5. Draw decorative HUD markings
  ctx.save();
  ctx.strokeStyle = scheme.secondary;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  // Draw top-left / bottom-right matching HUD brackets
  const bracketSize = radius * 0.45;
  // Top-left bracket
  ctx.arc(x, y, radius - 1, Math.PI * 1.1, Math.PI * 1.4);
  // Bottom-right bracket
  ctx.arc(x, y, radius - 1, Math.PI * 0.1, Math.PI * 0.4);
  ctx.stroke();
  ctx.restore();
}
