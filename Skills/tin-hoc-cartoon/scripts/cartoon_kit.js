// Reusable Cartoon & Real-UI Rendering Kit for Tin học (16:9 & 9:16 responsive)
// Imports Lemo-Opuscar's core/lib.js when served via Lemo-Opuscar local server.
import { clamp, lerp, seg, ss, eo, eio, back, spring, hash, TAU } from '/core/lib.js';

export { clamp, lerp, seg, ss, eo, eio, back, spring, hash, TAU };

export const INK = '#231F20';
export const BPM = 116;
export const BEAT = 60 / BPM;

// ---------- Timing & Word-Sync Helpers ----------
export function findScene(timing, id) {
  return timing.scenes.find(s => s.id === id);
}

function wordAbsTime(sc, w) {
  const firstT = sc.words && sc.words.length ? sc.words[0].t : 0;
  // Detect whether timing.json stores absolute timestamps (e.g. Make-AI-video) or scene-relative
  return firstT >= sc.start - 0.25 ? w.t : sc.start + w.t;
}

export function wordTime(timing, sceneId, keyword, fallbackFrac = 0.25) {
  const sc = findScene(timing, sceneId);
  if (!sc) return 0;
  let occurrence = 1;
  let rawKw = keyword;
  if (Array.isArray(keyword)) {
    rawKw = keyword[0];
    occurrence = Math.max(1, Number(keyword[1]) || 1);
  } else if (typeof keyword === 'number' && !Number.isNaN(keyword)) {
    return sc.start + Math.min(sc.duration - 0.1, Math.max(0, keyword));
  }
  const kw = String(rawKw || '').toLowerCase().trim();
  if (!kw) return sc.start + sc.speech * fallbackFrac;
  const words = sc.words || [];
  let hits = 0, lastHit = null;
  for (const w of words) {
    const ww = (w.w || '').toLowerCase().replace(/[.,!?:;*]/g, '');
    const kk = (w.k || '').toLowerCase();
    if (ww === kw || kk === kw || ww.includes(kw) || kk.includes(kw)) {
      hits++;
      lastHit = wordAbsTime(sc, w);
      if (hits >= occurrence) return lastHit;
    }
  }
  if (kw.includes(' ')) {
    const parts = kw.split(/\s+/);
    for (let i = 0; i <= words.length - parts.length; i++) {
      const slice = words.slice(i, i + parts.length).map(x => (x.w || '').toLowerCase().replace(/[.,!?:;*]/g, '')).join(' ');
      if (slice.includes(kw)) {
        hits++;
        lastHit = wordAbsTime(sc, words[i]);
        if (hits >= occurrence) return lastHit;
      }
    }
  }
  if (lastHit !== null) return lastHit;
  return sc.start + sc.speech * fallbackFrac;
}

export function activeSceneAt(timing, t) {
  for (let i = timing.scenes.length - 1; i >= 0; i--) {
    if (t >= timing.scenes[i].start - 0.001) return timing.scenes[i];
  }
  return timing.scenes[0];
}

export function isSpeaking(timing, t) {
  const sc = activeSceneAt(timing, t);
  if (!sc || !sc.words) return false;
  for (const w of sc.words) {
    const wt = wordAbsTime(sc, w);
    if (t >= wt && t <= wt + Math.max(0.12, w.d)) return true;
  }
  return false;
}

export function currentWordIndex(sc, t) {
  if (!sc || !sc.words || !sc.words.length) return -1;
  let idx = -1;
  for (let i = 0; i < sc.words.length; i++) {
    if (t >= wordAbsTime(sc, sc.words[i]) - 0.03) idx = i;
  }
  return idx;
}

// ---------- Responsive Layout ----------
export function getLayout(W, H) {
  const isPortrait = H > W;
  return {
    W, H, isPortrait,
    s: isPortrait ? W / 1080 : H / 1080,
    padX: isPortrait ? 64 : 96,
    headerY: isPortrait ? 110 : 74,
    capY: isPortrait ? Math.round(H * 0.625) : H - 96, // portrait: above the Shorts/TikTok UI band
    stage: isPortrait
      ? { x: 64, y: 230, w: W - 128, h: H - 560 }
      : { x: 96, y: 155, w: W - 192, h: H - 310 },
  };
}

// ---------- Geometry Helpers ----------
export function rrectPath(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawCartoonBox(ctx, x, y, w, h, r, {
  fill = '#FFFFFF',
  stroke = INK,
  lineWidth = 4,
  shadow = '#D8C7AE',
  shadowDx = 8,
  shadowDy = 8,
} = {}) {
  if (shadow) {
    rrectPath(ctx, x + shadowDx, y + shadowDy, w, h, r);
    ctx.fillStyle = shadow;
    ctx.fill();
  }
  rrectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

// ---------- Warm Studio Cartoon Backdrop ----------
export function drawBackdrop(ctx, W, H, t, {
  topColor = '#FFF9EE',
  botColor = '#F3E5CE',
  dotColor = 'rgba(228, 180, 120, 0.22)',
  accent = '#FF7A3D',
} = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, topColor);
  g.addColorStop(1, botColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Subtle drifting soft geometric clouds / halftone polka dots
  ctx.save();
  ctx.fillStyle = dotColor;
  const step = 76;
  const driftX = (t * 14) % step;
  const driftY = Math.sin(t * 0.4) * 8;
  for (let x = -step; x < W + step; x += step) {
    for (let y = -step; y < H + step; y += step) {
      const rowShift = (Math.floor(y / step) % 2) * (step * 0.5);
      ctx.beginPath();
      ctx.arc(x + rowShift + driftX, y + driftY, 5, 0, TAU);
      ctx.fill();
    }
  }

  // Soft decorative corner shapes
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(W * 0.92, H * 0.14, Math.min(W, H) * 0.22 + Math.sin(t * 1.1) * 8, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W * 0.08, H * 0.86, Math.min(W, H) * 0.18 + Math.cos(t * 0.9) * 8, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// ---------- Step Header Pill ----------
export function drawHeader(ctx, L, kicker, titleHtmlClean, accent = '#FF7A3D', enterP = 1) {
  const { W, s, headerY, padX } = L;
  const e = back(clamp(enterP), 1.4);
  ctx.save();
  ctx.translate(0, (1 - e) * -40);
  ctx.globalAlpha = clamp(enterP * 2);

  // Kicker pill
  ctx.font = `800 ${Math.round(24 * s)}px "Be Vietnam Pro", sans-serif`;
  const kTxt = kicker.toUpperCase();
  const kw = ctx.measureText(kTxt).width + 40 * s;
  const kh = 42 * s;
  const kx = L.isPortrait ? (W - kw) / 2 : padX;
  const ky = headerY - 46 * s;

  drawCartoonBox(ctx, kx, ky, kw, kh, kh / 2, {
    fill: accent, stroke: INK, lineWidth: 3.5 * s, shadow: INK, shadowDx: 4 * s, shadowDy: 4 * s
  });
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(kTxt, kx + kw / 2, ky + kh / 2 + 1 * s);

  // Title
  ctx.font = `900 ${Math.round((L.isPortrait ? 58 : 54) * s)}px "Barlow Condensed", "Be Vietnam Pro", sans-serif`;
  ctx.fillStyle = INK;
  ctx.textAlign = L.isPortrait ? 'center' : 'left';
  const tx = L.isPortrait ? W / 2 : padX + kw + 26 * s;
  const ty = L.isPortrait ? ky + kh + 42 * s : ky + kh / 2 + 2 * s;
  ctx.fillText(titleHtmlClean, tx, ty);
  ctx.restore();
}

// ---------- Chibi Teacher Character (Thầy giáo Tin học - Robotics, theo ảnh mẫu) ----------
// pose: { x, y, scale, flip, sq, rot, eyes:'normal'|'happy'|'wide'|'blink',
//         look:[dx,dy], talking:bool, point:bool, wave:bool, ruler:bool, cheer:bool }
export function drawTeacher(ctx, t, pose = {}) {
  const {
    x = 200, y = 500, scale = 1, flip = false, sq = 0, rot = 0,
    eyes = 'happy', look = [0, 0], talking = false,
    point = false, wave = false, ruler = true, cheer = false, shadow = true,
  } = pose;

  const blinkCycle = t % 3.4;
  const isBlinking = eyes === 'blink' || (blinkCycle > 3.22 && blinkCycle < 3.36);
  const beatPhase = (t / BEAT) % 1;
  const idleSq = sq + Math.sin(beatPhase * TAU) * 0.02;
  const sx = (1 + idleSq * 0.55) * (flip ? -1 : 1) * scale;
  const sy = (1 - idleSq) * scale;

  ctx.save();
  ctx.translate(x, y);

  if (shadow) {
    ctx.save();
    ctx.fillStyle = 'rgba(30,27,36,0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 5 * scale, 52 * scale * (1 + idleSq * 0.35), 11 * scale, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  ctx.rotate(rot);
  ctx.scale(sx, sy);

  const NAVY = '#23324A', NAVY_D = '#172233', PANTS = '#1E232D', SKIN = '#FCE0CE', HAIR = '#24262F';

  // Wooden ruler helper (in lower-right hand just like the reference illustration)
  const drawRuler = (hx, hy, ang) => {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang);
    drawCartoonBox(ctx, -10, -54, 22, 68, 4, { fill: '#E8B15A', stroke: INK, lineWidth: 3.5, shadow: null });
    ctx.strokeStyle = '#7C4A1D';
    ctx.lineWidth = 2;
    for (let tick = -42; tick <= 2; tick += 9) {
      ctx.beginPath(); ctx.moveTo(4, tick); ctx.lineTo(11, tick); ctx.stroke();
    }
    ctx.restore();
  };

  // Left-side arm (-32): points up-left toward board/content (or waves / cheers)
  ctx.save();
  const lAng = cheer ? -2.25 : (wave ? -2.1 + Math.sin(t * 14) * 0.42 : (point ? -2.55 + Math.sin(t * 4) * 0.06 : (pose.armL ?? 2.25)));
  const lShX = -32, lShY = -68;
  const lElX = lShX + Math.cos(lAng) * 26, lElY = lShY + Math.sin(lAng) * 26;
  const lHaX = lElX + Math.cos(lAng + (point ? -0.08 : -0.2)) * 22;
  const lHaY = lElY + Math.sin(lAng + (point ? -0.08 : -0.2)) * 22;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 22;
  ctx.beginPath(); ctx.moveTo(lShX, lShY); ctx.quadraticCurveTo(lElX, lElY, lHaX, lHaY); ctx.stroke();
  ctx.strokeStyle = NAVY; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(lShX, lShY); ctx.quadraticCurveTo(lElX, lElY, lHaX, lHaY); ctx.stroke();
  ctx.fillStyle = SKIN; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(lHaX, lHaY, 10, 0, TAU); ctx.fill(); ctx.stroke();
  if (point && !cheer && !wave) {
    const fAng = lAng - 0.1;
    ctx.strokeStyle = INK; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(lHaX, lHaY); ctx.lineTo(lHaX + Math.cos(fAng) * 16, lHaY + Math.sin(fAng) * 16); ctx.stroke();
    ctx.strokeStyle = SKIN; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(lHaX, lHaY); ctx.lineTo(lHaX + Math.cos(fAng) * 15, lHaY + Math.sin(fAng) * 15); ctx.stroke();
  }
  ctx.restore();

  // Legs & Shoes
  for (const lx of [-18, 18]) {
    ctx.fillStyle = PANTS; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    rrectPath(ctx, lx - 12, -30, 24, 24, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#15171E';
    ctx.beginPath(); ctx.ellipse(lx + 4, -4, 15, 8, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }

  // Torso (Dark Navy Button-up Shirt)
  ctx.fillStyle = NAVY; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  rrectPath(ctx, -36, -86, 72, 60, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = NAVY_D;
  ctx.beginPath(); ctx.moveTo(-14, -85); ctx.lineTo(0, -68); ctx.lineTo(14, -85); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(-18, -85); ctx.lineTo(0, -66); ctx.lineTo(18, -85); ctx.stroke();
  ctx.fillStyle = '#64748B';
  for (const by of [-56, -42]) { ctx.beginPath(); ctx.arc(0, by, 2.8, 0, TAU); ctx.fill(); }

  // Right-side arm (+32): holds wooden ruler (or raises in cheer!)
  ctx.save();
  const rAng = cheer ? -0.85 : (pose.armR ?? 1.05);
  const rShX = 32, rShY = -68;
  const rElX = rShX + Math.cos(rAng) * 24, rElY = rShY + Math.sin(rAng) * 24;
  const rHaX = rElX + Math.cos(rAng + 0.35) * 20, rHaY = rElY + Math.sin(rAng + 0.35) * 20;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 22;
  ctx.beginPath(); ctx.moveTo(rShX, rShY); ctx.quadraticCurveTo(rElX, rElY, rHaX, rHaY); ctx.stroke();
  ctx.strokeStyle = NAVY; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(rShX, rShY); ctx.quadraticCurveTo(rElX, rElY, rHaX, rHaY); ctx.stroke();
  if (ruler && !cheer) drawRuler(rHaX + 6, rHaY - 6, 0.72);
  ctx.fillStyle = SKIN; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(rHaX, rHaY, 10, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Chibi Head (Large friendly rounded head + ears)
  ctx.save();
  ctx.translate(0, -138);
  // Ears
  for (const ex of [-54, 54]) {
    ctx.fillStyle = SKIN; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(ex, 8, 12, 0, TAU); ctx.fill(); ctx.stroke();
  }
  // Face base
  ctx.fillStyle = SKIN; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(0, 2, 54, 46, 0, 0, TAU); ctx.fill(); ctx.stroke();

  // Rosy cheeks
  ctx.fillStyle = '#F898A4';
  ctx.globalAlpha = 0.78;
  ctx.beginPath(); ctx.ellipse(-32, 16, 10, 6, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(32, 16, 10, 6, 0, 0, TAU); ctx.fill();
  ctx.globalAlpha = 1;

  // Thick Square Black Glasses
  for (const gx of [-22, 22]) {
    rrectPath(ctx, gx - 19, -15, 38, 29, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  }
  // Glasses bridge
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-3, -2); ctx.lineTo(3, -2); ctx.stroke();

  // Eyes inside glasses
  const px = clamp(look[0], -1, 1) * 4;
  const py = clamp(look[1], -1, 1) * 3;
  for (const ex of [-22, 22]) {
    if (isBlinking) {
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex - 8, 0); ctx.lineTo(ex + 8, 0); ctx.stroke();
    } else if (eyes === 'happy') {
      ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(ex, 3, 9, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    } else {
      const rEye = eyes === 'wide' ? 8.5 : 7;
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(ex + px, -1 + py, rEye, 0, TAU); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(ex + px - 2, -3.5 + py, 2.5, 0, TAU); ctx.fill();
    }
  }

  // Mouth (D-smile when idle/happy, synced open mouth when talking!)
  const openAmt = talking ? (0.4 + 0.6 * Math.abs(Math.sin(t * 21))) : 0;
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  if (openAmt > 0.15) {
    ctx.fillStyle = '#991B1B';
    ctx.beginPath();
    ctx.arc(0, 17, 11, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath(); ctx.ellipse(0, 24, 6, 3.5 * openAmt, 0, 0, TAU); ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath(); ctx.arc(0, 17, 9, 0.15, Math.PI - 0.15); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Styled side-parted dark hair (layered over forehead cleanly!)
  ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-54, -2);
  ctx.bezierCurveTo(-60, -42, -25, -62, 12, -56);
  ctx.bezierCurveTo(44, -60, 62, -34, 54, -2);
  ctx.quadraticCurveTo(48, -22, 34, -26);
  ctx.quadraticCurveTo(14, -14, -4, -22);
  ctx.quadraticCurveTo(-24, -10, -42, -22);
  ctx.quadraticCurveTo(-50, -14, -54, -2);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Hair highlight strand
  ctx.strokeStyle = '#3B3E4D'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-18, -42); ctx.quadraticCurveTo(8, -48, 28, -36); ctx.stroke();

  // Eyebrows above glasses
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-31, -21); ctx.quadraticCurveTo(-21, -26, -12, -21); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -21); ctx.quadraticCurveTo(21, -26, 31, -21); ctx.stroke();

  ctx.restore();
  ctx.restore();
}

// ---------- Robot Assistant #1: Standing Humanoid Robot (theo robot bên phải ảnh mẫu) ----------
export function drawRobotHelper(ctx, t, pose = {}) {
  const { x = 200, y = 500, scale = 1, flip = false, wave = true, look = [0, 0], shadow = true } = pose;
  const bob = Math.sin(t * 5) * 4;
  ctx.save();
  ctx.translate(x, y);
  if (shadow) {
    ctx.fillStyle = 'rgba(30,27,36,0.16)';
    ctx.beginPath(); ctx.ellipse(0, 4 * scale, 38 * scale, 9 * scale, 0, 0, TAU); ctx.fill();
  }
  ctx.scale((flip ? -1 : 1) * scale, scale);
  ctx.translate(0, bob);

  // Legs
  for (const lx of [-14, 14]) {
    drawCartoonBox(ctx, lx - 7, -26, 14, 24, 5, { fill: '#94A3B8', stroke: INK, lineWidth: 3.5, shadow: null });
  }
  // Arms (right arm waves!)
  const wAng = wave ? -1.1 + Math.sin(t * 9) * 0.35 : 0.7;
  for (const [sx, ang] of [[-32, 2.3], [32, wAng]]) {
    const ex = sx + Math.cos(ang) * 24, ey = -58 + Math.sin(ang) * 24;
    ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, -58); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(sx, -58); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(ex, ey, 7, 0, TAU); ctx.fill(); ctx.stroke();
  }
  // Torso with glowing blue waveform chest screen
  drawCartoonBox(ctx, -30, -76, 60, 52, 12, { fill: '#CBD5E1', stroke: INK, lineWidth: 4, shadow: '#94A3B8', shadowDx: 4, shadowDy: 4 });
  drawCartoonBox(ctx, -20, -66, 40, 28, 6, { fill: '#1E293B', stroke: INK, lineWidth: 2.5, shadow: null });
  ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = -16; i <= 16; i += 4) {
    const wy = -52 + Math.sin(t * 10 + i * 0.45) * 7;
    i === -16 ? ctx.moveTo(i, wy) : ctx.lineTo(i, wy);
  }
  ctx.stroke();

  // Antenna + Square Rounded Head
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -128); ctx.lineTo(0, -144); ctx.stroke();
  ctx.fillStyle = Math.sin(t * 6) > 0 ? '#38BDF8' : '#FACC15';
  ctx.beginPath(); ctx.arc(0, -148, 7, 0, TAU); ctx.fill(); ctx.stroke();

  drawCartoonBox(ctx, -34, -128, 68, 48, 16, { fill: '#E2E8F0', stroke: INK, lineWidth: 4, shadow: '#94A3B8', shadowDx: 4, shadowDy: 4 });
  drawCartoonBox(ctx, -25, -120, 50, 32, 10, { fill: '#1E293B', stroke: INK, lineWidth: 2.5, shadow: null });
  // Glowing cyan eyes + smile
  ctx.fillStyle = '#38BDF8';
  for (const ex of [-11, 11]) {
    ctx.beginPath(); ctx.arc(ex + look[0] * 3, -106 + look[1] * 2, 4.5, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, -98, 7, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.restore();
}

// ---------- Robot Assistant #2: Wheeled Rover Robot (theo xe robot góc trái ảnh mẫu) ----------
export function drawRobotRover(ctx, t, pose = {}) {
  const { x = 200, y = 500, scale = 1, flip = false, wheelRot = 0, shadow = true } = pose;
  ctx.save();
  ctx.translate(x, y);
  if (shadow) {
    ctx.fillStyle = 'rgba(30,27,36,0.16)';
    ctx.beginPath(); ctx.ellipse(0, 4 * scale, 48 * scale, 10 * scale, 0, 0, TAU); ctx.fill();
  }
  ctx.scale((flip ? -1 : 1) * scale, scale);
  // Chassis
  drawCartoonBox(ctx, -40, -56, 80, 40, 12, { fill: '#CBD5E1', stroke: INK, lineWidth: 4, shadow: null });
  drawCartoonBox(ctx, -28, -46, 36, 22, 6, { fill: '#1E293B', stroke: INK, lineWidth: 2.5, shadow: null });
  ctx.fillStyle = '#4ADE80'; ctx.font = '800 12px monospace'; ctx.textAlign = 'center'; ctx.fillText('DATA', -10, -31);
  // Sensor head + antenna
  drawCartoonBox(ctx, 10, -76, 30, 24, 8, { fill: '#E2E8F0', stroke: INK, lineWidth: 3.5, shadow: null });
  ctx.fillStyle = '#38BDF8'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(20, -64, 5, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(32, -64, 5, 0, TAU); ctx.fill(); ctx.stroke();
  // Spinning wheels (rotates cleanly with distance!)
  for (const wx of [-24, 24]) {
    ctx.save();
    ctx.translate(wx, -14);
    ctx.rotate(wheelRot);
    ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FF7A3D';
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ---------- Authentic Scratch Cat Sprite (chuẩn 100% dáng chú Mèo Scratch ảnh mẫu) ----------
export function drawScratchCat(ctx, x, y, sc, t, { walking = false, happy = false, stopped = false, rot = 0 } = {}) {
  const SINK = '#1D253B', ORANGE = '#FFA41B', ORANGE_D = '#E08700';
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(29,37,59,0.16)';
  ctx.beginPath(); ctx.ellipse(0, 4 * sc, 46 * sc, 10 * sc, 0, 0, TAU); ctx.fill();

  const stride = walking ? Math.sin(t * 14) : 0.6;
  const bounce = walking ? Math.abs(Math.sin(t * 14)) * 10 : Math.sin(t * 3) * 2;
  ctx.translate(0, -bounce * sc);
  ctx.rotate(rot);
  ctx.scale(sc, sc);

  // Curved S-tail with signature white tip!
  const wag = Math.sin(t * (walking ? 10 : 3.5)) * 0.22;
  ctx.save();
  ctx.translate(-20, -38);
  ctx.rotate(wag);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-24, 6, -42, -8, -40, -28);
  ctx.bezierCurveTo(-39, -40, -26, -40, -25, -26);
  ctx.bezierCurveTo(-24, -14, -12, -8, 0, -10);
  ctx.closePath();
  ctx.fillStyle = ORANGE; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(-34, -29, 15, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.lineWidth = 4.5; ctx.strokeStyle = SINK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();

  // Back arm & back leg
  const drawLimb = (x0, y0, x1, y1, w, foot = false) => {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = SINK; ctx.lineWidth = w + 8;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = ORANGE; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    if (foot) {
      ctx.fillStyle = ORANGE; ctx.strokeStyle = SINK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(x1 + 8, y1 + 2, 13, 8, 0, 0, TAU); ctx.fill(); ctx.stroke();
    }
  };
  drawLimb(8, -50, 22 + stride * 8, -42, 10, false); // front-far arm
  drawLimb(-6, -24, -18 - stride * 18, -6, 11, true); // back leg

  // Torso with white belly patch
  ctx.save();
  ctx.translate(0, -44);
  ctx.rotate(0.18);
  ctx.fillStyle = ORANGE; ctx.strokeStyle = SINK; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.ellipse(0, 0, 20, 25, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.ellipse(9, 2, 10, 14, -0.2, 0, TAU); ctx.fill();
  ctx.restore();

  // Front leg & near arm (classic Scratch walking pose!)
  drawLimb(6, -24, 18 + stride * 18, -6, 11, true);
  drawLimb(-8, -52, -14 - stride * 10, -34, 10, false);

  // Iconic wide oval Scratch Head + pointy ears + big white muzzle + D-smile + 2 whiskers each side!
  ctx.save();
  ctx.translate(4, -92);
  ctx.rotate(-0.06);
  // Ears
  for (const [x1, y1, x2, y2, x3, y3] of [[-30, -18, -32, -50, -8, -30], [6, -32, 22, -52, 32, -20]]) {
    ctx.fillStyle = ORANGE; ctx.strokeStyle = SINK; ctx.lineWidth = 4.5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Head outline
  ctx.fillStyle = ORANGE; ctx.strokeStyle = SINK; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.ellipse(0, 0, 44, 34, 0, 0, TAU); ctx.fill(); ctx.stroke();

  // Wide lower white muzzle
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, 0, 42, 32, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.ellipse(6, 16, 40, 22, -0.05, 0, TAU); ctx.fill();
  ctx.restore();
  // Re-stroke head cleanly
  ctx.strokeStyle = SINK; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.ellipse(0, 0, 44, 34, 0, 0, TAU); ctx.stroke();

  // Big oval white eyes looking forward
  for (const [ex, ey, rx, ry] of [[-10, -8, 10, 13], [18, -10, 10, 13]]) {
    if (happy) {
      ctx.strokeStyle = SINK; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(ex, ey + 2, 8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    } else {
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = SINK; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, -0.1, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = SINK;
      ctx.beginPath(); ctx.arc(ex + 3, ey + 1, stopped ? 3.5 : 4.5, 0, TAU); ctx.fill();
    }
  }

  // Dark rounded triangle nose
  ctx.fillStyle = SINK;
  ctx.beginPath(); ctx.ellipse(10, 3, 7, 4.5, 0, 0, TAU); ctx.fill();

  // Classic white D-shaped open smile
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = SINK; ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-6, 12); ctx.quadraticCurveTo(8, 14, 24, 10);
  ctx.bezierCurveTo(22, 26, -2, 27, -6, 12);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // 2 whiskers per side
  ctx.strokeStyle = SINK; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-34, 6); ctx.lineTo(-52, 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-34, 15); ctx.lineTo(-52, 16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(36, 4); ctx.lineTo(54, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(36, 13); ctx.lineTo(54, 14); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// Keep drawMascot as alias to drawTeacher so existing lessons always get the user's teacher avatar!
export function drawMascot(ctx, t, pose = {}) {
  return drawTeacher(ctx, t, pose);
}

// ---------- Scratch 3.0 Exact Block Renderer ----------
export function drawScratchBlock(ctx, x, y, w, h, {
  color = '#4C97FF',
  border = '#3373CC',
  label = 'di chuyển',
  pills = [], // e.g. [{ after: 'di chuyển ', val: '10', suffix: ' bước' }]
  hat = false,
  notchBottom = true,
  notchTop = !hat,
  alpha = 1,
  scale = 1,
  glow = false,
} = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  if (glow) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 22;
  }

  ctx.beginPath();
  if (hat) {
    ctx.moveTo(0, 14);
    ctx.bezierCurveTo(25, -14, 95, -14, 120, 14);
    ctx.lineTo(w - 8, 14);
  } else {
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(0, 0, 8, 0);
    if (notchTop) {
      ctx.lineTo(24, 0); ctx.lineTo(30, 6); ctx.lineTo(54, 6); ctx.lineTo(60, 0);
    }
    ctx.lineTo(w - 8, 0);
  }
  const topY = hat ? 14 : 0;
  ctx.quadraticCurveTo(w, topY, w, topY + 8);
  ctx.lineTo(w, h - 8);
  ctx.quadraticCurveTo(w, h, w - 8, h);
  if (notchBottom) {
    ctx.lineTo(60, h); ctx.lineTo(54, h + 6); ctx.lineTo(30, h + 6); ctx.lineTo(24, h);
  }
  ctx.lineTo(8, h);
  ctx.quadraticCurveTo(0, h, 0, h - 8);
  ctx.closePath();

  ctx.fillStyle = color;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = border;
  ctx.stroke();

  // Text & rounded white value pills
  ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  let cx = 18;
  const cy = (topY + h) / 2 + 1;

  if (pills && pills.length > 0) {
    for (const p of pills) {
      if (p.prefix) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(p.prefix, cx, cy);
        cx += ctx.measureText(p.prefix).width + 6;
      }
      if (p.val !== undefined) {
        const vw = Math.max(40, ctx.measureText(String(p.val)).width + 22);
        const vh = 30;
        rrectPath(ctx, cx, cy - vh / 2, vw, vh, vh / 2);
        ctx.fillStyle = p.dropdown ? border : '#FFFFFF';
        ctx.fill();
        ctx.fillStyle = p.dropdown ? '#FFFFFF' : '#231F20';
        ctx.textAlign = 'center';
        ctx.fillText(String(p.val), cx + vw / 2, cy);
        ctx.textAlign = 'left';
        cx += vw + 8;
      }
      if (p.suffix) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(p.suffix, cx, cy);
        cx += ctx.measureText(p.suffix).width + 6;
      }
    }
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, cx, cy);
  }
  ctx.restore();
}

// ---------- Scratch Green Flag & Red Stop ----------
export function drawGreenFlag(ctx, x, y, r = 20, active = false, pulse = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (active) {
    ctx.fillStyle = 'rgba(76, 191, 86, 0.22)';
    ctx.beginPath(); ctx.arc(0, 0, r * (1.45 + pulse * 0.25), 0, TAU); ctx.fill();
  }
  // Flag pole + waving green pennant
  ctx.strokeStyle = '#389942';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.38, -r * 0.55); ctx.lineTo(-r * 0.38, r * 0.6); ctx.stroke();
  ctx.fillStyle = '#4CBF56';
  ctx.beginPath();
  ctx.moveTo(-r * 0.35, -r * 0.52);
  ctx.quadraticCurveTo(0, -r * 0.72, r * 0.52, -r * 0.38);
  ctx.lineTo(r * 0.52, r * 0.1);
  ctx.quadraticCurveTo(0, -r * 0.16, -r * 0.35, r * 0.04);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawStopButton(ctx, x, y, r = 18, active = false) {
  ctx.save();
  ctx.translate(x, y);
  if (active) {
    ctx.fillStyle = 'rgba(236, 89, 89, 0.24)';
    ctx.beginPath(); ctx.arc(0, 0, r * 1.45, 0, TAU); ctx.fill();
  }
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * TAU / 8;
    const px = Math.cos(a) * r * 0.72, py = Math.sin(a) * r * 0.72;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = active ? '#EC5959' : '#F28B8B';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#C93A3A';
  ctx.stroke();
  ctx.restore();
}

// ---------- Animated Pointer Cursor ----------
export function drawCursor(ctx, x, y, { clickP = 0, scale = 1, alpha = 1 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  if (clickP > 0 && clickP < 1) {
    ctx.strokeStyle = 'rgba(255, 122, 61, ' + (1 - clickP) + ')';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 12 + clickP * 36, 0, TAU);
    ctx.stroke();
  }
  const s = scale * (1 - Math.sin(clamp(clickP) * Math.PI) * 0.18);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 32); ctx.lineTo(9, 24);
  ctx.lineTo(15, 36); ctx.lineTo(20, 33); ctx.lineTo(14, 21); ctx.lineTo(25, 20);
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

// ---------- Confetti Burst ----------
export function drawConfetti(ctx, cx, cy, p, seed = 11) {
  if (p <= 0 || p >= 1) return;
  const cols = ['#FF7A3D', '#FFB703', '#2EC4B6', '#4C97FF', '#EC4899', '#22C55E'];
  ctx.save();
  for (let i = 0; i < 24; i++) {
    const a = hash(i, seed, 1) * TAU;
    const dist = (60 + hash(i, seed, 2) * 240) * eo(p);
    const px = cx + Math.cos(a) * dist;
    const py = cy + Math.sin(a) * dist + p * p * 90;
    const sz = 10 + hash(i, seed, 3) * 8;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(p * 8 + i);
    ctx.globalAlpha = 1 - seg(p, 0.65, 1);
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(-sz / 2, -sz / 3, sz, sz * 0.65);
    ctx.restore();
  }
  ctx.restore();
}

// ---------- Word-Highlighted Bottom Caption Pill ----------
export function drawCaptions(ctx, L, timing, t, accent = '#FF7A3D') {
  const sc = activeSceneAt(timing, t);
  if (!sc || !sc.words || !sc.words.length) return;
  const curIdx = currentWordIndex(sc, t);

  const maxWords = L.isPortrait ? 6 : 8;
  const maxChars = L.isPortrait ? 28 : 48;
  const chunks = [];
  let cur = [];
  let charCount = 0;
  for (let i = 0; i < sc.words.length; i++) {
    const w = sc.words[i];
    const len = (w.w || '').length + 1;
    if (cur.length >= maxWords || (charCount + len > maxChars && cur.length > 0)) {
      chunks.push(cur);
      cur = [];
      charCount = 0;
    }
    cur.push({ ...w, idx: i });
    charCount += len;
    if (w.brk) { chunks.push(cur); cur = []; charCount = 0; } // never run across a sentence
  }
  if (cur.length) chunks.push(cur);

  let activeChunk = chunks[0];
  for (const ch of chunks) {
    if (curIdx >= ch[0].idx) activeChunk = ch;
  }
  if (!activeChunk) return;

  const { W, s, capY } = L;
  const fontSize = Math.round((L.isPortrait ? 44 : 30) * s);
  ctx.save();
  ctx.font = `700 ${fontSize}px "Be Vietnam Pro", sans-serif`;

  const spaceW = ctx.measureText(' ').width + 4 * s;
  const widths = activeChunk.map(w => ctx.measureText(w.w).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, activeChunk.length - 1);
  const padX = 28 * s, boxH = (L.isPortrait ? 78 : 58) * s;
  const boxW = Math.min(W - 48 * s, totalW + padX * 2);
  const bx = (W - boxW) / 2, by = capY - boxH / 2;

  drawCartoonBox(ctx, bx, by, boxW, boxH, 20 * s, {
    fill: 'rgba(255, 253, 248, 0.96)',
    stroke: INK,
    lineWidth: 3 * s,
    shadow: 'rgba(35,31,32,0.16)',
    shadowDx: 5 * s,
    shadowDy: 5 * s,
  });

  let cx = (W - totalW) / 2;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  for (let i = 0; i < activeChunk.length; i++) {
    const w = activeChunk[i];
    const isCur = w.idx === curIdx;
    const isPast = w.idx < curIdx;
    if (isCur) {
      rrectPath(ctx, cx - 5 * s, capY - fontSize * 0.72, widths[i] + 10 * s, fontSize * 1.44, 10 * s);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
    } else {
      ctx.fillStyle = isPast ? INK : '#64748B';
    }
    ctx.fillText(w.w, cx, capY + 1 * s);
    cx += widths[i] + spaceW;
  }
  ctx.restore();
}
