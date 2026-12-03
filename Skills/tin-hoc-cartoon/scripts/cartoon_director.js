// Unified Responsive Lemo-Opuscar Cartoon Director for Tin học (Grades 3–8)
// Supports 1920x1080 (16:9) & 1080x1920 (9:16), all 8 scene kinds, word-synced Teacher/Robot/Scratch Cat.
import {
  clamp, lerp, seg, ss, eo, eio, back, spring, hash, TAU,
  findScene, wordTime, activeSceneAt, isSpeaking, getLayout, rrectPath,
  drawCartoonBox, drawBackdrop, drawHeader, drawTeacher, drawRobotHelper,
  drawRobotRover, drawScratchCat, drawScratchBlock, drawConfetti, drawCaptions, INK
} from './cartoon_kit.js';
import { drawProp, drawTopicStage } from './cartoon_props.js';

// `*chữ*` = emphasis markup (stripped); a lone `*` (e.g. "*  nhân", "=A1*B1") or escaped `\*` stays as the multiply sign.
function cleanText(s) {
  return String(s || '').replace(/\\\*/g, '\u0001')
    .replace(/\*(?=\S)([^*]*?\S)\*/g, '$1')
    .replace(/\u0001/g, '*').trim();
}

function wrapLines(ctx, text, maxW, maxLines = 3) {
  const words = cleanText(text).split(/\s+/).filter(Boolean);
  if (!words.length) return [''];
  const lines = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = cur + ' ' + words[i];
    if (ctx.measureText(test).width <= maxW) {
      cur = test;
    } else {
      lines.push(cur);
      cur = words[i];
    }
  }
  lines.push(cur);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].replace(/\S+$/, '').trim() + '…';
    return kept;
  }
  return lines;
}

function drawWrappedText(ctx, text, cx, cy, maxW, lineH, { color = INK, align = 'center', maxLines = 3, font } = {}) {
  ctx.save();
  if (font) ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const lines = wrapLines(ctx, text, maxW, maxLines);
  const startY = cy - ((lines.length - 1) * lineH) / 2;
  lines.forEach((ln, i) => ctx.fillText(ln, cx, startY + i * lineH));
  ctx.restore();
  return lines;
}

// ---- Mini spreadsheet helpers (scene kind 'sheet') ----
const colNum = c => [...c].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
const colStr = n => { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
const parseRef = a => { const m = /^\$?([A-Z]+)\$?(\d+)$/.exec(a); return { c: colNum(m[1]), r: +m[2] }; };
// `$` pins a column/row (absolute address): $F$4 never moves when copied.
const shiftFormula = (f, dc, dr) => f.replace(/(\$?)([A-Z]+)(\$?)(\d+)/g,
  (_, ac, c, ar, r) => ac + (ac ? c : colStr(colNum(c) + dc)) + ar + (ar ? r : +r + dr));
function evalCell(a, cells, depth = 0) {
  const raw = cells[a];
  if (raw == null) return '';
  const s = String(raw);
  if (!s.startsWith('=')) return s;
  if (depth > 8) return '#LỖI';
  // SUM/AVERAGE/MIN/MAX/COUNT over refs, ranges (B2:B6) and numbers; text and empty cells are skipped like Excel.
  const fx = s.slice(1).replace(/\b(SUM|AVERAGE|MIN|MAX|COUNT)\(([^()]*)\)/gi, (_, fn, args) => {
    const nums = [];
    args.split(/[,;]/).map(x => x.trim().replace(/\$/g, '')).filter(Boolean).forEach(arg => {
      const m = /^([A-Z]+\d+):([A-Z]+\d+)$/.exec(arg);
      if (m) {
        const p = parseRef(m[1]), q = parseRef(m[2]);
        for (let r = p.r; r <= q.r; r++) for (let c = p.c; c <= q.c; c++) {
          const v = evalCell(colStr(c) + r, cells, depth + 1);
          if (v !== '' && !isNaN(+v)) nums.push(+v);
        }
      } else {
        const v = /^[A-Z]+\d+$/.test(arg) ? evalCell(arg, cells, depth + 1) : arg;
        if (v !== '' && !isNaN(+v)) nums.push(+v);
      }
    });
    const f = fn.toUpperCase(), sum = nums.reduce((a, b) => a + b, 0);
    const v = f === 'SUM' ? sum : f === 'AVERAGE' ? (nums.length ? sum / nums.length : NaN)
      : f === 'MIN' ? Math.min(...nums) : f === 'MAX' ? Math.max(...nums) : nums.length;
    return Number.isFinite(v) ? `(${v})` : 'X';
  });
  const expr = fx.replace(/\$?[A-Z]+\$?\d+/g, ref => {
    const v = parseFloat(evalCell(ref.replace(/\$/g, ''), cells, depth + 1)); return isNaN(v) ? 0 : v;
  }).replace(/\^/g, '**');
  if (!/^[\d+\-*/(). ]+$/.test(expr)) return '#LỖI';
  try {
    const v = Function('return (' + expr + ')')();
    return Number.isFinite(v) ? String(Math.round(v * 100) / 100) : '#LỖI';
  } catch { return '#LỖI'; }
}
const REF_COLS = ['#2563EB', '#DC2626', '#7C3AED', '#059669'];
// Scratch 3 category colours [fill, border] for kind 'blocks'.
const SCRATCH_COLS = {
  events: ['#FFBF00', '#CC9900'], motion: ['#4C97FF', '#3373CC'], looks: ['#9966FF', '#774DCB'],
  sound: ['#CF63CF', '#BD42BD'], control: ['#FFAB19', '#CF8B17'], sensing: ['#5CB1D6', '#2E8EB8'],
  operators: ['#59C059', '#389438'], variables: ['#FF8C1A', '#DB6E00'], pen: ['#0FBD8C', '#0B8E69'],
};
// "di chuyển [10] bước" -> pills for drawScratchBlock ([x] = white value pill, {x} = dropdown pill).
function blockPills(text) {
  const parts = String(text).split(/(\[[^\]]*\]|\{[^}]*\})/).filter(x => x !== '');
  if (parts.length === 1) return [];
  const pills = []; let cur = {};
  parts.forEach(pt => {
    const m = /^[\[{](.*)[\]}]$/.exec(pt);
    if (m) { cur.val = m[1]; cur.dropdown = pt[0] === '{'; pills.push(cur); cur = {}; }
    else if (pills.length && !cur.prefix && pills[pills.length - 1].suffix === undefined && pt.trim()) pills[pills.length - 1].suffix = pt.trim();
    else cur.prefix = pt.trim();
  });
  if (cur.prefix) pills.push({ prefix: cur.prefix });
  return pills;
}

function detectTopicMode(lesson) {
  const g = lesson.grade || 0, l = lesson.lesson || 0;
  if (/bảng tính/i.test(lesson.title || '')) return 'excel'; // "biểu thức toán học" in a spreadsheet lesson is not Scratch
  const blob = (lesson.title + ' ' + lesson.scenes.map(s => s.text + ' ' + (s.title || '') + ' ' + (s.items || []).map(i => i.label || '').join(' ')).join(' ')).toLowerCase();
  if ((g === 4 && l >= 13) || (g === 5 && l >= 10) || (g === 8 && l === 12) ||
      ((blob.includes('scratch') || blob.includes('lập trình') || blob.includes('khối lệnh') ||
        blob.includes('chú mèo') || blob.includes('cờ xanh') || blob.includes('cấu trúc lặp') ||
        blob.includes('lệnh lặp') || blob.includes('rẽ nhánh') || blob.includes('sử dụng biến') ||
        blob.includes('make a variable') || blob.includes('biểu thức') || blob.includes('kịch bản')) &&
       !blob.includes('tìm kiếm tuần tự'))) {
    return 'scratch';
  }
  if (blob.includes('bảng tính') || blob.includes('excel') || blob.includes('hàm sum') || blob.includes('biểu đồ')) return 'excel';
  if (blob.includes('trình chiếu') || blob.includes('powerpoint') || blob.includes('trang chiếu')) return 'slides';
  if (blob.includes('soạn thảo') || blob.includes('văn bản') || blob.includes('chữ đậm') || blob.includes('gõ bàn phím')) return 'word';
  if (blob.includes('đồ họa') || blob.includes('vẽ')) return 'paint';
  if (blob.includes('thuật toán') || blob.includes('cây thư mục') || blob.includes('dữ liệu') || blob.includes('nhị phân')) return 'algo';
  return 'general';
}

function needsRobot(sc, mode) {
  if (sc.kind === 'compare' || sc.kind === 'timeline' || sc.kind === 'quiz' || sc.kind === 'recap') return true;
  if (mode === 'algo' || mode === 'excel' || mode === 'general') {
    const items = sc.items || [];
    const blob = (sc.text || '') + ' ' + items.map(i => i.icon || '').join(' ');
    if (/(robot|máy tính|dữ liệu|chip|ai|wifi|mạng|bộ nhớ|thuật toán|usb|cảm biến)/i.test(blob)) return true;
  }
  return false;
}

export async function startCartoonFilm(lesson) {
  const cv = document.getElementById('c');
  const ctx = cv.getContext('2d');
  const W = window.innerWidth || 1920;
  const H = window.innerHeight || 1080;
  cv.width = W;
  cv.height = H;
  const L = getLayout(W, H);
  const { s, isPortrait } = L;
  const P = isPortrait ? 1.4 : 1; // 9:16 is watched on phones: type must be ~1.4x larger

  await document.fonts.ready;
  await Promise.all([
    '900 48px "Barlow Condensed"',
    '700 28px "Be Vietnam Pro"',
    '500 24px "Be Vietnam Pro"',
  ].map(f => document.fonts.load(f)));

  const timing = await (await fetch('timing.json')).json();
  lesson.scenes.forEach((sc, i) => {
    const ws = (timing.scenes[i] || {}).words || [];
    const toks = (String(sc.text || '') + ' ' + String(sc.answer_text || '')).split(/\s+/).filter(Boolean);
    if (toks.length === ws.length) ws.forEach((w, j) => { w.brk = /[.,!?:;…]$/.test(toks[j]); });
  });
  const isLower = (lesson.grade || 3) <= 5;
  const mode = detectTopicMode(lesson);
  const isScratch = mode === 'scratch';

  const palette = isLower
    ? {
        top: '#FFF9EE', bot: '#F3E5CE', dot: 'rgba(228,180,120,0.22)',
        accent: '#FF7A3D', sec: '#2EC4B6', gold: '#FFB703', purple: '#8338EC',
        ink: '#231F20', shadow: '#D8C7AE', cardFill: '#FFFFFF'
      }
    : {
        top: '#F7F9FE', bot: '#E6EEF9', dot: 'rgba(100,135,200,0.16)',
        accent: '#2563EB', sec: '#0D9488', gold: '#F59E0B', purple: '#7C3AED',
        ink: '#1E293B', shadow: 'rgba(30,41,59,0.16)', cardFill: '#FFFFFF'
      };

  const cycleCols = [palette.accent, palette.sec, palette.gold, palette.purple];

  // Build scene timing cues + sound events cleanly
  const sceneMeta = lesson.scenes.map((sc, idx) => {
    const ts = timing.scenes[idx] || findScene(timing, sc.id) || { start: 0, duration: 5, speech: 4, words: [] };
    const itemTimes = (sc.items || []).map((it, i) =>
      wordTime(timing, sc.id, it.at || it.label || '', (i + 1) / ((sc.items || []).length + 1))
    );
    const leftT = sc.left ? wordTime(timing, sc.id, sc.left.at || '', 0.25) : ts.start + 0.5;
    const rightT = sc.right ? wordTime(timing, sc.id, sc.right.at || '', 0.6) : ts.start + ts.speech * 0.6;
    const defT = sc.def_at ? wordTime(timing, sc.id, sc.def_at, 0.28) : ts.start + 0.6;
    const noteT = sc.note_at ? wordTime(timing, sc.id, sc.note_at, 0.72) : ts.start + ts.speech * 0.7;
    const ansT = Math.max(sc.answer_at ? wordTime(timing, sc.id, sc.answer_at, 0.68) : ts.start + ts.speech * 0.68,
      ts.pause ? ts.pause[1] : 0); // never reveal during the countdown
    const qT = sc.q_at ? wordTime(timing, sc.id, sc.q_at, 0.72) : ts.start + ts.speech * 0.72;
    const ctaT = sc.cta_at ? wordTime(timing, sc.id, sc.cta_at, 0.78) : ts.start + ts.speech * 0.8;
    const stepTimes = (sc.steps || []).map((st, i) => ({
      t: wordTime(timing, sc.id, st.at || '', (i + 1) / ((sc.steps || []).length + 1)),
      pasteT: st.paste_at ? wordTime(timing, sc.id, st.paste_at, 0.8) : null,
    }));
    return { sc, ts, itemTimes, leftT, rightT, defT, noteT, ansT, qT, ctaT, stepTimes };
  });

  const EV = [];
  sceneMeta.forEach((m, idx) => {
    const { sc, ts, itemTimes, leftT, rightT, ansT } = m;
    EV.push({ t: Math.max(0.04, ts.start), type: idx === 0 ? 'pop' : 'whoosh' });
    if (sc.kind === 'sheet') {
      m.stepTimes.forEach((st, i) => {
        EV.push({ t: st.t, type: sc.steps[i].do === 'edit' ? 'ding' : 'click', gain: 0.45 });
        if (st.pasteT) EV.push({ t: st.pasteT, type: 'pop', gain: 0.45 });
      });
    } else if (sc.kind === 'quiz') {
      if (ts.pause) for (let k = 0; k < 3; k++) EV.push({ t: ts.pause[0] + k, type: 'click', gain: 0.55 });
      EV.push({ t: ansT + 0.05, type: 'ding', gain: 0.6 });
      EV.push({ t: ansT + 0.14, type: 'pop', gain: 0.35 });
    } else if (sc.kind === 'compare') {
      EV.push({ t: leftT, type: 'pop', pan: -0.3 });
      EV.push({ t: rightT, type: sc.differ ? 'buzz' : 'snap', pan: 0.3, gain: 0.4 });
    } else {
      itemTimes.forEach((itT, i) => {
        const pan = itemTimes.length > 1 ? lerp(-0.35, 0.35, i / (itemTimes.length - 1)) : 0;
        const type = sc.kind === 'recap' ? 'snap' : (i === itemTimes.length - 1 ? 'ding' : 'pop');
        EV.push({ t: itT, type, pan, gain: type === 'ding' ? 0.35 : 0.4 });
      });
    }
  });

  window.DUR = timing.total;
  window.EV = EV;

  // Content box coordinates
  const contentBox = isPortrait
    ? { x: 44, y: 262, w: W - 88, h: 840 }
    : { x: 300, y: 175, w: W - 600, h: 615 };

  function headerTitleStr(sc) {
    if (sc.kind === 'title') return '';
    if (sc.kind === 'term') return sc.term || '';
    if (sc.kind === 'quiz') return 'Thử tài cùng thầy';
    return cleanText(sc.title || '');
  }

  window.TEXTS = function (t) {
    const active = activeSceneAt(timing, t);
    const meta = sceneMeta.find(m => m.sc.id === active.id) || sceneMeta[0];
    const sc = meta.sc;
    const title = headerTitleStr(sc);
    const out = [];
    if (title) {
      out.push({
        id: sc.id + '_title',
        text: title,
        x0: isPortrait ? 60 : L.padX,
        y0: isPortrait ? 140 : L.headerY + 12 * s,
        x1: isPortrait ? W - 60 : W - L.padX,
        y1: isPortrait ? 215 : L.headerY + 100 * s,
      });
    }
    return out;
  };

  function drawCustomHeader(sc, enterP, col) {
    const kicker = sc.kicker || `Tin học ${lesson.grade} · Bài ${lesson.lesson}`;
    const rawTitle = headerTitleStr(sc);
    const t = enterP;
    const e = back(clamp(enterP), 1.4);
    ctx.save();
    ctx.translate(0, (1 - e) * -32);
    ctx.globalAlpha = clamp(t * 4.5);

    ctx.font = `800 ${Math.round(22 * s * P)}px "Be Vietnam Pro", sans-serif`;
    const kTxt = kicker.toUpperCase();
    const kw = ctx.measureText(kTxt).width + 38 * s;
    const kh = 40 * s * P;
    const kx = isPortrait ? (W - kw) / 2 : L.padX;
    const ky = isPortrait ? 52 : L.headerY - 46 * s;

    drawCartoonBox(ctx, kx, ky, kw, kh, kh / 2, {
      fill: col, stroke: INK, lineWidth: 3.5 * s, shadow: INK, shadowDx: 4 * s, shadowDy: 4 * s
    });
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(kTxt, kx + kw / 2, ky + kh / 2 + 1 * s);

    const tSize = Math.round((isPortrait ? 62 : 50) * s);
    ctx.font = `900 ${tSize}px "Barlow Condensed", sans-serif`;
    const maxW = isPortrait ? W - 120 : W - L.padX * 2;
    drawWrappedText(ctx, rawTitle, isPortrait ? W / 2 : L.padX, isPortrait ? 175 : L.headerY + 36 * s, maxW, tSize * 1.08, {
      color: palette.ink, align: isPortrait ? 'center' : 'left', maxLines: 2
    });
    ctx.restore();
  }

  function renderHookOrCards(meta, t, lt, isFlow) {
    const { sc, ts, itemTimes } = meta;
    const items = sc.items || [];
    const n = Math.max(1, items.length);
    const bx = contentBox.x, by = contentBox.y, bw = contentBox.w, bh = contentBox.h;
    const showStageStrip = isScratch && sc.kind === 'hook' && n <= 3;
    const cardsH = showStageStrip ? bh * 0.56 : (isPortrait && sc.note ? bh - 128 : bh);

    let rects = [];
    if (isPortrait) {
      if (n <= 3) {
        const gap = 20;
        const ch = (cardsH - gap * (n - 1)) / n;
        for (let i = 0; i < n; i++) rects.push({ x: bx, y: by + i * (ch + gap), w: bw, h: ch });
      } else {
        const rows = Math.ceil(n / 2);
        const gap = 16, cw = (bw - gap) / 2, ch = (cardsH - gap * (rows - 1)) / rows;
        for (let i = 0; i < n; i++) {
          const row = Math.floor(i / 2);
          const isLastOdd = (n % 2 === 1) && (i === n - 1);
          const xPos = isLastOdd ? bx + (bw - cw) / 2 : bx + (i % 2) * (cw + gap);
          rects.push({ x: xPos, y: by + row * (ch + gap), w: cw, h: ch });
        }
      }
    } else if (n >= 5) {
      const cols = Math.ceil(n / 2);
      const gap = 22, cw = (bw - gap * (cols - 1)) / cols, ch = (cardsH - gap) / 2;
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / cols);
        const itemsInRow = row === 0 ? cols : (n - cols);
        const rowStartX = bx + (bw - (cw * itemsInRow + gap * (itemsInRow - 1))) / 2;
        const col = i % cols;
        rects.push({ x: rowStartX + col * (cw + gap), y: by + row * (ch + gap), w: cw, h: ch });
      }
    } else {
      const gap = 24;
      const cw = (bw - gap * (n - 1)) / n;
      const ch = Math.min(cardsH, 360);
      const cy = by + (cardsH - ch) / 2;
      for (let i = 0; i < n; i++) rects.push({ x: bx + i * (cw + gap), y: cy, w: cw, h: ch });
    }

    // Flow connectors between cards
    if (isFlow && n > 1) {
      ctx.save();
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 5 * s;
      ctx.setLineDash([12 * s, 10 * s]);
      ctx.lineDashOffset = -t * 50;
      for (let i = 0; i < n - 1; i++) {
        const a = rects[i], b = rects[i + 1];
        ctx.globalAlpha = clamp((lt - (i + 1) * 0.14) / 0.42);
        ctx.beginPath();
        if (isPortrait) {
          ctx.moveTo(a.x + a.w / 2, a.y + a.h);
          ctx.lineTo(b.x + b.w / 2, b.y);
        } else {
          ctx.moveTo(a.x + a.w, a.y + a.h / 2);
          ctx.lineTo(b.x, b.y + b.h / 2);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    let activeCardIdx = 0;
    itemTimes.forEach((itT, i) => { if (t >= itT - 0.1) activeCardIdx = i; });

    items.forEach((it, i) => {
      const r = rects[i];
      const enterP = clamp((lt - i * 0.14) / 0.42);
      const pop = spring(clamp((t - itemTimes[i]) / 0.45));
      const isActive = i === activeCardIdx && t >= itemTimes[i] - 0.08;
      const col = it.color || cycleCols[i % cycleCols.length];
      const scBox = 0.86 + 0.14 * eo(enterP) + (isActive ? 0.03 * pop : 0);

      ctx.save();
      ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
      ctx.scale(scBox, scBox);
      ctx.globalAlpha = eo(enterP);

      drawCartoonBox(ctx, -r.w / 2, -r.h / 2, r.w, r.h, 22, {
        fill: isActive ? '#FFFDF5' : palette.cardFill,
        stroke: isActive ? col : palette.ink,
        lineWidth: isActive ? 5.5 : 4,
        shadow: palette.shadow,
        shadowDx: 7, shadowDy: 7
      });

      // Step pill
      if (isFlow) {
        drawCartoonBox(ctx, -r.w / 2 + 14, -r.h / 2 + 14, 42 * P, 34 * P, 17 * P, {
          fill: col, stroke: INK, lineWidth: 3, shadow: null
        });
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(20 * P)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(i + 1), -r.w / 2 + 14 + 21 * P, -r.h / 2 + 14 + 18 * P);
      }

      if (isPortrait && n <= 3) {
        // Horizontal inside portrait card: Bold Icon left + Text right!
        const pIconR = Math.min(88, r.h * 0.3);
        drawProp(ctx, it.icon || (isFlow ? 'op:' + (i + 1) : 'star'), -r.w / 2 + 118, 0, pIconR, t, { active: isActive, accent: col, variant: i });
        const txtX = -r.w / 2 + 222;
        const txtW = r.w - 250;
        const lblFs = n === 3 ? 46 : 50, dFs = 34;
        const lblFont = `800 ${lblFs}px "Be Vietnam Pro", sans-serif`, dFont = `600 ${dFs}px "Be Vietnam Pro", sans-serif`;
        ctx.font = lblFont; const nl = wrapLines(ctx, it.label, txtW, 2).length;
        ctx.font = dFont; const nd = it.desc ? wrapLines(ctx, it.desc, txtW, 2).length : 0;
        const lh = lblFs * 1.2, dh = dFs * 1.25, gapLD = nd ? 12 : 0;
        const top = -(nl * lh + gapLD + nd * dh) / 2;
        drawWrappedText(ctx, it.label, txtX + txtW / 2, top + nl * lh / 2, txtW, lh, { color: palette.ink, maxLines: 2, font: lblFont });
        if (nd) drawWrappedText(ctx, it.desc, txtX + txtW / 2, top + nl * lh + gapLD + nd * dh / 2, txtW, dh, { color: '#475569', maxLines: 2, font: dFont });
      } else {
        const iconR = Math.min(68 * P, Math.min(r.w, r.h) * 0.25);
        drawProp(ctx, it.icon || (isFlow ? 'op:' + (i + 1) : 'star'), 0, -r.h * 0.18, iconR, t, { active: isActive, accent: col, variant: i });
        const lblFs = Math.round((n >= 4 ? 25 : 29) * P);
        ctx.font = `800 ${lblFs}px "Be Vietnam Pro", sans-serif`;
        drawWrappedText(ctx, it.label, 0, it.desc ? r.h * 0.16 : r.h * 0.22, r.w - 36, lblFs * 1.22, {
          color: palette.ink, maxLines: 2
        });
        if (it.desc) {
          const dFs = Math.round((n >= 4 ? 20 : 22) * P);
          ctx.font = `600 ${dFs}px "Be Vietnam Pro", sans-serif`;
          drawWrappedText(ctx, it.desc, 0, r.h * 0.35, r.w - 36, dFs * 1.25, {
            color: '#475569', maxLines: 2
          });
        }
      }
      ctx.restore();
    });

    if (showStageStrip) {
      const sy = by + cardsH + 22;
      const sh = bh - cardsH - 22;
      drawTopicStage(ctx, 'scratch', bx + bw * 0.12, sy, bw * 0.76, sh, t, { accent: palette.accent });
    } else if (sc.note) {
      const np = clamp((t - Math.min(meta.noteT, ts.start + ts.duration - 2.2)) / 0.38);
      if (np > 0) {
        const ny = isPortrait ? by + cardsH + 18 : by + bh + 14;
        const nh = isPortrait ? 110 : 76;
        ctx.save(); ctx.globalAlpha = eo(np);
        drawCartoonBox(ctx, bx + 40, ny, bw - 80, nh, 18, {
          fill: '#FEF3C7', stroke: INK, lineWidth: 3.5, shadow: palette.shadow, shadowDx: 5, shadowDy: 5
        });
        ctx.font = `700 ${isPortrait ? 32 : 23}px "Be Vietnam Pro", sans-serif`;
        drawWrappedText(ctx, sc.note, bx + bw / 2, ny + nh / 2, bw - 120, isPortrait ? 40 : 28, { color: palette.ink, maxLines: 2 });
        ctx.restore();
      }
    }
    return activeCardIdx;
  }

  function renderTerm(meta, t, lt) {
    const { sc } = meta;
    const bx = contentBox.x, by = contentBox.y, bw = contentBox.w, bh = contentBox.h;
    const showMiniUI = (mode === 'scratch' || mode === 'excel' || mode === 'word' || mode === 'slides');
    const cardW = showMiniUI && !isPortrait ? bw * 0.56 : bw * 0.88;
    const cardX = showMiniUI && !isPortrait ? bx : bx + (bw - cardW) / 2;
    const cardH = showMiniUI && isPortrait ? bh * 0.56 : bh * 0.84;
    const cardY = by + (showMiniUI && isPortrait ? 10 : (bh - cardH) / 2);

    const e = back(clamp(lt / 0.45), 1.3);
    ctx.save();
    ctx.globalAlpha = clamp(lt * 3);
    ctx.translate(cardX + cardW / 2, cardY + cardH / 2);
    ctx.scale(0.85 + 0.15 * e, 0.85 + 0.15 * e);
    drawCartoonBox(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 28, {
      fill: '#FFFFFF', stroke: INK, lineWidth: 5, shadow: palette.shadow, shadowDx: 9, shadowDy: 9
    });
    drawProp(ctx, sc.icon || 'bulb', 0, -cardH * 0.24, Math.min(72 * P, cardH * 0.17), t, { active: true, accent: palette.accent });

    const defP = spring(clamp((t - meta.defT) / 0.45));
    ctx.font = `900 ${Math.round((isPortrait ? 64 : 48) * clamp(e, 0.9, 1.05))}px "Barlow Condensed", sans-serif`;
    drawWrappedText(ctx, sc.term || '', 0, cardH * (isPortrait ? 0.02 : 0.04), cardW - 64, 48 * P, { color: palette.accent, maxLines: 2 });

    ctx.globalAlpha = clamp(defP * 1.2 + 0.25);
    ctx.font = `700 ${isPortrait ? 40 : 26}px "Be Vietnam Pro", sans-serif`;
    drawWrappedText(ctx, sc.def || '', 0, cardH * (isPortrait ? 0.3 : 0.26), cardW - 76, isPortrait ? 52 : 36, { color: palette.ink, maxLines: 3 });
    ctx.restore();

    if (showMiniUI) {
      if (isPortrait) {
        drawTopicStage(ctx, mode, bx + 20, cardY + cardH + 24, bw - 40, bh - cardH - 34, t, { accent: palette.accent });
      } else {
        drawTopicStage(ctx, mode, cardX + cardW + 24, cardY, bw - cardW - 24, cardH, t, { accent: palette.accent });
      }
    }
  }

  function renderCompare(meta, t, lt) {
    const { sc } = meta;
    const bx = contentBox.x, by = contentBox.y, bw = contentBox.w, bh = contentBox.h;
    const left = sc.left || {}, right = sc.right || {};
    const cols = isPortrait
      ? [{ d: left, x: bx, y: by + 20, w: bw, h: bh * 0.42, ct: meta.leftT },
         { d: right, x: bx, y: by + bh * 0.54, w: bw, h: bh * 0.42, ct: meta.rightT }]
      : [{ d: left, x: bx, y: by + 40, w: bw * 0.43, h: bh - 80, ct: meta.leftT },
         { d: right, x: bx + bw * 0.57, y: by + 40, w: bw * 0.43, h: bh - 80, ct: meta.rightT }];

    cols.forEach((c, idx) => {
      const ep = clamp((lt - idx * 0.18) / 0.4);
      const act = t >= c.ct - 0.1;
      const fillCol = c.d.color || (idx === 0 ? palette.sec : (sc.differ ? '#EF4444' : palette.accent));
      ctx.save();
      ctx.globalAlpha = eo(ep);
      drawCartoonBox(ctx, c.x, c.y, c.w, c.h, 24, {
        fill: '#FFFFFF', stroke: act ? fillCol : INK, lineWidth: act ? 5.5 : 4,
        shadow: palette.shadow, shadowDx: 8, shadowDy: 8
      });
      drawCartoonBox(ctx, c.x + 18, c.y + 18, c.w - 36, 48 * P, 14, {
        fill: fillCol, stroke: INK, lineWidth: 3, shadow: null
      });
      ctx.font = `800 ${Math.round(24 * P)}px "Be Vietnam Pro", sans-serif`;
      drawWrappedText(ctx, c.d.label || '', c.x + c.w / 2, c.y + 18 + 24 * P, c.w - 56, 26 * P, { color: '#FFFFFF', maxLines: 1 });

      drawProp(ctx, c.d.icon || (idx === 0 ? 'check' : 'cross'), c.x + c.w / 2, c.y + c.h * 0.44, Math.min(60 * P, c.h * 0.18), t, { active: act, accent: fillCol, variant: idx });

      ctx.font = `700 ${isPortrait ? 36 : 24}px "Be Vietnam Pro", sans-serif`;
      drawWrappedText(ctx, c.d.desc || '', c.x + c.w / 2, c.y + c.h * 0.78, c.w - 48, isPortrait ? 46 : 34, { color: palette.ink, maxLines: 3 });
      ctx.restore();
    });

    // Center badge (Arrow or VS)
    const cx = bx + bw / 2, cy = by + bh / 2;
    drawCartoonBox(ctx, cx - 44, cy - 32, 88, 64, 22, { fill: palette.gold, stroke: INK, lineWidth: 4, shadow: INK, shadowDx: 4, shadowDy: 4 });
    if (sc.arrow) {
      ctx.save(); ctx.translate(cx, cy);
      if (isPortrait) ctx.rotate(Math.PI / 2);
      drawProp(ctx, 'arrow', 0, 0, 26, t, { active: true, accent: '#FFFFFF' });
      ctx.restore();
    } else {
      ctx.fillStyle = INK; ctx.font = '900 32px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('VS', cx, cy + 2);
    }
  }

  function renderTimeline(meta, t, lt) {
    const { sc, itemTimes } = meta;
    const items = sc.items || [];
    const n = Math.max(1, items.length);
    const bx = contentBox.x, by = contentBox.y, bw = contentBox.w, bh = contentBox.h;
    let actIdx = 0;
    itemTimes.forEach((itT, i) => { if (t >= itT - 0.1) actIdx = i; });

    // Connecting rail
    ctx.save();
    ctx.strokeStyle = palette.accent; ctx.lineWidth = 6;
    ctx.beginPath();
    if (isPortrait) {
      ctx.moveTo(bx + 71, by + 60); ctx.lineTo(bx + 71, by + bh - 60);
    } else {
      ctx.moveTo(bx + 70, by + bh * 0.45); ctx.lineTo(bx + bw - 70, by + bh * 0.45);
    }
    ctx.stroke(); ctx.restore();

    items.forEach((it, i) => {
      const col = cycleCols[i % cycleCols.length];
      const act = i === actIdx;
      const ep = eo(clamp((lt - i * 0.15) / 0.4));
      ctx.save(); ctx.globalAlpha = ep;
      if (isPortrait) {
        const gap = 22, ch = (bh - gap * (n - 1)) / n, ry = by + i * (ch + gap);
        drawCartoonBox(ctx, bx + 145, ry, bw - 155, ch, 20, {
          fill: act ? '#FFFDF5' : '#FFFFFF', stroke: act ? col : INK, lineWidth: act ? 5 : 4, shadow: palette.shadow, shadowDx: 6, shadowDy: 6
        });
        drawCartoonBox(ctx, bx + 6, ry + ch / 2 - 32, 130, 64, 18, { fill: col, stroke: INK, lineWidth: 3.5, shadow: null });
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 30px "Barlow Condensed", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(it.year || `${i + 1}`, bx + 71, ry + ch / 2);
        drawProp(ctx, it.icon || 'star', bx + 218, ry + ch / 2, 52, t, { active: act, accent: col, variant: i });
        ctx.font = '700 36px "Be Vietnam Pro", sans-serif';
        drawWrappedText(ctx, it.label || '', bx + 290 + (bw - 310) / 2, ry + ch / 2, bw - 320, 44, { color: palette.ink, maxLines: 2 });
      } else {
        const gap = 22, cw = (bw - gap * (n - 1)) / n, rx = bx + i * (cw + gap), ch = 330, ry = by + bh * 0.45 - ch / 2;
        drawCartoonBox(ctx, rx, ry, cw, ch, 20, {
          fill: act ? '#FFFDF5' : '#FFFFFF', stroke: act ? col : INK, lineWidth: act ? 5 : 4, shadow: palette.shadow, shadowDx: 6, shadowDy: 6
        });
        drawCartoonBox(ctx, rx + cw / 2 - 58, ry - 24, 116, 46, 16, { fill: col, stroke: INK, lineWidth: 3.5, shadow: null });
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 24px "Barlow Condensed", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(it.year || `${i + 1}`, rx + cw / 2, ry - 1);
        drawProp(ctx, it.icon || 'star', rx + cw / 2, ry + 115, 48, t, { active: act, accent: col, variant: i });
        ctx.font = '700 23px "Be Vietnam Pro", sans-serif';
        drawWrappedText(ctx, it.label || '', rx + cw / 2, ry + 245, cw - 32, 30, { color: palette.ink, maxLines: 3 });
      }
      ctx.restore();
    });
  }

  function renderQuiz(meta, t, lt) {
    const { sc, ansT } = meta;
    const bx = contentBox.x, by = contentBox.y, bw = contentBox.w, bh = contentBox.h;
    const reveal = t >= ansT;
    const qH = isPortrait ? 230 : 145;

    drawCartoonBox(ctx, bx, by, bw, qH, 24, {
      fill: '#FFFFFF', stroke: INK, lineWidth: 5, shadow: palette.shadow, shadowDx: 8, shadowDy: 8
    });
    ctx.font = `800 ${isPortrait ? 42 : 30}px "Be Vietnam Pro", sans-serif`;
    drawWrappedText(ctx, sc.question || '', bx + bw / 2, by + qH / 2, bw - 68, isPortrait ? 54 : 40, { color: palette.ink, maxLines: 3 });

    const opts = sc.options || [];
    const oy0 = by + qH + 28, gap = 20;
    const oh = Math.min(isPortrait ? 160 : 130, (bh - qH - 28 - gap * (opts.length - 1)) / Math.max(1, opts.length));
    opts.forEach((opt, i) => {
      const y = oy0 + i * (oh + gap);
      const isRight = i === sc.answer;
      const showRight = reveal && isRight;
      const fill = showRight ? '#DCFCE7' : '#FFFFFF';
      const stroke = showRight ? '#16A34A' : INK;
      drawCartoonBox(ctx, bx, y, bw, oh, 20, { fill, stroke, lineWidth: showRight ? 6 : 4, shadow: palette.shadow, shadowDx: 6, shadowDy: 6 });

      const lb = 50 * (isPortrait ? 1.3 : 1);
      drawCartoonBox(ctx, bx + 20, y + oh / 2 - lb / 2, lb, lb, 14, {
        fill: showRight ? '#22C55E' : cycleCols[i % cycleCols.length], stroke: INK, lineWidth: 3, shadow: null
      });
      ctx.fillStyle = '#FFFFFF'; ctx.font = `900 ${Math.round(28 * lb / 50)}px "Barlow Condensed", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String.fromCharCode(65 + i), bx + 20 + lb / 2, y + oh / 2 + 1);

      ctx.font = `700 ${isPortrait ? 38 : 25}px "Be Vietnam Pro", sans-serif`;
      drawWrappedText(ctx, opt, bx + 94 + (bw - 130) / 2, y + oh / 2, bw - 150, isPortrait ? 46 : 32, { color: palette.ink, maxLines: 2 });
    });

    if (reveal) {
      const cp = clamp((t - ansT) / 1.4);
      drawConfetti(ctx, bx + bw / 2, oy0 + sc.answer * (oh + gap) + oh / 2, cp, 7);
    }
    drawCountdown(meta.ts, t, bx + bw - (isPortrait ? 80 : 70), by + qH, isPortrait ? 76 : 60);
  }

  // Title card (first scene = cover frame): "TIN HỌC 7 · BÀI 7" + lesson name.
  function renderTitle(meta, t, lt) {
    const { sc } = meta;
    const e = back(clamp(lt / 0.5), 1.4);
    const cy = isPortrait ? 640 : 430;
    ctx.save();
    drawProp(ctx, sc.icon || 'book', W / 2, cy - (isPortrait ? 300 : 230), isPortrait ? 110 : 84, t, { active: true, accent: palette.accent });
    const pill = `TIN HỌC ${lesson.grade} · BÀI ${lesson.lesson}`;
    ctx.font = `900 ${isPortrait ? 54 : 44}px "Barlow Condensed", sans-serif`;
    const pw = ctx.measureText(pill).width + 64, ph = isPortrait ? 84 : 70;
    ctx.translate(W / 2, cy - (isPortrait ? 130 : 110));
    ctx.scale(0.8 + 0.2 * e, 0.8 + 0.2 * e);
    drawCartoonBox(ctx, -pw / 2, -ph / 2, pw, ph, ph / 2, { fill: palette.accent, stroke: INK, lineWidth: 5, shadow: INK, shadowDx: 6, shadowDy: 6 });
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(pill, 0, 3);
    ctx.restore();
    const fs = isPortrait ? 108 : 96;
    ctx.save();
    ctx.globalAlpha = clamp(lt * 3);
    ctx.font = `900 ${fs}px "Barlow Condensed", sans-serif`;
    drawWrappedText(ctx, lesson.title || '', W / 2, cy + (isPortrait ? 90 : 40), isPortrait ? W - 120 : W - 500, fs * 1.05, { color: palette.ink, maxLines: 3 });
    ctx.restore();
  }

  // 3-2-1 countdown ring shown during the silent pause before a quiz answer.
  function drawCountdown(ts, t, cx, cy, r) {
    if (!ts.pause || t < ts.pause[0] || t >= ts.pause[1]) return;
    const el = t - ts.pause[0], k = Math.floor(el), frac = el - k;
    const pop = spring(clamp(frac / 0.35));
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU);
    ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r - 12, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - el / (ts.pause[1] - ts.pause[0])));
    ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.strokeStyle = palette.gold; ctx.stroke();
    ctx.fillStyle = palette.accent; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(r * (0.9 + 0.25 * (1 - pop)))}px "Barlow Condensed", sans-serif`;
    ctx.fillText(String(3 - k), cx, cy + r * 0.06);
    ctx.restore();
  }

  // Live mini spreadsheet: formula typed in the formula bar, refs colour-coded, values recalc + flash,
  // copy/paste with relative-address shift. Steps: type | edit | copy | select | mark.
  function renderSheet(meta, t, lt) {
    const { sc, stepTimes } = meta;
    const cb = contentBox, ch = sc.chart; // optional bar chart beside (16:9) / below (9:16) the grid
    const bx = cb.x, by = cb.y, bw = ch && !isPortrait ? cb.w * 0.52 : cb.w, bh = ch && isPortrait ? cb.h * 0.5 : cb.h;
    const [a0, a1] = (sc.range || 'A1:D4').split(':').map(parseRef);
    const cells = { ...(sc.cells || {}) };
    const flash = {}, marks = {};
    let active = null, typing = null, ants = null;
    (sc.steps || []).forEach((st, i) => {
      const t0 = stepTimes[i].t;
      if (t < t0) return;
      if (st.do === 'type') {
        const n = Math.min(st.formula.length, Math.floor((t - t0) / 0.07) + 1);
        cells[st.cell] = n < st.formula.length ? null : st.formula;
        typing = n < st.formula.length ? { cell: st.cell, text: st.formula.slice(0, n) } : null;
        if (!typing) flash[st.cell] = t0 + st.formula.length * 0.07;
        active = st.cell;
      } else if (st.do === 'edit') {
        cells[st.cell] = st.value; flash[st.cell] = t0; active = st.cell;
        Object.keys(cells).forEach(k => { if (String(cells[k]).startsWith('=') && new RegExp(`\\b${st.cell}\\b`).test(cells[k])) flash[k] = t0 + 0.15; });
      } else if (st.do === 'copy') {
        active = st.from; ants = st.from;
        const pT = stepTimes[i].pasteT;
        if (pT != null && t >= pT) {
          const src = parseRef(st.from);
          st.to.forEach(d => { const p = parseRef(d); cells[d] = shiftFormula(String(sc.cells[st.from] || cells[st.from]), p.c - src.c, p.r - src.r); flash[d] = pT; });
          active = st.to[st.to.length - 1];
        }
      } else if (st.do === 'select') { active = st.cell; }
      else if (st.do === 'mark') { marks[st.cell] = { ok: st.ok, t0 }; }
    });

    const ep = eo(clamp(lt / 0.4));
    ctx.save(); ctx.globalAlpha = ep;
    // Formula bar
    const fbH = isPortrait ? 92 : 66, fs = isPortrait ? 40 : 30;
    drawCartoonBox(ctx, bx, by, bw, fbH, 16, { fill: '#FFFFFF', stroke: INK, lineWidth: 4, shadow: palette.shadow, shadowDx: 6, shadowDy: 6 });
    const nbW = isPortrait ? 130 : 110;
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(bx + 4, by + 4, nbW, fbH - 8);
    ctx.font = `800 ${fs}px "Be Vietnam Pro", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = INK; ctx.fillText(active || '', bx + 4 + nbW / 2, by + fbH / 2);
    ctx.font = `italic 800 ${fs}px "Be Vietnam Pro", sans-serif`; ctx.fillStyle = '#64748B';
    ctx.fillText('fx', bx + nbW + 44, by + fbH / 2);
    const fText = typing ? typing.text : (active && cells[active] != null ? String(cells[active]) : '');
    const refOrder = [];
    let fx = bx + nbW + 90;
    ctx.textAlign = 'left'; ctx.font = `800 ${fs}px "Be Vietnam Pro", sans-serif`;
    fText.split(/(\$?[A-Z]+\$?\d+)/).forEach(part => {
      if (!part) return;
      const isRef = /^\$?[A-Z]+\$?\d+$/.test(part) && fText.startsWith('=');
      if (isRef && !refOrder.includes(part)) refOrder.push(part);
      ctx.fillStyle = isRef ? REF_COLS[refOrder.indexOf(part) % REF_COLS.length] : INK;
      ctx.fillText(part, fx, by + fbH / 2); fx += ctx.measureText(part).width;
    });
    if (typing && Math.floor(t * 3) % 2 === 0) { ctx.fillStyle = INK; ctx.fillRect(fx + 3, by + fbH * 0.25, 4, fbH * 0.5); }

    // Grid
    const nC = a1.c - a0.c + 1, nR = a1.r - a0.r + 1;
    const gy = by + fbH + 26, hdrH = isPortrait ? 54 : 42, rnW = isPortrait ? 64 : 56;
    const rowH = Math.min(isPortrait ? 190 : 110, (bh - fbH - 26 - hdrH) / nR);
    const colW = (bw - rnW) / nC, gh = hdrH + rowH * nR;
    drawCartoonBox(ctx, bx, gy, bw, gh, 14, { fill: '#FFFFFF', stroke: INK, lineWidth: 4, shadow: palette.shadow, shadowDx: 7, shadowDy: 7 });
    ctx.fillStyle = '#F1F5F9'; ctx.fillRect(bx + 3, gy + 3, bw - 6, hdrH - 3); ctx.fillRect(bx + 3, gy + 3, rnW - 3, gh - 6);
    const cellRect = a => { const p = parseRef(a); return { x: bx + rnW + (p.c - a0.c) * colW, y: gy + hdrH + (p.r - a0.r) * rowH, w: colW, h: rowH }; };
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2;
    for (let c = 0; c <= nC; c++) { ctx.beginPath(); ctx.moveTo(bx + rnW + c * colW, gy); ctx.lineTo(bx + rnW + c * colW, gy + gh); ctx.stroke(); }
    for (let r = 0; r <= nR; r++) { ctx.beginPath(); ctx.moveTo(bx, gy + hdrH + r * rowH); ctx.lineTo(bx + bw, gy + hdrH + r * rowH); ctx.stroke(); }
    ctx.fillStyle = '#475569'; ctx.textAlign = 'center'; ctx.font = `800 ${isPortrait ? 30 : 24}px "Be Vietnam Pro", sans-serif`;
    for (let c = 0; c < nC; c++) ctx.fillText(colStr(a0.c + c), bx + rnW + (c + 0.5) * colW, gy + hdrH / 2 + 2);
    for (let r = 0; r < nR; r++) ctx.fillText(String(a0.r + r), bx + rnW / 2, gy + hdrH + (r + 0.5) * rowH);

    for (let r = a0.r; r <= a1.r; r++) for (let c = a0.c; c <= a1.c; c++) {
      const a = colStr(c) + r, R = cellRect(a);
      const fl = flash[a] != null ? clamp(1 - (t - flash[a]) / 0.9) : 0;
      if (fl > 0) { ctx.fillStyle = `rgba(250,204,21,${0.55 * fl})`; ctx.fillRect(R.x + 2, R.y + 2, R.w - 4, R.h - 4); }
      let txt = typing && typing.cell === a ? typing.text : evalCell(a, cells);
      const isHead = r === a0.r && !/^[\d.=-]/.test(txt);
      const cfs = isHead ? (isPortrait ? 28 : 22) : (isPortrait ? 38 : 28);
      ctx.font = `${isHead ? 800 : 700} ${Math.round(cfs * (1 + 0.12 * fl))}px "Be Vietnam Pro", sans-serif`;
      drawWrappedText(ctx, txt.replace(/\*/g, '\\*'), R.x + R.w / 2, R.y + R.h / 2, R.w - 14, cfs * 1.15, { color: txt.startsWith('#') ? '#DC2626' : INK, maxLines: 2 });
    }
    // Reference highlights (colour matches formula-bar tokens)
    refOrder.forEach((ref, i) => {
      const p = parseRef(ref); if (p.c < a0.c || p.c > a1.c || p.r < a0.r || p.r > a1.r) return;
      const R = cellRect(ref); ctx.strokeStyle = REF_COLS[i % REF_COLS.length]; ctx.lineWidth = 5;
      ctx.strokeRect(R.x + 4, R.y + 4, R.w - 8, R.h - 8);
    });
    if (ants) {
      const R = cellRect(ants); ctx.save(); ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 40;
      ctx.strokeStyle = '#16A34A'; ctx.lineWidth = 5; ctx.strokeRect(R.x + 3, R.y + 3, R.w - 6, R.h - 6); ctx.restore();
    }
    if (active) { const R = cellRect(active); ctx.strokeStyle = '#16A34A'; ctx.lineWidth = 6; ctx.strokeRect(R.x, R.y, R.w, R.h); ctx.fillStyle = '#16A34A'; ctx.fillRect(R.x + R.w - 8, R.y + R.h - 8, 14, 14); }
    Object.entries(marks).forEach(([a, mk]) => {
      const R = cellRect(a), pp = spring(clamp((t - mk.t0) / 0.45));
      drawProp(ctx, mk.ok ? 'check' : 'cross', R.x + R.w - 6, R.y + 8, (isPortrait ? 34 : 26) * pp, t, { active: true });
    });
    if (ch) { // {labels:"A4:A6", values:"B4:B6", at}: bars grow from `at`, coloured per item
      const cx = isPortrait ? cb.x : bx + bw + 30, cy = isPortrait ? by + bh + 24 : by;
      const cw = isPortrait ? cb.w : cb.w - bw - 30, chh = isPortrait ? cb.h - bh - 24 : cb.h;
      drawCartoonBox(ctx, cx, cy, cw, chh, 18, { fill: '#FFFFFF', stroke: INK, lineWidth: 4, shadow: palette.shadow, shadowDx: 7, shadowDy: 7 });
      const span = r => { const [p, q] = r.split(':').map(parseRef); const out = [];
        for (let rr = p.r; rr <= q.r; rr++) for (let cc = p.c; cc <= q.c; cc++) out.push(colStr(cc) + rr); return out; };
      const labs = span(ch.labels), vals = span(ch.values).map(a => parseFloat(evalCell(a, cells)) || 0);
      const vmax = Math.max(...vals, 1), n = vals.length, t0 = wordTime(timing, sc.id, ch.at || '', 0.4);
      const padB = isPortrait ? 70 : 56, padT = 50, gap = cw / n, barW = gap * 0.5, fsz = isPortrait ? 30 : 22;
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx + 24, cy + chh - padB); ctx.lineTo(cx + cw - 24, cy + chh - padB); ctx.stroke();
      vals.forEach((v, i) => {
        const g = eo(clamp((t - t0 - i * 0.25) / 0.7)), hgt = (chh - padB - padT) * (v / vmax) * g;
        const x = cx + gap * (i + 0.5) - barW / 2, y = cy + chh - padB - hgt;
        if (hgt > 1) drawCartoonBox(ctx, x, y, barW, hgt, 8, { fill: cycleCols[i % cycleCols.length], stroke: INK, lineWidth: 3, shadow: null });
        ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `800 ${fsz}px "Be Vietnam Pro", sans-serif`;
        if (g > 0.6) ctx.fillText(String(v), x + barW / 2, y - fsz * 0.8);
        ctx.font = `700 ${fsz}px "Be Vietnam Pro", sans-serif`;
        ctx.fillText(cleanText(String(cells[labs[i]] || '')), x + barW / 2, cy + chh - padB / 2);
      });
    }
    ctx.restore();
  }

  // Scratch program: items = [{cat, text:"di chuyển [10] bước", at, hat?, indent?}]; the running block glows in sync
  // with narration; a mini stage shows the cat moving ("di chuyển") and talking ("nói"). `build:true` snaps blocks in.
  function renderBlocks(meta, t, lt) {
    const { sc, itemTimes } = meta;
    const items = sc.items || [], cb = contentBox;
    const scr = isPortrait ? { x: cb.x, y: cb.y, w: cb.w, h: cb.h * 0.6 } : { x: cb.x, y: cb.y, w: cb.w * 0.56, h: cb.h };
    const stg = isPortrait ? { x: cb.x, y: cb.y + cb.h * 0.64, w: cb.w, h: cb.h * 0.36 } : { x: cb.x + cb.w * 0.6, y: cb.y, w: cb.w * 0.4, h: cb.h };
    ctx.save(); ctx.globalAlpha = eo(clamp(lt / 0.4));
    drawCartoonBox(ctx, scr.x, scr.y, scr.w, scr.h, 18, { fill: '#F8FAFC', stroke: INK, lineWidth: 4, shadow: palette.shadow, shadowDx: 7, shadowDy: 7 });
    let active = -1;
    itemTimes.forEach((it, i) => { if (t >= it - 0.05) active = i; });
    const bh = 48, k = Math.min(isPortrait ? 1.9 : 1.4, (scr.h - 60) / (Math.max(1, items.length) * bh)); // shrink to fit long scripts
    let y = scr.y + 34;
    ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
    items.forEach((b, i) => {
      const [fill, border] = SCRATCH_COLS[b.cat] || SCRATCH_COLS.motion;
      const pills = blockPills(b.text), plain = String(b.text).replace(/[\[\]{}]/g, '');
      const w = Math.min((scr.w - 48) / k - (b.indent || 0) * 28, ctx.measureText(plain).width + pills.filter(p => p.val !== undefined).length * 34 + 44);
      const a = sc.build ? clamp((t - itemTimes[i] + 0.3) / 0.3) : 1;
      if (a > 0) drawScratchBlock(ctx, scr.x + 24 + (b.indent || 0) * 28 * k, y + (1 - a) * 20, w, bh, {
        color: fill, border, label: plain, pills, hat: !!b.hat, scale: k, glow: i === active, alpha: a });
      y += bh * k;
    });
    drawCartoonBox(ctx, stg.x, stg.y, stg.w, stg.h, 18, { fill: '#FFFFFF', stroke: INK, lineWidth: 4, shadow: palette.shadow, shadowDx: 7, shadowDy: 7 });
    let dx = 0, say = '', rep = 1;
    items.forEach((b, i) => {
      if (i > active) return;
      const lp = /^lặp lại \[(\d+)\]/.exec(b.text); if (lp) { rep = +lp[1]; return; }
      if (!b.indent) rep = 1; // blocks indented under "lặp lại [n]" run n times
      const mv = /^di chuyển \[(-?\d+)\]/.exec(b.text); if (mv) dx += +mv[1] * rep;
      const sy = /^nói \[([^\]]*)\]/.exec(b.text); if (sy) say = sy[1];
    });
    const catS = isPortrait ? 0.95 : 0.85;
    const cx = Math.min(stg.x + stg.w - 70, stg.x + 90 + dx * 1.6), cyy = stg.y + stg.h - 26;
    drawScratchCat(ctx, cx, cyy, catS, t, { walking: dx !== 0 && active >= 0 && /^di chuyển/.test((items[active] || {}).text || ''), happy: !!say });
    if (say) {
      ctx.font = `700 ${isPortrait ? 32 : 24}px "Be Vietnam Pro", sans-serif`;
      const tw = ctx.measureText(say).width + 36, th = isPortrait ? 58 : 46;
      const bx2 = Math.min(stg.x + stg.w - tw - 12, cx + 40), by2 = stg.y + 16;
      drawCartoonBox(ctx, bx2, by2, tw, th, th / 2, { fill: '#FFFFFF', stroke: INK, lineWidth: 3, shadow: null });
      ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(say, bx2 + tw / 2, by2 + th / 2 + 1);
    }
    ctx.restore();
  }

  function renderRecap(meta, t, lt) {
    const { sc, itemTimes } = meta;
    const bx = contentBox.x, by = contentBox.y, bw = contentBox.w;
    const ctaH = sc.next ? (isPortrait ? 150 : 96) : 0;
    const bh = contentBox.h - ctaH;
    if (sc.next) {
      const cp = spring(clamp((t - meta.ctaT) / 0.5));
      if (cp > 0) {
        const cy = by + bh + ctaH / 2 + 6, chh = ctaH - 24;
        ctx.save(); ctx.globalAlpha = clamp(cp * 2);
        ctx.translate(bx + bw / 2, cy); ctx.scale(0.85 + 0.15 * cp, 0.85 + 0.15 * cp);
        drawCartoonBox(ctx, -bw / 2 + 20, -chh / 2, bw - 40, chh, 22, { fill: '#FFFFFF', stroke: INK, lineWidth: 4, shadow: palette.shadow, shadowDx: 6, shadowDy: 6 });
        const btnW = isPortrait ? 260 : 220, btnH = chh - 28;
        const pulse = 1 + 0.04 * Math.sin(t * 6);
        ctx.save(); ctx.translate(-bw / 2 + 34 + btnW / 2, 0); ctx.scale(pulse, pulse);
        drawCartoonBox(ctx, -btnW / 2, -btnH / 2, btnW, btnH, btnH / 2, { fill: '#DC2626', stroke: INK, lineWidth: 4, shadow: null });
        ctx.fillStyle = '#FFFFFF'; ctx.font = `900 ${isPortrait ? 40 : 32}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ĐĂNG KÝ', 0, 2);
        ctx.restore();
        ctx.font = `800 ${isPortrait ? 34 : 26}px "Be Vietnam Pro", sans-serif`;
        drawWrappedText(ctx, 'Bài tiếp: ' + sc.next, (btnW + 40) / 2, 0, bw - btnW - 110, isPortrait ? 42 : 32, { color: palette.ink, maxLines: 2 });
        ctx.restore();
      }
    }
    const items = sc.items || [];
    const gap = 22;
    const rh = Math.min(150 * P, (bh - gap * (items.length - 1)) / Math.max(1, items.length));
    const startY = by + (bh - (rh * items.length + gap * (items.length - 1))) / 2;

    items.forEach((it, i) => {
      const y = startY + i * (rh + gap);
      const checked = t >= itemTimes[i];
      const ep = eo(clamp((lt - i * 0.14) / 0.35));
      ctx.save(); ctx.globalAlpha = ep;
      drawCartoonBox(ctx, bx + 20, y, bw - 40, rh, 22, {
        fill: checked ? '#F0FDF4' : '#FFFFFF', stroke: checked ? '#16A34A' : INK,
        lineWidth: checked ? 5 : 4, shadow: palette.shadow, shadowDx: 7, shadowDy: 7
      });
      drawProp(ctx, checked ? 'check' : 'star', bx + 84, y + rh / 2, 34 * (isPortrait ? 1.3 : 1), t, { active: checked, accent: palette.gold });
      ctx.font = `800 ${isPortrait ? 40 : 26}px "Be Vietnam Pro", sans-serif`;
      drawWrappedText(ctx, it.label || '', bx + 140 + (bw - 200) / 2, y + rh / 2, bw - 210, isPortrait ? 50 : 34, { color: palette.ink, maxLines: 2 });
      ctx.restore();
    });
  }

  function renderCast(meta, t) {
    const { sc, ansT, ctaT } = meta;
    const speak = isSpeaking(timing, t);
    const showRobo = needsRobot(sc, mode);
    const cheer = (sc.kind === 'quiz' && t >= ansT) || (sc.kind === 'recap' && t >= ctaT);
    const wave = sc.kind === 'hook' || sc.kind === 'recap';

    const tScale = isPortrait ? 1.3 : 1.25;
    const tx = isPortrait ? (showRobo || isScratch ? W * 0.27 : W * 0.5) : 168;
    const ty = isPortrait ? 1530 : 885;
    drawTeacher(ctx, t, {
      x: tx, y: ty, scale: tScale,
      talking: speak,
      point: !cheer && !wave,
      wave,
      cheer,
      ruler: true,
      eyes: cheer ? 'happy' : 'open',
      look: isPortrait ? [0, -0.3] : [0.5, -0.2],
    });

    if (isScratch && sc.kind !== 'term') {
      const cx = isPortrait ? W * 0.72 : W - 165;
      const cy = isPortrait ? 1525 : 880;
      drawScratchCat(ctx, cx, cy, isPortrait ? 1.3 : 1.25, t, {
        walking: cheer || sc.kind === 'flow',
        happy: cheer,
      });
    } else if (showRobo) {
      const rx = isPortrait ? W * 0.74 : W - 168;
      const ry = isPortrait ? 1530 : 885;
      if (sc.kind === 'compare') {
        drawRobotRover(ctx, t, { x: rx, y: ry - 15, scale: isPortrait ? 1.3 : 1.25, flip: true, wheelRot: t * 2.2 });
      } else {
        drawRobotHelper(ctx, t, { x: rx, y: ry, scale: isPortrait ? 1.25 : 1.2, flip: true, wave: cheer || wave });
      }
    }
  }

  window.render = function (t) {
    const active = activeSceneAt(timing, t);
    const idx = Math.max(0, timing.scenes.findIndex(s2 => s2.id === active.id));
    const meta = sceneMeta[idx] || sceneMeta[0];
    const lt = t - meta.ts.start + (idx === 0 ? 1.2 : 0);
    const col = cycleCols[idx % cycleCols.length];

    drawBackdrop(ctx, W, H, t, { topColor: palette.top, botColor: palette.bot, dotColor: palette.dot, accent: col });
    if (meta.sc.kind !== 'title') drawCustomHeader(meta.sc, lt / 0.45, col);

    switch (meta.sc.kind) {
      case 'title':
        renderTitle(meta, t, lt);
        break;
      case 'sheet':
        renderSheet(meta, t, lt);
        break;
      case 'blocks':
        renderBlocks(meta, t, lt);
        break;
      case 'hook':
      case 'flow':
      case 'cards':
        renderHookOrCards(meta, t, lt, meta.sc.kind !== 'cards');
        break;
      case 'term':
        renderTerm(meta, t, lt);
        break;
      case 'compare':
        renderCompare(meta, t, lt);
        break;
      case 'timeline':
        renderTimeline(meta, t, lt);
        break;
      case 'quiz':
        renderQuiz(meta, t, lt);
        break;
      case 'recap':
        renderRecap(meta, t, lt);
        break;
      default:
        renderHookOrCards(meta, t, lt, false);
        break;
    }

    renderCast(meta, t);
    drawCaptions(ctx, L, timing, t, col);
  };

  window.READY = true;
}
