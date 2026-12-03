// Animated Cartoon Vector Props & Mini Software Stages (24fps deterministic)
// Covers all 71 lesson.json icon types + Scratch/Word/Excel/PowerPoint/Paint mini-UIs.
import {
  clamp, lerp, seg, ss, eo, eio, back, spring, hash, TAU,
  rrectPath, drawCartoonBox, drawScratchCat, drawScratchBlock,
  drawGreenFlag, drawStopButton, drawCursor, INK
} from './cartoon_kit.js';

function strokeFill(ctx, fill, lw = 3.5, stroke = INK) {
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

export function drawProp(ctx, icon, x, y, r, t, opts = {}) {
  const { active = true, accent = '#FF7A3D', variant = 0 } = opts;
  const s = r / 48; // canonical space ~ [-48, 48]
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const pulse = active ? Math.sin(t * 5 + variant) : 0;

  // 'op:+' 'op:*' 'op:^' ... — big operator glyph tile (math symbols must be shown, not a generic "12").
  if (String(icon).startsWith('op:')) {
    const sym = String(icon).slice(3);
    ctx.scale(1 + 0.05 * pulse, 1 + 0.05 * pulse);
    drawCartoonBox(ctx, -38, -38, 76, 76, 16, { fill: accent, stroke: INK, lineWidth: 4, shadow: INK, shadowDx: 4, shadowDy: 4 });
    // Centre the glyph on its real ink box: '*' and '^' sit high in the font, '-' is thin.
    ctx.fillStyle = '#FFFFFF'; ctx.font = `800 ${sym.length > 1 ? 44 : 80}px "Be Vietnam Pro", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const m = ctx.measureText(sym);
    ctx.fillText(sym, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    ctx.restore();
    return;
  }

  switch (icon) {
    case 'headphones': {
      ctx.rotate(active ? Math.sin(t * 4) * 0.06 : 0);
      ctx.beginPath(); ctx.arc(0, 4, 30, Math.PI * 1.05, Math.PI * 1.95);
      ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = accent; ctx.stroke();
      for (const sx of [-1, 1]) {
        drawCartoonBox(ctx, sx * 30 - 11, -4, 22, 34, 9, { fill: accent, stroke: INK, lineWidth: 3.5, shadow: null });
      }
      break;
    }
    case 'alarm': {
      const ring = active ? Math.sin(t * 28) * 0.14 : 0;
      ctx.rotate(ring);
      // Bells
      for (const sx of [-24, 24]) {
        ctx.save(); ctx.translate(sx, -24); ctx.rotate(sx < 0 ? -0.6 : 0.6);
        ctx.beginPath(); ctx.ellipse(0, 0, 12, 8, 0, Math.PI, TAU);
        strokeFill(ctx, '#F59E0B', 3.5);
        ctx.restore();
      }
      // Body
      ctx.beginPath(); ctx.arc(0, 2, 27, 0, TAU);
      strokeFill(ctx, '#FF7A3D', 4);
      ctx.beginPath(); ctx.arc(0, 2, 20, 0, TAU);
      strokeFill(ctx, '#FFFDF8', 3);
      // Clock hands
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(10, 6); ctx.stroke();
      // Sound arcs
      if (active) {
        ctx.strokeStyle = '#FFB703'; ctx.lineWidth = 3;
        for (const d of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(d * 30, -18, 10 + (t * 14 % 8), d < 0 ? Math.PI * 0.85 : -0.45, d < 0 ? Math.PI * 1.45 : 0.45);
          ctx.stroke();
        }
      }
      break;
    }

    case 'bulb': {
      const glow = active ? 0.55 + 0.45 * Math.sin(t * 6) : 0.3;
      if (active) {
        ctx.fillStyle = `rgba(255, 210, 60, ${0.32 * glow})`;
        ctx.beginPath(); ctx.arc(0, -8, 36, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI * 0.9 + i * (Math.PI * 0.8 / 5) + Math.sin(t * 3) * 0.05;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 28, -8 + Math.sin(a) * 28);
          ctx.lineTo(Math.cos(a) * 37, -8 + Math.sin(a) * 37);
          ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.arc(0, -10, 21, Math.PI * 0.78, Math.PI * 2.22);
      ctx.lineTo(11, 18); ctx.lineTo(-11, 18); ctx.closePath();
      strokeFill(ctx, '#FDE047', 3.5);
      drawCartoonBox(ctx, -10, 18, 20, 13, 4, { fill: '#94A3B8', stroke: INK, lineWidth: 3, shadow: null });
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(0, -12); ctx.lineTo(6, -4); ctx.stroke();
      break;
    }

    case 'info': {
      ctx.beginPath(); ctx.arc(0, 0, 30 + pulse * 1.5, 0, TAU);
      strokeFill(ctx, '#2563EB', 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, -13, 4.5, 0, TAU); ctx.fill();
      rrectPath(ctx, -4.5, -4, 9, 22, 4.5);
      ctx.fill();
      break;
    }

    case 'warning': {
      // Hazard sign (danger, virus, harm) — NOT a traffic light
      ctx.rotate(active ? Math.sin(t * 9) * 0.05 : 0);
      ctx.beginPath();
      ctx.moveTo(0, -36); ctx.lineTo(36, 30); ctx.lineTo(-36, 30); ctx.closePath();
      ctx.lineJoin = 'round';
      strokeFill(ctx, '#FACC15', 4.5);
      ctx.fillStyle = INK;
      rrectPath(ctx, -4.5, -16, 9, 28, 4.5); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 21, 5, 0, TAU); ctx.fill();
      break;
    }

    case 'traffic': {
      // Traffic light: red lit (the lessons say "đèn đỏ" → stop)
      drawCartoonBox(ctx, -17, -38, 34, 76, 12, { fill: '#1E293B', stroke: INK, lineWidth: 3.5, shadow: null });
      const lights = [[-20, '#EF4444'], [0, '#FACC15'], [20, '#22C55E']];
      lights.forEach(([ly, col], idx) => {
        const on = idx === 0;
        ctx.fillStyle = on ? col : '#475569';
        if (on) { ctx.shadowColor = col; ctx.shadowBlur = 10 + 6 * (pulse + 1); }
        ctx.beginPath(); ctx.arc(0, ly, 8.5, 0, TAU); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
      });
      break;
    }

    case 'eye': {
      const blink = active && (t % 3.2) > 3.05 ? 0.15 : 1;
      ctx.save(); ctx.scale(1, blink);
      ctx.beginPath();
      ctx.moveTo(-38, 0); ctx.quadraticCurveTo(0, -36, 38, 0); ctx.quadraticCurveTo(0, 36, -38, 0); ctx.closePath();
      strokeFill(ctx, '#FFFFFF', 4);
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); strokeFill(ctx, '#3B82F6', 3);
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(4, -5, 3, 0, TAU); ctx.fill();
      ctx.restore();
      break;
    }

    case 'rain': {
      ctx.fillStyle = '#94A3B8'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(-14, -8, 14, Math.PI * 0.5, Math.PI * 1.65);
      ctx.arc(2, -16, 17, Math.PI, Math.PI * 2.05);
      ctx.arc(17, -7, 13, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const dropY = ((t * 42 + i * 9) % 24);
        const dx = -18 + i * 12;
        ctx.beginPath(); ctx.moveTo(dx, 8 + dropY * 0.6); ctx.lineTo(dx - 4, 17 + dropY * 0.6); ctx.stroke();
      }
      break;
    }

    case 'umbrella': {
      ctx.rotate(Math.sin(t * 2.5) * 0.08);
      ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 22);
      ctx.arc(-7, 22, 7, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 2, 32, Math.PI, 0);
      ctx.quadraticCurveTo(16, -6, 0, 2);
      ctx.quadraticCurveTo(-16, -6, -32, 2);
      strokeFill(ctx, '#0D9488', 3.5);
      break;
    }

    case 'sun': {
      const rot = t * 0.6;
      ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = rot + (i * TAU) / 8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 24);
        ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34);
        ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU);
      strokeFill(ctx, '#FACC15', 3.5);
      break;
    }

    case 'check': {
      ctx.beginPath(); ctx.arc(0, 0, 30 + pulse * 1.5, 0, TAU);
      strokeFill(ctx, '#22C55E', 4);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 7.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-14, 1); ctx.lineTo(-4, 12); ctx.lineTo(15, -10); ctx.stroke();
      break;
    }

    case 'cross': {
      ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU);
      strokeFill(ctx, '#EF4444', 4);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-12, -12); ctx.lineTo(12, 12); ctx.moveTo(12, -12); ctx.lineTo(-12, 12); ctx.stroke();
      break;
    }

    case 'star': {
      ctx.rotate(Math.sin(t * 2.5) * 0.12);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 === 0 ? 32 : 14;
        const a = -Math.PI / 2 + (i * TAU) / 10;
        i === 0 ? ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      strokeFill(ctx, '#FACC15', 3.5);
      break;
    }

    case 'heart': {
      const hs = 1 + Math.abs(Math.sin(t * 4)) * 0.08;
      ctx.scale(hs, hs);
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.bezierCurveTo(-34, 6, -34, -22, -14, -24);
      ctx.bezierCurveTo(-4, -25, 0, -14, 0, -12);
      ctx.bezierCurveTo(0, -14, 4, -25, 14, -24);
      ctx.bezierCurveTo(34, -22, 34, 6, 0, 26);
      ctx.closePath();
      strokeFill(ctx, '#FB7185', 3.5);
      break;
    }

    case 'question': {
      ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU);
      strokeFill(ctx, '#8338EC', 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 38px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 2);
      break;
    }

    case 'arrow': {
      const dx = active ? Math.sin(t * 5) * 4 : 0;
      ctx.translate(dx, 0);
      ctx.beginPath();
      ctx.moveTo(-28, -9); ctx.lineTo(4, -9); ctx.lineTo(4, -21);
      ctx.lineTo(30, 0); ctx.lineTo(4, 21); ctx.lineTo(4, 9); ctx.lineTo(-28, 9);
      ctx.closePath();
      strokeFill(ctx, accent, 3.5);
      break;
    }

    case 'text':
    case 'file': {
      drawCartoonBox(ctx, -24, -32, 48, 64, 8, { fill: '#FFFFFF', stroke: INK, lineWidth: 3.5, shadow: '#CBD5E1', shadowDx: 4, shadowDy: 4 });
      ctx.fillStyle = accent;
      ctx.fillRect(-16, -22, 22, 8);
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      const nLines = active ? 2 + Math.floor((t * 1.8) % 3) : 4;
      for (let i = 0; i < 4; i++) {
        ctx.globalAlpha = i < nLines ? 1 : 0.25;
        ctx.beginPath(); ctx.moveTo(-16, -4 + i * 10); ctx.lineTo(i === 3 ? 4 : 16, -4 + i * 10); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'book': {
      drawCartoonBox(ctx, -32, -24, 32, 50, 6, { fill: '#EFF6FF', stroke: INK, lineWidth: 3.5, shadow: null });
      drawCartoonBox(ctx, 0, -24, 32, 50, 6, { fill: '#FFFFFF', stroke: INK, lineWidth: 3.5, shadow: null });
      ctx.fillStyle = '#2563EB';
      ctx.fillRect(-24, -14, 16, 6);
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(-24, -1 + i * 9); ctx.lineTo(-8, -1 + i * 9); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(8, -12 + i * 10); ctx.lineTo(24, -12 + i * 10); ctx.stroke();
      }
      break;
    }

    case 'folder': {
      ctx.beginPath();
      ctx.moveTo(-34, -22); ctx.lineTo(-10, -22); ctx.lineTo(-2, -14); ctx.lineTo(34, -14);
      ctx.lineTo(34, 26); ctx.lineTo(-34, 26); ctx.closePath();
      strokeFill(ctx, '#F59E0B', 3.5);
      drawCartoonBox(ctx, -28, -8, 56, 34, 7, { fill: '#FDE047', stroke: INK, lineWidth: 3.5, shadow: null });
      break;
    }

    case 'tree': {
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, -18); ctx.lineTo(0, 2);
      ctx.moveTo(-22, 2); ctx.lineTo(22, 2);
      ctx.moveTo(-22, 2); ctx.lineTo(-22, 16);
      ctx.moveTo(0, 2); ctx.lineTo(0, 16);
      ctx.moveTo(22, 2); ctx.lineTo(22, 16);
      ctx.stroke();
      drawCartoonBox(ctx, -16, -34, 32, 20, 5, { fill: '#F59E0B', stroke: INK, lineWidth: 3, shadow: null });
      for (const [nx, col] of [[-22, '#2EC4B6'], [0, '#4C97FF'], [22, '#FACC15']]) {
        drawCartoonBox(ctx, nx - 9, 14, 18, 18, 5, { fill: col, stroke: INK, lineWidth: 3, shadow: null });
      }
      break;
    }

    case 'image': {
      drawCartoonBox(ctx, -32, -26, 64, 52, 8, { fill: '#E0F2FE', stroke: INK, lineWidth: 3.5, shadow: null });
      ctx.fillStyle = '#FACC15';
      ctx.beginPath(); ctx.arc(14, -11, 7, 0, TAU); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-28, 22); ctx.lineTo(-10, -4); ctx.lineTo(6, 14); ctx.lineTo(18, 2); ctx.lineTo(28, 22);
      ctx.closePath();
      strokeFill(ctx, '#22C55E', 2.5);
      break;
    }

    case 'video': {
      drawCartoonBox(ctx, -34, -24, 68, 48, 10, { fill: '#1E293B', stroke: INK, lineWidth: 3.5, shadow: null });
      ctx.beginPath(); ctx.moveTo(-9, -12); ctx.lineTo(14, 0); ctx.lineTo(-9, 12); ctx.closePath();
      strokeFill(ctx, '#FF7A3D', 2.5);
      break;
    }

    case 'sound':
    case 'speaker': {
      drawCartoonBox(ctx, -26, -12, 16, 24, 5, { fill: '#334155', stroke: INK, lineWidth: 3.5, shadow: null });
      ctx.beginPath(); ctx.moveTo(-10, -12); ctx.lineTo(10, -24); ctx.lineTo(10, 24); ctx.lineTo(-10, 12); ctx.closePath();
      strokeFill(ctx, '#4C97FF', 3.5);
      ctx.strokeStyle = '#FFB703'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      for (let i = 0; i < 2; i++) {
        const rr = 16 + i * 10 + (active ? (t * 14 % 6) : 0);
        ctx.beginPath(); ctx.arc(12, 0, rr, -0.55, 0.55); ctx.stroke();
      }
      break;
    }

    case 'music': {
      ctx.rotate(Math.sin(t * 5) * 0.12);
      ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(-8, 16); ctx.lineTo(-8, -22); ctx.lineTo(18, -28); ctx.lineTo(18, 10); ctx.stroke();
      for (const [nx, ny] of [[-14, 18], [12, 12]]) {
        ctx.beginPath(); ctx.ellipse(nx, ny, 10, 7.5, -0.3, 0, TAU);
        strokeFill(ctx, '#EC4899', 3.5);
      }
      break;
    }

    case 'mic': {
      drawCartoonBox(ctx, -11, -32, 22, 34, 11, { fill: '#38BDF8', stroke: INK, lineWidth: 3.5, shadow: null });
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -6, 19, 0.1, Math.PI - 0.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 13); ctx.lineTo(0, 28); ctx.moveTo(-14, 28); ctx.lineTo(14, 28); ctx.stroke();
      break;
    }

    case 'computer':
    case 'monitor': {
      drawCartoonBox(ctx, -34, -30, 68, 46, 8, { fill: '#1E293B', stroke: INK, lineWidth: 3.5, shadow: null });
      drawCartoonBox(ctx, -28, -24, 56, 34, 4, { fill: '#38BDF8', stroke: null, lineWidth: 0, shadow: null });
      // Mini window lines
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-22, -18, 28, 6);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-22, -8, 44, 12);
      ctx.fillStyle = '#64748B'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.fillRect(-7, 16, 14, 10); ctx.strokeRect(-7, 16, 14, 10);
      drawCartoonBox(ctx, -20, 26, 40, 8, 4, { fill: '#94A3B8', stroke: INK, lineWidth: 3, shadow: null });
      break;
    }

    case 'laptop': {
      drawCartoonBox(ctx, -28, -28, 56, 38, 7, { fill: '#1E293B', stroke: INK, lineWidth: 3.5, shadow: null });
      drawCartoonBox(ctx, -22, -22, 44, 26, 4, { fill: '#E0F2FE', stroke: null, lineWidth: 0, shadow: null });
      ctx.fillStyle = '#2563EB'; ctx.fillRect(-16, -15, 22, 6);
      drawCartoonBox(ctx, -38, 12, 76, 12, 6, { fill: '#CBD5E1', stroke: INK, lineWidth: 3.5, shadow: null });
      break;
    }

    case 'tablet':
    case 'phone': {
      const w = icon === 'tablet' ? 48 : 34;
      drawCartoonBox(ctx, -w / 2, -34, w, 68, 9, { fill: '#1E293B', stroke: INK, lineWidth: 3.5, shadow: null });
      drawCartoonBox(ctx, -w / 2 + 5, -26, w - 10, 48, 5, { fill: '#F8FAFC', stroke: null, lineWidth: 0, shadow: null });
      ctx.fillStyle = accent;
      ctx.fillRect(-w / 2 + 9, -20, w - 18, 12);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-w / 2 + 9, -4, (w - 22) / 2, 14);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(2, -4, (w - 22) / 2, 14);
      break;
    }

    case 'keyboard': {
      drawCartoonBox(ctx, -38, -20, 76, 42, 8, { fill: '#E2E8F0', stroke: INK, lineWidth: 3.5, shadow: null });
      const activeKey = Math.floor(t * 6) % 8;
      for (let rIdx = 0; rIdx < 2; rIdx++) {
        for (let c = 0; c < 5; c++) {
          const idx = rIdx * 5 + c;
          ctx.fillStyle = idx === activeKey ? accent : '#FFFFFF';
          ctx.fillRect(-30 + c * 12, -12 + rIdx * 12, 9, 8);
        }
      }
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(-20, 12, 40, 6);
      break;
    }

    case 'mouse': {
      drawCartoonBox(ctx, -20, -28, 40, 56, 20, { fill: '#FFFFFF', stroke: INK, lineWidth: 3.5, shadow: null });
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-20, -4); ctx.lineTo(20, -4); ctx.moveTo(0, -28); ctx.lineTo(0, -4); ctx.stroke();
      const leftClick = Math.sin(t * 6) > 0.3;
      if (leftClick) {
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.arc(-9, -15, 7, 0, TAU); ctx.fill();
      }
      drawCartoonBox(ctx, -3.5, -20, 7, 13, 3.5, { fill: '#64748B', stroke: INK, lineWidth: 2, shadow: null });
      break;
    }

    case 'printer': {
      drawCartoonBox(ctx, -20, -32, 40, 18, 4, { fill: '#F8FAFC', stroke: INK, lineWidth: 3, shadow: null });
      drawCartoonBox(ctx, -34, -14, 68, 32, 8, { fill: '#94A3B8', stroke: INK, lineWidth: 3.5, shadow: null });
      const paperOut = 8 + (active ? (Math.sin(t * 3) + 1) * 4 : 4);
      drawCartoonBox(ctx, -18, 10, 36, paperOut + 12, 4, { fill: '#FFFFFF', stroke: INK, lineWidth: 3, shadow: null });
      break;
    }

    case 'usb': {
      drawCartoonBox(ctx, -14, -12, 28, 42, 8, { fill: '#2563EB', stroke: INK, lineWidth: 3.5, shadow: null });
      drawCartoonBox(ctx, -10, -30, 20, 18, 3, { fill: '#CBD5E1', stroke: INK, lineWidth: 3, shadow: null });
      ctx.fillStyle = Math.sin(t * 8) > 0 ? '#4ADE80' : '#1E293B';
      ctx.beginPath(); ctx.arc(0, 6, 4.5, 0, TAU); ctx.fill();
      break;
    }

    case 'plug': {
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-9, -30); ctx.lineTo(-9, -14); ctx.moveTo(9, -30); ctx.lineTo(9, -14); ctx.stroke();
      drawCartoonBox(ctx, -18, -14, 36, 26, 8, { fill: '#FF7A3D', stroke: INK, lineWidth: 3.5, shadow: null });
      ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 32); ctx.stroke();
      break;
    }

    case 'chip': {
      ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 4;
      for (const d of [-14, 0, 14]) {
        ctx.beginPath(); ctx.moveTo(d, -32); ctx.lineTo(d, 32); ctx.moveTo(-32, d); ctx.lineTo(32, d); ctx.stroke();
      }
      drawCartoonBox(ctx, -22, -22, 44, 44, 8, { fill: '#1E293B', stroke: INK, lineWidth: 3.5, shadow: null });
      drawCartoonBox(ctx, -12, -12, 24, 24, 4, { fill: '#38BDF8', stroke: null, lineWidth: 0, shadow: null });
      break;
    }

    case 'abacus': {
      drawCartoonBox(ctx, -34, -26, 68, 52, 8, { fill: '#D97706', stroke: INK, lineWidth: 3.5, shadow: null });
      drawCartoonBox(ctx, -28, -20, 56, 40, 4, { fill: '#FEF3C7', stroke: INK, lineWidth: 2.5, shadow: null });
      const cols = ['#EF4444', '#2563EB', '#22C55E'];
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const yy = -10 + rIdx * 10;
        ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-28, yy); ctx.lineTo(28, yy); ctx.stroke();
        const shift = Math.sin(t * 3 + rIdx) * 6;
        for (let b = 0; b < 3; b++) {
          ctx.fillStyle = cols[rIdx];
          ctx.beginPath(); ctx.arc(-14 + b * 12 + shift, yy, 4.5, 0, TAU); ctx.fill(); ctx.stroke();
        }
      }
      break;
    }

    case 'calculator': {
      drawCartoonBox(ctx, -24, -32, 48, 64, 9, { fill: '#334155', stroke: INK, lineWidth: 3.5, shadow: null });
      drawCartoonBox(ctx, -17, -25, 34, 16, 4, { fill: '#BBF7D0', stroke: INK, lineWidth: 2.5, shadow: null });
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        for (let c = 0; c < 3; c++) {
          ctx.fillStyle = (rIdx === 2 && c === 2) ? '#FF7A3D' : '#CBD5E1';
          ctx.fillRect(-16 + c * 12, -2 + rIdx * 10, 9, 7);
        }
      }
      break;
    }

    case 'slides': {
      drawCartoonBox(ctx, -34, -26, 68, 52, 8, { fill: '#FFFFFF', stroke: INK, lineWidth: 3.5, shadow: '#D97706', shadowDx: 4, shadowDy: 4 });
      ctx.fillStyle = '#D24726';
      ctx.fillRect(-34, -26, 68, 14);
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath(); ctx.arc(-14, 6, 11, 0, Math.PI * 1.45); ctx.lineTo(-14, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.fillRect(4, -2, 22, 5); ctx.fillRect(4, 8, 18, 5);
      break;
    }

    case 'sheet':
    case 'table': {
      const hdr = icon === 'sheet' ? '#217346' : '#2563EB';
      drawCartoonBox(ctx, -34, -28, 68, 56, 8, { fill: '#FFFFFF', stroke: INK, lineWidth: 3.5, shadow: null });
      ctx.fillStyle = hdr; ctx.fillRect(-34, -28, 68, 14);
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2;
      for (const xx of [-11, 11]) { ctx.beginPath(); ctx.moveTo(xx, -14); ctx.lineTo(xx, 28); ctx.stroke(); }
      for (const yy of [0, 14]) { ctx.beginPath(); ctx.moveTo(-34, yy); ctx.lineTo(34, yy); ctx.stroke(); }
      const selCol = Math.floor(t * 2) % 3;
      ctx.strokeStyle = hdr; ctx.lineWidth = 3.5;
      ctx.strokeRect(-33 + selCol * 22, -13, 21, 13);
      break;
    }

    case 'chart': {
      drawCartoonBox(ctx, -34, -28, 68, 56, 8, { fill: '#FFFFFF', stroke: INK, lineWidth: 3.5, shadow: null });
      const cols = ['#4C97FF', '#2EC4B6', '#FF7A3D', '#FFB703'];
      for (let i = 0; i < 4; i++) {
        const h = 14 + (i * 7 + (active ? Math.sin(t * 4 + i) * 5 : 0));
        ctx.fillStyle = cols[i];
        ctx.fillRect(-24 + i * 13, 20 - h, 9, h);
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-24 + i * 13, 20 - h, 9, h);
      }
      break;
    }

    case 'paint': {
      ctx.beginPath();
      ctx.ellipse(-2, 2, 30, 24, -0.2, 0, TAU);
      strokeFill(ctx, '#FDE68A', 3.5);
      const dots = [[-14, -8, '#EF4444'], [0, -14, '#F59E0B'], [14, -6, '#22C55E'], [12, 10, '#3B82F6']];
      for (const [dx, dy, c] of dots) {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(dx, dy, 5.5, 0, TAU); ctx.fill();
      }
      // Brush
      ctx.save(); ctx.rotate(0.6 + Math.sin(t * 4) * 0.1);
      ctx.fillStyle = '#8B5CF6'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.fillRect(-4, -36, 8, 34); ctx.strokeRect(-4, -36, 8, 34);
      ctx.restore();
      break;
    }

    case 'pencil': {
      ctx.rotate(-0.65 + Math.sin(t * 4) * 0.08);
      drawCartoonBox(ctx, -9, -26, 18, 42, 4, { fill: '#FFB703', stroke: INK, lineWidth: 3, shadow: null });
      drawCartoonBox(ctx, -9, -34, 18, 10, 3, { fill: '#FB7185', stroke: INK, lineWidth: 3, shadow: null });
      ctx.beginPath(); ctx.moveTo(-9, 16); ctx.lineTo(0, 32); ctx.lineTo(9, 16); ctx.closePath();
      strokeFill(ctx, '#FDE68A', 3);
      break;
    }

    case 'code': {
      drawCartoonBox(ctx, -34, -26, 68, 52, 10, { fill: '#1E293B', stroke: INK, lineWidth: 3.5, shadow: null });
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(-22, 0); ctx.lineTo(-12, 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, -10); ctx.lineTo(22, 0); ctx.lineTo(12, 10); ctx.stroke();
      ctx.strokeStyle = '#4ADE80';
      ctx.beginPath(); ctx.moveTo(4, -12); ctx.lineTo(-4, 12); ctx.stroke();
      break;
    }

    case 'variable': {
      drawCartoonBox(ctx, -36, -18, 72, 36, 18, { fill: '#FF8C1A', stroke: INK, lineWidth: 3.5, shadow: null });
      const val = Math.floor(t * 2) % 10;
      ctx.fillStyle = '#FFFFFF'; ctx.font = '800 18px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`x = ${val}`, 0, 1);
      break;
    }

    case 'loop': {
      ctx.rotate(t * 1.6);
      ctx.strokeStyle = '#FFAB19'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, 22, 0.25, Math.PI * 1.75); ctx.stroke();
      ctx.fillStyle = '#FFAB19'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(16, -24); ctx.lineTo(29, -12); ctx.lineTo(12, -8); ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    }

    case 'branch': {
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(0, -12);
      ctx.moveTo(-18, 0); ctx.lineTo(-18, 22); ctx.moveTo(18, 0); ctx.lineTo(18, 22);
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(22, 0); ctx.lineTo(0, 18); ctx.lineTo(-22, 0); ctx.closePath();
      strokeFill(ctx, '#FFBF00', 3.5);
      ctx.fillStyle = '#22C55E'; ctx.beginPath(); ctx.arc(-18, 24, 7, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.arc(18, 24, 7, 0, TAU); ctx.fill(); ctx.stroke();
      break;
    }

    case 'game': {
      drawCartoonBox(ctx, -34, -20, 68, 40, 18, { fill: '#8338EC', stroke: INK, lineWidth: 3.5, shadow: null });
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-20, -4, 14, 6); ctx.fillRect(-16, -8, 6, 14);
      ctx.fillStyle = '#22C55E'; ctx.beginPath(); ctx.arc(14, 4, 4.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(22, -4, 4.5, 0, TAU); ctx.fill();
      break;
    }

    case 'ai':
    case 'brain': {
      ctx.beginPath(); ctx.arc(-8, 0, 18, Math.PI * 0.5, Math.PI * 1.65);
      ctx.arc(8, 0, 18, Math.PI * 1.35, Math.PI * 0.5);
      ctx.closePath();
      strokeFill(ctx, icon === 'ai' ? '#38BDF8' : '#F472B6', 3.5);
      ctx.fillStyle = '#FFFFFF';
      for (const [bx, by] of [[-10, -4], [10, -4], [0, 8]]) {
        ctx.beginPath(); ctx.arc(bx, by, 3.5 + pulse * 0.6, 0, TAU); ctx.fill();
      }
      break;
    }

    case 'globe': {
      ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU);
      strokeFill(ctx, '#38BDF8', 3.5);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.ellipse(0, 0, 12, 28, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-27, 0); ctx.lineTo(27, 0); ctx.stroke();
      ctx.fillStyle = '#22C55E';
      ctx.beginPath(); ctx.arc(Math.cos(t * 2) * 18, Math.sin(t * 2) * 12, 6, 0, TAU); ctx.fill();
      break;
    }

    case 'wifi': {
      const step = Math.floor(t * 3.5) % 4;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i <= step ? '#0D9488' : '#CBD5E1';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, 16, 12 + i * 11, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
      }
      ctx.fillStyle = '#0D9488'; ctx.beginPath(); ctx.arc(0, 20, 5.5, 0, TAU); ctx.fill();
      break;
    }

    case 'cloud': {
      ctx.beginPath();
      ctx.arc(-14, 4, 15, Math.PI * 0.5, Math.PI * 1.65);
      ctx.arc(2, -8, 18, Math.PI, Math.PI * 2.05);
      ctx.arc(18, 4, 13, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.closePath();
      strokeFill(ctx, '#E0F2FE', 3.5);
      break;
    }

    case 'search': {
      const sx = Math.sin(t * 3) * 4;
      ctx.translate(sx, 0);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(28, 28); ctx.stroke();
      ctx.beginPath(); ctx.arc(-4, -4, 21, 0, TAU);
      strokeFill(ctx, '#BAE6FD', 4);
      break;
    }

    case 'mail': {
      drawCartoonBox(ctx, -34, -22, 68, 44, 8, { fill: '#FFFFFF', stroke: INK, lineWidth: 3.5, shadow: null });
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-32, -19); ctx.lineTo(0, 6); ctx.lineTo(32, -19); ctx.stroke();
      break;
    }

    case 'chat': {
      drawCartoonBox(ctx, -32, -24, 44, 30, 12, { fill: '#38BDF8', stroke: INK, lineWidth: 3, shadow: null });
      drawCartoonBox(ctx, -10, -4, 42, 28, 12, { fill: '#4ADE80', stroke: INK, lineWidth: 3, shadow: null });
      break;
    }

    case 'lock': {
      ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, -10, 14, Math.PI, 0); ctx.stroke();
      drawCartoonBox(ctx, -22, -8, 44, 36, 8, { fill: '#FFB703', stroke: INK, lineWidth: 3.5, shadow: null });
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 8, 5, 0, TAU); ctx.fill();
      break;
    }

    case 'shield': {
      ctx.beginPath();
      ctx.moveTo(0, -32); ctx.lineTo(28, -20); ctx.quadraticCurveTo(28, 16, 0, 34);
      ctx.quadraticCurveTo(-28, 16, -28, -20); ctx.closePath();
      strokeFill(ctx, '#22C55E', 3.5);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-2, 10); ctx.lineTo(12, -8); ctx.stroke();
      break;
    }

    case 'copyright': {
      ctx.beginPath(); ctx.arc(0, 0, 29, 0, TAU);
      strokeFill(ctx, '#F59E0B', 4);
      ctx.fillStyle = '#FFFFFF'; ctx.font = '900 34px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('©', 0, 2);
      break;
    }

    case 'gear': {
      ctx.rotate(t * 1.4);
      ctx.fillStyle = '#94A3B8'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const rr = i % 2 === 0 ? 30 : 21;
        const a = (i * TAU) / 16;
        i === 0 ? ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU);
      strokeFill(ctx, '#FFF9EE', 3.5);
      break;
    }

    case 'clock': {
      ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU);
      strokeFill(ctx, '#FFFFFF', 4);
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(t * 2) * 16, Math.sin(t * 2) * 16); ctx.stroke();
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(t * 6) * 20, Math.sin(t * 6) * 20); ctx.stroke();
      break;
    }

    case 'people':
    case 'users': {
      for (const [px, col] of [[-14, '#4C97FF'], [14, '#FF7A3D']]) {
        ctx.beginPath(); ctx.arc(px, -14, 11, 0, TAU); strokeFill(ctx, col, 3.5);
        ctx.beginPath(); ctx.arc(px, 22, 18, Math.PI, 0); strokeFill(ctx, col, 3.5);
      }
      break;
    }

    case 'school':
    case 'home': {
      ctx.beginPath(); ctx.moveTo(-34, -2); ctx.lineTo(0, -32); ctx.lineTo(34, -2); ctx.closePath();
      strokeFill(ctx, '#EF4444', 3.5);
      drawCartoonBox(ctx, -26, -2, 52, 32, 4, { fill: '#FEF3C7', stroke: INK, lineWidth: 3.5, shadow: null });
      drawCartoonBox(ctx, -8, 10, 16, 20, 4, { fill: '#D97706', stroke: INK, lineWidth: 3, shadow: null });
      break;
    }

    case 'hand':
    case 'touch': {
      ctx.beginPath(); ctx.arc(0, -14, 14 + pulse * 2, 0, TAU);
      ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.stroke();
      drawCartoonBox(ctx, -14, -4, 28, 30, 10, { fill: '#FDE68A', stroke: INK, lineWidth: 3.5, shadow: null });
      drawCartoonBox(ctx, -6, -26, 12, 24, 6, { fill: '#FDE68A', stroke: INK, lineWidth: 3.5, shadow: null });
      break;
    }

    case 'number':
    case 'data': {
      drawCartoonBox(ctx, -30, -24, 26, 48, 7, { fill: '#2563EB', stroke: INK, lineWidth: 3, shadow: null });
      drawCartoonBox(ctx, 4, -24, 26, 48, 7, { fill: '#0D9488', stroke: INK, lineWidth: 3, shadow: null });
      ctx.fillStyle = '#FFFFFF'; ctx.font = '900 26px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const b1 = icon === 'data' ? ((Math.floor(t * 3) % 2) + '') : '1';
      const b2 = icon === 'data' ? (((Math.floor(t * 3) + 1) % 2) + '') : '2';
      ctx.fillText(b1, -17, 1); ctx.fillText(b2, 17, 1);
      break;
    }

    case 'camera': {
      drawCartoonBox(ctx, -32, -20, 64, 44, 10, { fill: '#334155', stroke: INK, lineWidth: 3.5, shadow: null });
      ctx.beginPath(); ctx.arc(0, 2, 14, 0, TAU);
      strokeFill(ctx, '#38BDF8', 3.5);
      break;
    }

    default: {
      ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU);
      strokeFill(ctx, accent, 3.5);
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill();
      break;
    }
  }
  ctx.restore();
}

// ---------- Mini Interactive Topic Widget (Scratch / Word / Excel / Slide / Paint) ----------
export function drawTopicStage(ctx, mode, x, y, w, h, t, { accent = '#FF7A3D', title = '' } = {}) {
  ctx.save();
  if (mode === 'scratch') {
    drawCartoonBox(ctx, x, y, w, h, 18, { fill: '#FFFFFF', stroke: INK, lineWidth: 4, shadow: 'rgba(30,41,59,0.16)', shadowDx: 6, shadowDy: 6 });
    ctx.fillStyle = '#4D97FF';
    rrectPath(ctx, x, y, w, 40, 18); ctx.fill();
    ctx.fillRect(x, y + 20, w, 20);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '800 18px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('Scratch · Thử nghiệm', x + 16, y + 20);
    drawGreenFlag(ctx, x + w - 72, y + 20, 13, true, Math.sin(t * 6) * 0.5 + 0.5);
    drawStopButton(ctx, x + w - 30, y + 20, 12, false);

    // Scratch Cat performing live on stage!
    const walkX = x + w * 0.75 + Math.sin(t * 2.2) * (w * 0.10);
    const catY = y + h * 0.78;
    drawScratchCat(ctx, walkX, catY, Math.min(w, h) * 0.0030, t, { walking: true });

    // Mini blocks on left half of widget
    const bx = x + 16, by = y + 52;
    const sc = Math.min(1, (w * 0.52) / 310);
    ctx.save(); ctx.translate(bx, by); ctx.scale(sc, sc);
    drawScratchBlock(ctx, 0, 0, 295, 46, { color: '#FFBF00', border: '#CC9900', hat: true, label: 'khi bấm vào ⚑' });
    drawScratchBlock(ctx, 0, 48, 295, 42, { color: '#4C97FF', border: '#3373CC', pills: [{ prefix: 'di chuyển ', val: '10', suffix: ' bước' }] });
    drawScratchBlock(ctx, 0, 92, 295, 42, { color: '#9966FF', border: '#774DCB', label: 'nói Xin chào!' });
    ctx.restore();
  } else if (mode === 'excel') {
    drawCartoonBox(ctx, x, y, w, h, 16, { fill: '#FFFFFF', stroke: INK, lineWidth: 4, shadow: 'rgba(30,41,59,0.16)', shadowDx: 6, shadowDy: 6 });
    ctx.fillStyle = '#217346'; rrectPath(ctx, x, y, w, 38, 16); ctx.fill(); ctx.fillRect(x, y + 18, w, 20);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '800 17px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('Excel · fx =SUM(B2:B4)', x + 16, y + 19);
    const gx = x + 16, gy = y + 52, gw = w - 32, gh = h - 68;
    const cw = gw / 3, ch = gh / 3;
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) ctx.strokeRect(gx + c * cw, gy + r * ch, cw, ch);
    const act = Math.floor(t * 1.4) % 3;
    ctx.strokeStyle = '#217346'; ctx.lineWidth = 4;
    ctx.strokeRect(gx + cw, gy + act * ch, cw, ch);
    ctx.fillStyle = INK; ctx.font = '700 16px "Be Vietnam Pro", sans-serif'; ctx.textAlign = 'center';
    ['A', 'B', 'C'].forEach((l, i) => ctx.fillText(l, gx + cw * (i + 0.5), gy + ch * 0.5));
    ['8.5', '9.0', '=SUM'].forEach((v, i) => ctx.fillText(v, gx + cw * 1.5, gy + ch * (i + 0.5)));
  } else if (mode === 'word' || mode === 'slides') {
    const barCol = mode === 'word' ? '#2B579A' : '#D24726';
    const label = mode === 'word' ? 'Word · Soạn thảo' : 'PowerPoint · Trang chiếu';
    drawCartoonBox(ctx, x, y, w, h, 16, { fill: '#FFFFFF', stroke: INK, lineWidth: 4, shadow: 'rgba(30,41,59,0.16)', shadowDx: 6, shadowDy: 6 });
    ctx.fillStyle = barCol; rrectPath(ctx, x, y, w, 38, 16); ctx.fill(); ctx.fillRect(x, y + 18, w, 20);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '800 17px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 16, y + 19);
    const nBars = 3;
    for (let i = 0; i < nBars; i++) {
      const p = clamp((t * 1.3 - i * 0.4) % 3, 0, 1);
      ctx.fillStyle = i === 0 ? barCol : '#94A3B8';
      rrectPath(ctx, x + 22, y + 58 + i * 32, (w - 54) * (0.45 + 0.55 * eo(p)), 14, 7);
      ctx.fill();
    }
  }
  ctx.restore();
}
