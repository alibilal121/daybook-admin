import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useRef } from 'react';
import { roomsOf, effectiveState } from './officeModel';

// Pixel office drawn on a canvas. Each room holds its agents' desks; each
// agent is a small pixel character whose pose follows its state. The lamp on
// each desk shows the feature's health (red / orange / green, grey = no data).

const ROOM_W = 300;
const GAP = 12;
const P = 3; // one "pixel" in canvas units
const FPS = 8;

const ROOM_TINTS = ['#eef6f3', '#f3f1ea', '#eef2f8', '#f5eef3', '#f2f5ea', '#eef4f6'];
const SKINS = ['#f1c7a1', '#d9a47a', '#b5794f', '#8d5a3b', '#f5d3b8'];
const HAIR = ['#2d2320', '#5a3b22', '#1c1c1c', '#a0662f', '#3d3d3d'];

function hash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function lampColor(h) {
  if (!h) return '#9ca3af';
  if (h.red > 0) return '#ef4444';
  if (h.orange > 0) return '#f97316';
  return '#22c55e';
}

const DESK_H = 86;

function roomHeight(n) {
  return 34 + Math.max(1, Math.ceil(n / 3)) * DESK_H;
}

function layout(rooms, cols) {
  // Rooms in the same grid row share the tallest room's height.
  const rowH = [];
  rooms.forEach((r, i) => {
    const row = Math.floor(i / cols);
    rowH[row] = Math.max(rowH[row] || 0, roomHeight(r.agents.length));
  });
  const rowY = [];
  rowH.reduce((y, h, i) => { rowY[i] = y; return y + h + GAP; }, GAP);
  const laid = rooms.map((room, i) => {
    const row = Math.floor(i / cols);
    const x = GAP + (i % cols) * (ROOM_W + GAP);
    const y = rowY[row];
    const desks = room.agents.map((a, j) => ({
      agent: a,
      x: x + 14 + (j % 3) * 94,
      y: y + 44 + Math.floor(j / 3) * DESK_H,
    }));
    return { ...room, x, y, h: rowH[row], desks };
  });
  const height = rowH.reduce((sum, h) => sum + h + GAP, GAP);
  return { laid, height };
}

function px(ctx, x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function bubble(ctx, x, y, text, bg, fg) {
  ctx.font = 'bold 12px monospace';
  const w = Math.max(18, ctx.measureText(text).width + 10);
  px(ctx, x - w / 2, y - 18, w, 16, bg);
  px(ctx, x - 2, y - 2, 4, 4, bg);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y - 6);
}

function drawCharacter(ctx, cx, cy, a, frame, dim) {
  const h = hash(a.agent);
  const skin = SKINS[h % SKINS.length];
  const hair = HAIR[(h >> 3) % HAIR.length];
  const shirt = a.color || '#2B6E63';
  const s = a.state;
  const blink = frame % 24 === 0;
  let dx = 0;
  let dy = 0;
  if (s === 'running') dx = Math.round(Math.sin(frame / 2) * 10);
  if (s === 'shipped') dy = frame % 4 < 2 ? -3 : 0;
  if (s === 'waiting') dy = frame % 8 < 4 ? 0 : -1;
  const x = cx - 4 * P + dx;
  const y = cy + dy;
  ctx.globalAlpha = dim ? 0.35 : 1;

  // legs (visible while walking)
  if (s === 'running') {
    const k = frame % 2;
    px(ctx, x + 2 * P, y + 10 * P + (k ? 0 : P), P * 1.5, 2 * P, '#374151');
    px(ctx, x + 4.5 * P, y + 10 * P + (k ? P : 0), P * 1.5, 2 * P, '#374151');
  }
  // body
  px(ctx, x + P, y + 5 * P, 6 * P, 5 * P, shirt);
  // arms
  const armUp = s === 'shipped';
  const tap = s === 'typing' ? (frame % 2) * P : 0;
  if (armUp) {
    px(ctx, x - P, y + 2 * P, P, 4 * P, shirt);
    px(ctx, x + 7 * P, y + 2 * P, P, 4 * P, shirt);
    px(ctx, x - P, y + P, P, P, skin);
    px(ctx, x + 7 * P, y + P, P, P, skin);
  } else {
    px(ctx, x, y + 6 * P, P, 3 * P, shirt);
    px(ctx, x + 7 * P, y + 6 * P, P, 3 * P, shirt);
    px(ctx, x, y + 9 * P - tap, P, P, skin);
    px(ctx, x + 7 * P, y + 9 * P - (s === 'typing' ? P - tap : 0), P, P, skin);
  }
  // head
  px(ctx, x + 2 * P, y + P, 4 * P, 4 * P, skin);
  px(ctx, x + 2 * P, y, 4 * P, P, hair);
  px(ctx, x + P, y + P, P, 2 * P, hair);
  px(ctx, x + 6 * P, y + P, P, 2 * P, hair);
  // eyes
  const sleepy = s === 'idle';
  const eyeH = sleepy || blink ? 1 : P;
  px(ctx, x + 3 * P, y + 2.5 * P, P, eyeH, '#111');
  px(ctx, x + 5 * P - 1, y + 2.5 * P, P, eyeH, '#111');
  if (s === 'blocked') px(ctx, x + 3.5 * P, y + 4 * P - 1, P, 1, '#7f1d1d');

  // props
  if (s === 'reading') {
    px(ctx, x + P, y + 5 * P, 6 * P, 4 * P, '#fafafa');
    px(ctx, x + 4 * P - 1, y + 5 * P, 2, 4 * P, '#9ca3af');
    px(ctx, x + 2 * P, y + 6 * P, 2 * P - 2, 1, '#9ca3af');
    px(ctx, x + 5 * P, y + 6 * P, 2 * P - 2, 1, '#9ca3af');
  }
  if (s === 'helper') {
    // a small helper next to the agent
    const hx = x + 10 * P;
    const hy = y + 4 * P + (frame % 4 < 2 ? 0 : -2);
    px(ctx, hx, hy, 4 * P, 3 * P, '#c4b5fd');
    px(ctx, hx + P - 1, hy + P, 2, 2, '#1e1b4b');
    px(ctx, hx + 3 * P - 1, hy + P, 2, 2, '#1e1b4b');
    px(ctx, hx + 0.5 * P, hy + 3 * P, 3 * P, 2 * P, '#8b5cf6');
    px(ctx, hx + 2 * P - 1, hy - P, 2, P, '#8b5cf6');
  }
  ctx.globalAlpha = 1;

  const top = y - 6;
  if (s === 'waiting') bubble(ctx, cx + dx, top, '?', '#fde047', '#713f12');
  if (s === 'blocked') bubble(ctx, cx, top, '!', frame % 4 < 2 ? '#ef4444' : '#b91c1c', '#fff');
  if (s === 'review') bubble(ctx, cx, top, 'PR', '#a5f3fc', '#164e63');
  if (s === 'idle' && !dim) {
    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = '#6b7280';
    ctx.textAlign = 'left';
    const zz = Math.floor(frame / 4) % 3;
    ctx.fillText('z'.repeat(zz + 1), x + 7 * P, y - zz * 3);
  }
  if (s === 'shipped') {
    const colors = ['#f43f5e', '#22c55e', '#3b82f6', '#eab308', '#a855f7'];
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + frame / 6;
      const r = 14 + ((frame * 3 + i * 7) % 18);
      px(ctx, cx + Math.cos(ang) * r, cy + 4 * P + Math.sin(ang) * r * 0.7, 3, 3, colors[i % colors.length]);
    }
  }
}

function drawDesk(ctx, d, frame, selected) {
  const a = d.agent;
  const s = effectiveState(a);
  const x = d.x;
  const y = d.y;
  const offline = s === 'offline';
  const screenOn = ['typing', 'reading', 'running', 'review', 'helper', 'blocked', 'waiting'].includes(s);

  if (selected) {
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 4, y - 18, 88, 96);
  }

  // chair
  px(ctx, x + 30, y + 12, 24, 22, offline ? '#9ca3af' : '#4b5563');
  // character sits behind the desk
  if (!offline) drawCharacter(ctx, x + 42, y + 2, a, frame + (hash(a.agent) % 7), false);

  // desk
  px(ctx, x + 4, y + 34, 76, 10, '#a47148');
  px(ctx, x + 4, y + 44, 76, 3, '#7c5230');
  px(ctx, x + 8, y + 47, 4, 10, '#7c5230');
  px(ctx, x + 72, y + 47, 4, 10, '#7c5230');

  // monitor (left)
  px(ctx, x + 8, y + 18, 22, 16, '#1f2937');
  px(ctx, x + 10, y + 20, 18, 12, screenOn ? (s === 'blocked' ? '#7f1d1d' : '#0f766e') : '#111827');
  if (screenOn) {
    for (let i = 0; i < 3; i++) {
      const w = 4 + ((frame + i * 3 + hash(a.agent)) % 10);
      px(ctx, x + 11, y + 22 + i * 3, Math.min(w, 16), 1, s === 'running' ? '#fde68a' : '#99f6e4');
    }
  }
  px(ctx, x + 17, y + 34, 4, 0, '#1f2937');

  // lamp (right) — health of the feature
  const lc = lampColor(a.health);
  px(ctx, x + 70, y + 20, 2, 14, '#374151');
  px(ctx, x + 64, y + 16, 12, 5, '#374151');
  ctx.globalAlpha = 0.35 + (a.health && a.health.red > 0 ? (frame % 6 < 3 ? 0.35 : 0) : 0.2);
  ctx.fillStyle = lc;
  ctx.beginPath();
  ctx.arc(x + 70, y + 24, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  px(ctx, x + 66, y + 20, 8, 3, lc);

  // coffee for idle agents
  if (s === 'idle') {
    px(ctx, x + 54, y + 28, 6, 6, '#f9fafb');
    px(ctx, x + 60, y + 30, 2, 3, '#f9fafb');
    if (frame % 6 < 3) px(ctx, x + 56, y + 23, 1, 3, '#d1d5db');
  }

  // name tag
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = offline ? '#78716c' : '#111827';
  const short = (a.title || a.agent).replace(/^F\d+\s+/, '');
  const label = `${a.emoji || ''} ${short.length > 13 ? `${short.slice(0, 12)}…` : short}`;
  ctx.fillText(label, x + 42, y + 72);

  // setup dot (top-left of the desk): grey = not started, amber = in progress, green = complete
  const done = a.setup ? Object.values(a.setup).filter(Boolean).length : 0;
  const total = a.setup ? Object.keys(a.setup).length : 0;
  if (total) {
    px(ctx, x + 4, y - 12, 8, 8, done === total ? '#16a34a' : done === 0 ? '#a8a29e' : '#d97706');
  }
  if (a.paused) {
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#b45309';
    ctx.fillText('PAUSED', x + 80, y - 4);
  }
}

function drawRoom(ctx, r, i) {
  px(ctx, r.x, r.y, ROOM_W, r.h, ROOM_TINTS[i % ROOM_TINTS.length]);
  // floor tiles
  for (let ty = r.y + 26; ty < r.y + r.h; ty += 16) {
    for (let tx = r.x + ((ty / 16) % 2 ? 0 : 16); tx < r.x + ROOM_W; tx += 32) {
      px(ctx, tx, ty, 16, 16, 'rgba(0,0,0,0.025)');
    }
  }
  // wall
  px(ctx, r.x, r.y, ROOM_W, 24, '#d6d3d1');
  px(ctx, r.x, r.y + 24, ROOM_W, 2, '#a8a29e');
  ctx.strokeStyle = '#78716c';
  ctx.lineWidth = 2;
  ctx.strokeRect(r.x + 1, r.y + 1, ROOM_W - 2, r.h - 2);
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#292524';
  ctx.fillText(r.name, r.x + 8, r.y + 16);
  const busy = r.agents.filter((a) => effectiveState(a) !== 'offline').length;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#57534e';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText(`${busy}/${r.agents.length} in`, r.x + ROOM_W - 8, r.y + 16);
}

export default function OfficeCanvas({ agents, room, selected, onSelect }) {
  useAdminText();

  const canvasRef = useRef(null);
  const data = useRef({ agents, room, selected });
  const desksRef = useRef([]);
  data.current = { agents, room, selected };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let frame = 0;
    let raf = 0;
    let lastTick = 0;
    let size = '';

    const draw = (ts) => {
      raf = requestAnimationFrame(draw);
      // Hidden tab (an ancestor has `hidden` / display:none): no layout, no drawing.
      // Keep requesting frames; reset `size` so the first visible frame re-lays out.
      if (canvas.offsetParent === null || canvas.clientWidth === 0) {
        size = '';
        return;
      }
      if (ts - lastTick < 1000 / FPS) return;
      lastTick = ts;
      frame += 1;

      const { agents: list, room: filter, selected: sel } = data.current;
      let rooms = roomsOf(list);
      if (filter) rooms = rooms.filter((r) => r.name === filter);
      const width = canvas.parentElement ? canvas.parentElement.clientWidth : 1000;
      const maxCols = Math.max(1, Math.floor((width + 1) / 200));
      const cols = Math.max(1, Math.min(rooms.length, maxCols, 4));
      const { laid, height: H } = layout(rooms, cols);
      const W = GAP + cols * (ROOM_W + GAP);
      const dpr = window.devicePixelRatio || 1;
      const key = `${W}x${H}@${dpr}`;
      if (key !== size) {
        size = key;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        canvas.style.aspectRatio = `${W} / ${H}`;
        canvas.dataset.w = W;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, W, H);
      const desks = [];
      laid.forEach((r, i) => {
        drawRoom(ctx, r, i);
        r.desks.forEach((d) => {
          drawDesk(ctx, d, frame, sel === d.agent.agent);
          desks.push(d);
        });
      });
      desksRef.current = desks;
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onClick = (ev) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scale = Number(canvas.dataset.w || rect.width) / rect.width;
    const x = (ev.clientX - rect.left) * scale;
    const y = (ev.clientY - rect.top) * scale;
    const hit = desksRef.current.find((d) => x >= d.x - 4 && x <= d.x + 84 && y >= d.y - 18 && y <= d.y + 78);
    onSelect(hit ? hit.agent.agent : null);
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={onClick}
      className="block w-full h-auto cursor-pointer rounded-lg"
      style={{ imageRendering: 'pixelated' }}
      role="img"
      aria-label={adminText("Agent office: each agent at a desk, animated by what it is doing")}
    />
  );
}
