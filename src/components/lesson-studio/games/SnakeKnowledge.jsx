import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useRef, useState, useCallback } from 'react';
import { makeGame } from '../gameKit.jsx';
import {
  makeAudioCtx, sfxCorrect, sfxWrong, sfxHit, sfxOver, sfxMilestone,
  vibrate, roundRect, rand, normalizeStatements,
} from './gameShared.js';

const HS_KEY = 'snake_best_v2';
const getBest = () => { try { return parseInt(localStorage.getItem(HS_KEY) || '0', 10); } catch { return 0; } };
const setBest = (v) => { try { localStorage.setItem(HS_KEY, String(v)); } catch {} };

const T = {
  title:        '\u062b\u0639\u0628\u0627\u0646 \u0627\u0644\u0645\u0639\u0631\u0641\u0629',
  start:        '\u0627\u0628\u062f\u0623 \u0627\u0644\u0644\u0639\u0628',
  again:        '\u0627\u0644\u0639\u0628 \u0645\u062c\u062f\u062f\u064b\u0627',
  paused:       '\u0645\u062a\u0648\u0642\u0641 \u0645\u0624\u0642\u062a\u064b\u0627',
  resume:       '\u0645\u062a\u0627\u0628\u0639\u0629 \u0627\u0644\u0644\u0639\u0628',
  ended:        '\u0627\u0646\u062a\u0647\u062a \u0627\u0644\u0644\u0639\u0628\u0629',
  best:         '\u0623\u0641\u0636\u0644 \u0646\u062a\u064a\u062c\u0629',
  newRec:       '\u2B50 \u0631\u0642\u0645 \u0642\u064a\u0627\u0633\u064a \u062c\u062f\u064a\u062f!',
  firstPlay:    '\u0627\u0644\u0639\u0628 \u0623\u0648\u0644 \u062c\u0648\u0644\u0629',
  easy:         '\u0633\u0647\u0644',
  medium:       '\u0645\u062a\u0648\u0633\u0637',
  hard:         '\u0635\u0639\u0628',
  instr:        '\u062d\u0631\u0643 \u0627\u0644\u062b\u0639\u0628\u0627\u0646 \u0628\u0627\u0644\u0623\u0633\u0647\u0645 \u0648\u0627\u0644\u062a\u0642\u0637 \u0627\u0644\u062c\u0645\u0644 \u0627\u0644\u0635\u062d\u064a\u062d\u0629',
};

function Inner({ props, onAnswer, locked, replay }) {
  useAdminText();

  const mode = props?.mode === 'adventure' ? 'adventure' : 'lesson';
  const isAdventure = mode === 'adventure';

  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const lastTRef = useRef(null);
  const audioRef = useRef(makeAudioCtx());
  const mutedRef = useRef(false);

  const sRef = useRef({
    W: 0, H: 0, DPR: 1, t: 0,
    statements: [],
    head: { x: 0, y: 0 },
    dir: { x: 1, y: 0 },
    nextDir: { x: 1, y: 0 },
    trail: [],
    targetLen: 6,
    SEG_SPACING: 9,
    BASE_SPEED: 2.35,
    hearts: 3, maxHearts: 3,
    score: 0, combo: 0, invuln: 0,
    correctCount: 0, wrongCount: 0,
    bubbles: [],
    enemies: [],
    particles: [],
    ambient: [],
    reducedMotion: false,
    correctToWin: 4,
    lastMilestone: 0,
    nextFastEnemyAt: 8,
    flash: null, shakeAmt: 0,
    finished: false, difficulty: 1,
    riderPhase: 0, riderFacing: 1,
  });

  const [phase, setPhase] = useState('start');
  const [hudScore, setHudScore] = useState(0);
  const [hudHearts, setHudHearts] = useState(3);
  const [hudCombo, setHudCombo] = useState(0);
  const [difficulty, setDifficulty] = useState(1);
  const [muted, setMuted] = useState(false);
  const [final, setFinal] = useState({ score: 0, isNew: false, rating: '' });

  useEffect(() => { sRef.current.difficulty = difficulty; }, [difficulty]);
  useEffect(() => { mutedRef.current = muted; }, [muted]);

  useEffect(() => {
    const s = sRef.current;
    s.statements = normalizeStatements(props?.statements);
    if (!s.statements.length) {
      s.statements = [
        { text: '\u0627\u0644\u062d\u0631\u0627\u0631\u0629 \u062a\u0646\u062a\u0642\u0644 \u0645\u0646 \u0627\u0644\u0623\u0633\u062e\u0646 \u0625\u0644\u0649 \u0627\u0644\u0623\u0628\u0631\u062f', ok: true },
        { text: '\u0627\u0644\u0645\u0627\u0621 \u0644\u0647 \u062d\u0631\u0627\u0631\u0629 \u0646\u0648\u0639\u064a\u0629 \u0623\u0642\u0644 \u0645\u0646 \u0627\u0644\u062d\u062f\u064a\u062f', ok: false },
      ];
    }
    s.correctToWin = Math.max(2, Math.min(8, Number(props?.correctToWin) || 4));
  }, [props?.statements, props?.correctToWin]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      sRef.current.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      const s = sRef.current;
      s.DPR = Math.min(window.devicePixelRatio || 1, 2);
      s.W = r.width; s.H = r.height;
      const cvs = canvasRef.current;
      if (!cvs) return;
      cvs.width = s.W * s.DPR;
      cvs.height = s.H * s.DPR;
      const ctx = cvs.getContext('2d');
      if (ctx) ctx.setTransform(s.DPR, 0, 0, s.DPR, 0, 0);
      s.head.x = s.W / 2; s.head.y = s.H / 2;
      s.ambient = Array.from({ length: 5 }, (_, i) => ({
        x: Math.random() * s.W, y: Math.random() * s.H,
        r: 60 + Math.random() * 70,
        dx: (Math.random() - 0.5) * 8, dy: (Math.random() - 0.5) * 8,
        c: ['#EEE9F8', '#E7F1EC', '#FBEFE9'][i % 3],
      }));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const map = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
    const setDir = (name) => {
      const s = sRef.current;
      const d = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }[name];
      if (!d) return;
      if (d.x === -s.dir.x && d.y === -s.dir.y) return;
      s.nextDir = d;
    };
    const down = (e) => {
      const k = map[e.key.toLowerCase()];
      if (k) { e.preventDefault(); setDir(k); }
      if (e.key === ' ' && phase === 'playing') setPhase('paused');
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    lastTRef.current = null;
    const step = (ts) => {
      if (lastTRef.current === null) lastTRef.current = ts;
      const dt = Math.min((ts - lastTRef.current) / 1000, 0.05);
      lastTRef.current = ts;
      update(dt); draw();
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, replay]);

  useEffect(() => {
    resetGame();
    if (isAdventure) {
      audioRef.current.ensure();
      setPhase('playing');
    } else {
      setPhase('start');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replay, mode]);

  useEffect(() => () => audioRef.current.close(), []);

  const resetGame = useCallback(() => {
    const s = sRef.current;
    s.maxHearts = s.difficulty < 1 ? 4 : s.difficulty > 1 ? 2 : 3;
    s.hearts = s.maxHearts;
    s.score = 0; s.combo = 0; s.invuln = 0; s.t = 0;
    s.nextFastEnemyAt = 8 / s.difficulty;
    s.correctCount = 0; s.wrongCount = 0; s.lastMilestone = 0;
    s.head = { x: s.W * 0.5, y: s.H * 0.5 };
    s.dir = { x: 1, y: 0 }; s.nextDir = { x: 1, y: 0 };
    s.trail = [{ x: s.head.x, y: s.head.y }];
    s.targetLen = 6;
    s.bubbles = []; s.enemies = []; s.particles = [];
    s.flash = null; s.shakeAmt = 0; s.finished = false;
    spawnBubble(); spawnBubble(); spawnEnemy(false);
    setHudScore(0); setHudHearts(s.hearts); setHudCombo(0);
  }, []);

  const measureBubble = (text) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return { w: 100, h: 44 };
    ctx.font = '600 15px Tajawal, system-ui, sans-serif';
    const w = ctx.measureText(text).width + 34;
    return { w, h: 44 };
  };

  const spawnBubble = useCallback(() => {
    const s = sRef.current;
    if (!s.statements.length) return;
    const src = s.statements[Math.floor(Math.random() * s.statements.length)];
    const size = measureBubble(src.text);
    const margin = 70;
    let pos, tries = 0;
    do {
      pos = {
        x: rand(margin, Math.max(margin + 1, s.W - margin - size.w)) + size.w / 2,
        y: rand(margin, Math.max(margin + 1, s.H - margin - size.h)),
      };
      tries++;
    } while (tries < 12 && Math.hypot(pos.x - s.head.x, pos.y - s.head.y) < 70);
    s.bubbles.push({ text: src.text, ok: src.ok, x: pos.x, y: pos.y, w: size.w, h: size.h, life: 0 });
  }, []);

  const spawnEnemy = useCallback((fast) => {
    const s = sRef.current;
    const edge = Math.floor(rand(0, 4));
    const p = edge === 0 ? { x: rand(0, s.W), y: -20 }
            : edge === 1 ? { x: s.W + 20, y: rand(0, s.H) }
            : edge === 2 ? { x: rand(0, s.W), y: s.H + 20 }
            : { x: -20, y: rand(0, s.H) };
    s.enemies.push({ x: p.x, y: p.y, r: fast ? 12 : 16, speed: (fast ? 1.15 : 0.55) * s.difficulty, fast: !!fast });
  }, []);

  const segPos = (dist) => {
    const s = sRef.current;
    let acc = 0;
    for (let i = 0; i < s.trail.length - 1; i++) {
      const a = s.trail[i], b = s.trail[i + 1];
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      if (acc + d >= dist) {
        const f = (dist - acc) / (d || 1);
        return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
      }
      acc += d;
    }
    return s.trail[s.trail.length - 1] || s.head;
  };

  const update = (dt) => {
    const s = sRef.current;
    s.t += dt;
    s.dir = s.nextDir;
    const speed = (s.BASE_SPEED + Math.min(1.1, s.score * 0.03)) * s.difficulty;
    s.head.x += s.dir.x * speed * dt * 60 / 16.7;
    s.head.y += s.dir.y * speed * dt * 60 / 16.7;
    if (s.head.x < -10) s.head.x = s.W + 10;
    if (s.head.x > s.W + 10) s.head.x = -10;
    if (s.head.y < -10) s.head.y = s.H + 10;
    if (s.head.y > s.H + 10) s.head.y = -10;

    s.riderPhase += dt * (1 + (speed / s.BASE_SPEED) * 0.7);
    if (s.dir.x !== 0) s.riderFacing = s.dir.x > 0 ? 1 : -1;

    s.trail.unshift({ x: s.head.x, y: s.head.y });
    const maxTrail = s.targetLen * s.SEG_SPACING + 20;
    if (s.trail.length > maxTrail) s.trail.length = maxTrail;
    if (s.invuln > 0) s.invuln -= dt;

    const audio = audioRef.current.ctx;
    for (let i = s.bubbles.length - 1; i >= 0; i--) {
      const b = s.bubbles[i];
      b.life += dt;
      const dx = s.head.x - b.x, dy = s.head.y - b.y;
      if (Math.abs(dx) < b.w / 2 + 14 && Math.abs(dy) < b.h / 2 + 14) {
        s.bubbles.splice(i, 1);
        if (b.ok) {
          s.targetLen++;
          s.combo++; s.correctCount++;
          s.score += 1 + Math.floor(s.combo / 5);
          setHudScore(s.score); setHudCombo(s.combo);
          s.flash = { ok: true, life: 1 };
          sfxCorrect(audio, mutedRef.current, s.combo);
          vibrate(25);
          if (s.score > 0 && s.score % 10 === 0 && s.score !== s.lastMilestone) {
            s.lastMilestone = s.score;
            sfxMilestone(audio, mutedRef.current);
          }
          if (s.correctCount >= s.correctToWin) { finishGame(true); return; }
        } else {
          s.targetLen = Math.max(4, s.targetLen - 1);
          s.combo = 0; s.wrongCount++;
          setHudCombo(0);
          loseHeart();
          s.flash = { ok: false, life: 1 };
          sfxWrong(audio, mutedRef.current);
          vibrate([30, 20, 30]);
          if (s.hearts <= 0) { finishGame(false); return; }
        }
        spawnBubble();
      }
    }
    while (s.bubbles.length < 2) spawnBubble();

    for (let j = 0; j < s.enemies.length; j++) {
      const en = s.enemies[j];
      const ex = s.head.x - en.x, ey = s.head.y - en.y;
      const d = Math.hypot(ex, ey) || 1;
      en.x += (ex / d) * en.speed * dt * 60 / 16.7;
      en.y += (ey / d) * en.speed * dt * 60 / 16.7;
      if (d < en.r + 14 && s.invuln <= 0) {
        s.combo = 0; setHudCombo(0);
        loseHeart();
        sfxHit(audio, mutedRef.current);
        s.flash = { ok: false, life: 1 };
        s.shakeAmt = Math.max(s.shakeAmt, 10);
        vibrate([30, 20, 30]);
        s.invuln = 1.2;
        if (s.hearts <= 0) { finishGame(false); return; }
      }
    }
    if (s.t > s.nextFastEnemyAt && s.score >= 5 && s.enemies.length < 4) {
      spawnEnemy(true);
      s.nextFastEnemyAt = s.t + 14 / s.difficulty;
    }
    if (s.enemies.length < 3 && Math.random() < 0.002) spawnEnemy(false);

    if (s.flash) { s.flash.life -= dt * 1.6; if (s.flash.life <= 0) s.flash = null; }
    s.shakeAmt *= 0.88;

    for (let i = s.particles.length - 1; i >= 0; i--) {
      const p = s.particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 250 * dt;
      p.life -= dt * 1.5;
      if (p.life <= 0) s.particles.splice(i, 1);
    }
  };

  const loseHeart = () => {
    const s = sRef.current;
    s.hearts--;
    setHudHearts(s.hearts);
    s.invuln = 1.0;
  };

  const finishGame = (correct) => {
    const s = sRef.current;
    if (s.finished) return;
    s.finished = true;
    sfxOver(audioRef.current.ctx, mutedRef.current);
    const total = s.correctCount + s.wrongCount;
    const acc = total ? s.correctCount / total : 0;

    onAnswer?.({ correct, score: s.score, correctCount: s.correctCount, total });

    if (isAdventure) {
      setPhase('ended');
      return;
    }

    const best = getBest();
    const isNew = s.score > best;
    if (isNew) setBest(s.score);

    const rating =
      acc >= 0.9 ? '\u{1F3C6} \u062f\u0642\u0629 \u0645\u0645\u062a\u0627\u0632\u0629' :
      acc >= 0.7 ? '\u{1F44D} \u0623\u062f\u0627\u0621 \u062c\u064a\u062f' :
      acc >= 0.5 ? '\u{1F4AA} \u0627\u0633\u062a\u0645\u0631 \u0628\u0627\u0644\u062a\u062f\u0631\u064a\u0628' :
                    '\u{1F4D6} \u0631\u0627\u062c\u0639 \u0627\u0644\u062f\u0631\u0633';

    setFinal({ score: s.score, isNew, rating });
    setPhase('ended');
  };

  const draw = () => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    const s = sRef.current;
    ctx.save();
    if (s.shakeAmt > 0.3) ctx.translate(rand(-s.shakeAmt, s.shakeAmt), rand(-s.shakeAmt, s.shakeAmt));
    ctx.clearRect(-20, -20, s.W + 40, s.H + 40);

    ctx.globalAlpha = 0.5;
    s.ambient.forEach((b) => {
      if (!s.reducedMotion) { b.x += b.dx / 60; b.y += b.dy / 60; }
      if (b.x < -b.r) b.x = s.W + b.r;
      if (b.x > s.W + b.r) b.x = -b.r;
      if (b.y < -b.r) b.y = s.H + b.r;
      if (b.y > s.H + b.r) b.y = -b.r;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = b.c; ctx.fill();
    });
    ctx.globalAlpha = 1;

    s.bubbles.forEach((b) => {
      const bob = s.reducedMotion ? 0 : Math.sin(b.life * 2.2) * 3;
      ctx.save(); ctx.translate(b.x, b.y + bob);
      roundRect(ctx, -b.w / 2, -b.h / 2, b.w, b.h, 14);
      ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill();
      ctx.strokeStyle = '#E9E5F4'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#3A3542';
      ctx.font = '600 15px Tajawal, system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(b.text, 0, 1);
      ctx.restore();
    });

    s.enemies.forEach((en) => {
      ctx.beginPath(); ctx.arc(en.x, en.y, en.r, 0, Math.PI * 2);
      ctx.fillStyle = en.fast ? '#C4534A' : '#F2988A'; ctx.fill();
      ctx.fillStyle = '#3A3542';
      ctx.beginPath(); ctx.arc(en.x - en.r * 0.35, en.y - en.r * 0.2, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(en.x + en.r * 0.35, en.y - en.r * 0.2, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(en.x - en.r * 0.4, en.y + en.r * 0.4);
      ctx.lineTo(en.x + en.r * 0.4, en.y + en.r * 0.4);
      ctx.strokeStyle = '#3A3542'; ctx.lineWidth = 2; ctx.stroke();
    });

    const segs = Math.round(s.targetLen);
    const flicker = s.invuln > 0 ? (Math.floor(s.t * 10) % 2 === 0) : true;
    if (flicker) {
      for (let i = segs; i >= 1; i--) {
        const p = segPos(i * s.SEG_SPACING);
        const rr = 13 - Math.min(6, i * 0.15);
        ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? '#8FCFC0' : '#B7E3D6'; ctx.fill();
      }
      const pitch = s.dir.x !== 0 ? 0 : (s.dir.y > 0 ? 0.35 : -0.35);
      const speed01 = Math.min(1, (s.BASE_SPEED + Math.min(1.1, s.score * 0.03)) / (s.BASE_SPEED * 1.6));
      drawRider(ctx, s.head.x, s.head.y, s.t, s.riderPhase, speed01, pitch, s.riderFacing);
    }

    s.particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = p.color; ctx.fill();
      ctx.globalAlpha = 1;
    });

    if (s.flash) {
      ctx.fillStyle = s.flash.ok
        ? `rgba(143,207,192,${0.28 * s.flash.life})`
        : `rgba(242,152,138,${0.32 * s.flash.life})`;
      ctx.fillRect(-20, -20, s.W + 40, s.H + 40);
    }
    ctx.restore();
  };

  const startGame = () => {
    audioRef.current.ensure();
    resetGame();
    setPhase('playing');
  };

  const setDir = (name) => {
    const s = sRef.current;
    const d = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }[name];
    if (!d) return;
    if (d.x === -s.dir.x && d.y === -s.dir.y) return;
    s.nextDir = d;
  };

  return (
    <div className="w-full">
      <div
        ref={wrapRef}
        className="relative w-full mx-auto bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl overflow-hidden"
        style={{
          aspectRatio: isAdventure ? '3 / 4' : '4 / 3',
          maxWidth: isAdventure ? 520 : 900,
          touchAction: 'none',
        }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

        {(phase === 'playing' || phase === 'paused') && (
          <div className="absolute top-3 left-4 right-4 flex justify-between items-center z-10">
            <div className="bg-white/95 dark:bg-zinc-800/95 rounded-full px-3 py-1 shadow text-sm">
              {'\u2764\uFE0F'.repeat(Math.max(0, hudHearts)) + '\u{1F5A4}'.repeat(Math.max(0, 3 - hudHearts))}
            </div>
            <div className="flex gap-2 items-center">
              {hudCombo >= 3 && (
                <div className="bg-white/95 dark:bg-zinc-800/95 rounded-full px-3 py-1 shadow text-sm text-red-500">
                  {'\u{1F525}'} {hudCombo}
                </div>
              )}
              <div className="bg-white/95 dark:bg-zinc-800/95 rounded-full px-3 py-1 shadow text-sm">{hudScore}</div>
              <button onClick={() => setPhase('paused')}
                className="w-8 h-8 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 flex items-center justify-center text-sm"
                aria-label={adminText(T.paused)}>{'\u23F8'}</button>
              <button onClick={() => setMuted((m) => !m)}
                className="w-8 h-8 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 flex items-center justify-center text-sm"
                aria-label={adminText(T.title)}>{muted ? '\u{1F507}' : '\u{1F50A}'}</button>
            </div>
          </div>
        )}

        {!isAdventure && phase === 'start' && (
          <div className="absolute inset-0 bg-[#F6F4FA]/95 dark:bg-zinc-900/95 flex items-center justify-center text-center p-6 z-20">
            <div className="max-w-md">
              <h1 className="text-2xl font-extrabold mb-2">{'\u{1F40D}'} {props?.title || T.title}</h1>
              <p className="text-sm text-zinc-500 leading-relaxed mb-4">{T.instr}</p>
              <div className="flex gap-2 justify-center mb-4 flex-wrap">
                {[{ l: T.easy, v: 0.8 }, { l: T.medium, v: 1 }, { l: T.hard, v: 1.3 }].map((d) => (
                  <button key={d.v} onClick={() => setDifficulty(d.v)}
                    className={`px-4 py-2 rounded-xl border-2 text-sm font-bold ${
                      difficulty === d.v
                        ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                        : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800'
                    }`}>{d.l}</button>
                ))}
              </div>
              <div className="text-xs text-zinc-500 mb-4">
                {getBest() > 0 ? <>{T.best}: <b className="text-amber-500">{getBest()}</b></> : T.firstPlay}
              </div>
              <button onClick={startGame}
                className="px-8 py-3 rounded-2xl bg-emerald-300 text-emerald-950 font-extrabold text-base hover:opacity-90">
                {T.start}
              </button>
            </div>
          </div>
        )}

        {phase === 'paused' && (
          <div className="absolute inset-0 bg-[#F6F4FA]/95 dark:bg-zinc-900/95 flex items-center justify-center text-center p-6 z-20">
            <div>
              <h1 className="text-2xl font-extrabold mb-4">{'\u23F8'} {T.paused}</h1>
              <button onClick={() => setPhase('playing')}
                className="px-8 py-3 rounded-2xl bg-emerald-300 text-emerald-950 font-extrabold">
                {T.resume}
              </button>
            </div>
          </div>
        )}

        {!isAdventure && phase === 'ended' && (
          <div className="absolute inset-0 bg-[#F6F4FA]/95 dark:bg-zinc-900/95 flex items-center justify-center text-center p-6 z-20">
            <div>
              {final.isNew && <div className="text-red-500 font-bold text-xs mb-2">{T.newRec}</div>}
              <h1 className="text-2xl font-extrabold mb-1">{T.ended}</h1>
              <div className="text-5xl font-extrabold text-emerald-700 mb-1">{final.score}</div>
              <div className="text-sm font-bold text-emerald-700 mb-2">{final.rating}</div>
              <div className="text-xs text-zinc-500 mb-4">{T.best}: <b className="text-amber-500">{getBest()}</b></div>
              <button onClick={startGame}
                className="px-8 py-3 rounded-2xl bg-emerald-300 text-emerald-950 font-extrabold">
                {T.again}
              </button>
            </div>
          </div>
        )}
      </div>

      {phase === 'playing' && (
        <div className="md:hidden mt-3 flex justify-center">
          <div className="grid grid-cols-3 gap-2" style={{ width: 132 }}>
            <div />
            <button
              onTouchStart={(e) => { e.preventDefault(); setDir('up'); }}
              className="w-10 h-10 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shadow text-lg"
              aria-label={adminText("up")}>{'\u2191'}</button>
            <div />
            <button
              onTouchStart={(e) => { e.preventDefault(); setDir('left'); }}
              className="w-10 h-10 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shadow text-lg"
              aria-label={adminText("left")}>{'\u2190'}</button>
            <button
              onTouchStart={(e) => { e.preventDefault(); setDir('down'); }}
              className="w-10 h-10 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shadow text-lg"
              aria-label={adminText("down")}>{'\u2193'}</button>
            <button
              onTouchStart={(e) => { e.preventDefault(); setDir('right'); }}
              className="w-10 h-10 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shadow text-lg"
              aria-label={adminText("right")}>{'\u2192'}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function drawRider(cx, x, y, tt, ph, sp01, pitch, facing) {
  const cloakA = '#E8C77A', cloakB = '#C99A3E', skin = '#F7D9BE', hair = '#4A3529';
  const bank = Math.max(-0.3, Math.min(0.3, pitch * 0.5));
  const bob = Math.sin(ph * 2) * (1.6 + sp01 * 1.6);
  const flutter = 0.5 + sp01 * 0.9;
  cx.save();
  cx.translate(x, y + bob);
  cx.scale(facing * 0.62, 0.62);
  cx.rotate(bank);
  cx.save();
  cx.strokeStyle = '#6B4A2A'; cx.lineWidth = 3.4; cx.lineCap = 'round';
  const hw = Math.sin(ph * 2 + 1) * flutter * 1.1;
  cx.beginPath(); cx.moveTo(-38, 11 + hw); cx.lineTo(24, -9); cx.stroke();
  cx.strokeStyle = '#B8862F'; cx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    const s = i / 5, bx = -38 - s * 13, by = 11 + hw + s * 9 + Math.sin(tt * 9 + i * 1.3) * flutter * 2.4;
    cx.beginPath(); cx.moveTo(-38, 11 + hw); cx.lineTo(bx, by); cx.stroke();
  }
  cx.restore();
  const grad = cx.createLinearGradient(-58, 0, 6, 0);
  grad.addColorStop(0, cloakB); grad.addColorStop(1, cloakA);
  cx.fillStyle = grad;
  for (let c = 0; c < 3; c++) {
    const off = (c - 1) * 6, ripple = Math.sin(tt * 4 + c * 1.7 + ph) * (3 + sp01 * 5);
    cx.beginPath();
    cx.moveTo(-6, -4 + off * 0.4);
    cx.quadraticCurveTo(-30, 2 + off + ripple * 0.5, -50 - c * 6, 6 + off + ripple);
    cx.lineTo(-50 - c * 6, 10 + off + ripple);
    cx.quadraticCurveTo(-28, 10 + off, -6, 6 + off * 0.4);
    cx.closePath(); cx.fill();
  }
  cx.fillStyle = cloakA;
  cx.beginPath();
  cx.moveTo(-10, -6); cx.quadraticCurveTo(6, -10, 16, -2);
  cx.quadraticCurveTo(10, 10, -6, 9); cx.closePath(); cx.fill();
  cx.strokeStyle = cloakA; cx.lineWidth = 5; cx.lineCap = 'round';
  cx.beginPath(); cx.moveTo(4, -4); cx.quadraticCurveTo(14, 2, 20, -6); cx.stroke();
  const hx = 11, hy = -18;
  cx.fillStyle = skin;
  cx.beginPath(); cx.arc(hx, hy, 10.5, 0, Math.PI * 2); cx.fill();
  cx.fillStyle = hair;
  cx.beginPath();
  cx.arc(hx - 1, hy - 4, 11, Math.PI * 0.95, Math.PI * 2.02);
  cx.lineTo(hx + 10, hy - 2);
  cx.quadraticCurveTo(hx + 4, hy + 3, hx - 9, hy - 1);
  cx.closePath(); cx.fill();
  cx.fillStyle = '#241A0E';
  cx.beginPath(); cx.ellipse(hx + 5, hy - 1, 1.5, 1.7, 0, 0, Math.PI * 2); cx.fill();
  cx.restore();
}

export const SnakeKnowledge = makeGame(Inner, 'SnakeKnowledge');
export default SnakeKnowledge;
