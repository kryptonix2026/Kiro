import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Play, Pause, RotateCcw } from 'lucide-react';

const GRID_SIZE = 13;
const TILE = 20; // 13 * 20 = 260px exact canvas
const CANVAS_PX = GRID_SIZE * TILE;

// 0=empty, 1=wall, 2=candy-corn pellet (+10), 3=spectral skull orb (+50), 4=ghost house/spawn
const INITIAL_MAZE = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 3, 2, 2, 2, 2, 1, 2, 2, 2, 2, 3, 1],
  [1, 2, 1, 1, 2, 1, 1, 1, 2, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 2, 1, 1, 4, 1, 1, 2, 1, 2, 1],
  [1, 2, 1, 2, 1, 4, 4, 4, 1, 2, 1, 2, 1],
  [1, 2, 2, 2, 4, 4, 4, 4, 4, 2, 2, 2, 1],
  [1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 2, 1, 1, 1, 2, 1, 1, 2, 1],
  [1, 2, 2, 1, 2, 2, 4, 2, 2, 1, 2, 2, 1],
  [1, 3, 2, 2, 2, 1, 1, 1, 2, 2, 2, 3, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

const DIRS = {
  up: { x: 0, y: -1, angle: -Math.PI / 2 },
  down: { x: 0, y: 1, angle: Math.PI / 2 },
  left: { x: -1, y: 0, angle: Math.PI },
  right: { x: 1, y: 0, angle: 0 },
};

const DIR_LIST = [DIRS.up, DIRS.down, DIRS.left, DIRS.right];
const HIGH_SCORE_KEY = 'kiroween_spooky_pacman_high';

function cloneMaze() {
  return INITIAL_MAZE.map((row) => [...row]);
}

function createInitialGhosts() {
  return [
    { id: 'blinky', x: 6, y: 5, dir: DIRS.up, color: '#ef4444', type: 'chaser' },
    { id: 'pinky', x: 5, y: 6, dir: DIRS.left, color: '#c084fc', type: 'ambusher' },
    { id: 'clyde', x: 7, y: 6, dir: DIRS.right, color: '#22d3ee', type: 'wanderer' },
  ];
}

function isWalkable(maze, gx, gy) {
  if (gx < 0 || gy < 0 || gx >= GRID_SIZE || gy >= GRID_SIZE) return false;
  return maze[gy][gx] !== 1;
}

export default function SpookyPacman() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY)) || 0;
    } catch {
      return 0;
    }
  });
  const [status, setStatus] = useState('idle'); // 'idle' | 'playing' | 'paused' | 'gameover'

  const stateRef = useRef({
    maze: cloneMaze(),
    player: { x: 6, y: 10, dir: DIRS.left, nextDir: DIRS.left },
    ghosts: createInitialGhosts(),
    frightenedUntil: 0,
    score: 0,
    status: 'idle',
    lastTick: 0,
    mouthPhase: 0,
  });

  const syncScore = useCallback((nextScore) => {
    setScore(nextScore);
    setHighScore((prevHigh) => {
      const updated = Math.max(prevHigh, nextScore);
      if (updated !== prevHigh) {
        try {
          localStorage.setItem(HIGH_SCORE_KEY, String(updated));
        } catch {
          // Ignore storage quota errors
        }
      }
      return updated;
    });
  }, []);

  const resetGame = useCallback(
    (autoStart = true) => {
      const nextStatus = autoStart ? 'playing' : 'idle';
      stateRef.current = {
        maze: cloneMaze(),
        player: { x: 6, y: 10, dir: DIRS.left, nextDir: DIRS.left },
        ghosts: createInitialGhosts(),
        frightenedUntil: 0,
        score: 0,
        status: nextStatus,
        lastTick: performance.now(),
        mouthPhase: 0,
      };
      syncScore(0);
      setStatus(nextStatus);
    },
    [syncScore]
  );

  const togglePlayPause = useCallback(() => {
    const s = stateRef.current;
    if (s.status === 'gameover') {
      resetGame(true);
      return;
    }
    if (s.status === 'playing') {
      s.status = 'paused';
      setStatus('paused');
    } else {
      s.status = 'playing';
      s.lastTick = performance.now();
      setStatus('playing');
    }
  }, [resetGame]);

  const queueDirection = useCallback((dirObj) => {
    const s = stateRef.current;
    s.player.nextDir = dirObj;
    if (s.status === 'idle') {
      s.status = 'playing';
      s.lastTick = performance.now();
      setStatus('playing');
    }
  }, []);

  // Keyboard controls scoped nicely without scrolling the page during active play
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeEl = document.activeElement;
      const inGameContainer = containerRef.current?.contains(activeEl);
      const isPlaying = stateRef.current.status === 'playing';
      if (!inGameContainer && !isPlaying) return;

      const key = e.key.toLowerCase();
      if (key === 'arrowup' || key === 'w') {
        e.preventDefault();
        queueDirection(DIRS.up);
      } else if (key === 'arrowdown' || key === 's') {
        e.preventDefault();
        queueDirection(DIRS.down);
      } else if (key === 'arrowleft' || key === 'a') {
        e.preventDefault();
        queueDirection(DIRS.left);
      } else if (key === 'arrowright' || key === 'd') {
        e.preventDefault();
        queueDirection(DIRS.right);
      } else if (key === ' ' && inGameContainer) {
        e.preventDefault();
        togglePlayPause();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [queueDirection, togglePlayPause]);

  // 60fps Game & Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;

    const chooseGhostDir = (ghost, player, maze, frightened) => {
      const gx = Math.round(ghost.x);
      const gy = Math.round(ghost.y);

      const candidates = DIR_LIST.filter((d) => {
        const nx = gx + d.x;
        const ny = gy + d.y;
        return isWalkable(maze, nx, ny);
      });
      if (candidates.length === 0) return ghost.dir;

      // Avoid immediate 180 reversal unless cornered
      const nonReverse = candidates.filter(
        (d) => !(d.x === -ghost.dir.x && d.y === -ghost.dir.y)
      );
      const pool = nonReverse.length > 0 ? nonReverse : candidates;

      if (frightened || ghost.type === 'wanderer') {
        if (ghost.type === 'wanderer' && !frightened) {
          const dist = Math.hypot(player.x - gx, player.y - gy);
          if (dist < 4) {
            return pool[Math.floor(Math.random() * pool.length)];
          }
        } else {
          return pool[Math.floor(Math.random() * pool.length)];
        }
      }

      let targetX = player.x;
      let targetY = player.y;
      if (ghost.type === 'ambusher') {
        targetX = player.x + player.dir.x * 3;
        targetY = player.y + player.dir.y * 3;
      }

      let best = pool[0];
      let bestDist = Infinity;
      for (const d of pool) {
        const dist = Math.hypot(gx + d.x - targetX, gy + d.y - targetY);
        if (dist < bestDist) {
          bestDist = dist;
          best = d;
        }
      }
      return best;
    };

    const moveActor = (actor, speed, dt, maze, onCenter) => {
      let remaining = speed * dt;
      while (remaining > 0) {
        const cx = Math.round(actor.x);
        const cy = Math.round(actor.y);
        const atCenter = Math.abs(actor.x - cx) < 0.04 && Math.abs(actor.y - cy) < 0.04;

        if (atCenter) {
          actor.x = cx;
          actor.y = cy;
          onCenter(cx, cy);
          if (!isWalkable(maze, cx + actor.dir.x, cy + actor.dir.y)) {
            break;
          }
        }

        const step = Math.min(remaining, 0.2);
        actor.x += actor.dir.x * step;
        actor.y += actor.dir.y * step;
        remaining -= step;
      }
    };

    const stepAndDraw = (now) => {
      const s = stateRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - (s.lastTick || now)) / 1000));
      s.lastTick = now;

      const frightened = now < s.frightenedUntil;

      if (s.status === 'playing') {
        s.mouthPhase += dt * 11;

        // Player Movement
        moveActor(s.player, 4.3, dt, s.maze, (cx, cy) => {
          if (isWalkable(s.maze, cx + s.player.nextDir.x, cy + s.player.nextDir.y)) {
            s.player.dir = s.player.nextDir;
          }
          const cell = s.maze[cy][cx];
          if (cell === 2 || cell === 3) {
            s.maze[cy][cx] = 0;
            if (cell === 2) {
              s.score += 10;
            } else {
              s.score += 50;
              s.frightenedUntil = now + 6000;
            }
            syncScore(s.score);

            // Check if all pellets cleared
            const anyRemaining = s.maze.some((row) => row.some((c) => c === 2 || c === 3));
            if (!anyRemaining) {
              s.score += 300;
              syncScore(s.score);
              s.maze = cloneMaze();
            }
          }
        });

        // Ghost Movement & Collision
        const ghostSpeed = frightened ? 2.15 : 3.15;
        for (const ghost of s.ghosts) {
          moveActor(ghost, ghostSpeed, dt, s.maze, (cx, cy) => {
            ghost.dir = chooseGhostDir(ghost, s.player, s.maze, frightened);
            if (!isWalkable(s.maze, cx + ghost.dir.x, cy + ghost.dir.y)) {
              ghost.dir = chooseGhostDir(ghost, s.player, s.maze, true);
            }
          });

          const dist = Math.hypot(ghost.x - s.player.x, ghost.y - s.player.y);
          if (dist < 0.58) {
            if (frightened) {
              s.score += 200;
              syncScore(s.score);
              ghost.x = 6;
              ghost.y = 5;
              ghost.dir = DIRS.up;
            } else {
              s.status = 'gameover';
              setStatus('gameover');
              break;
            }
          }
        }
      }

      // Render Scene
      ctx.fillStyle = '#07060a';
      ctx.fillRect(0, 0, CANVAS_PX, CANVAS_PX);

      // Draw Maze Walls & Collectibles
      for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
          const cell = s.maze[y][x];
          const px = x * TILE;
          const py = y * TILE;

          if (cell === 1) {
            ctx.fillStyle = '#241236';
            ctx.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
            ctx.strokeStyle = '#9333ea';
            ctx.lineWidth = 1.25;
            ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
          } else if (cell === 2) {
            // Candy-corn triangle pellet
            const cx = px + TILE / 2;
            const cy = py + TILE / 2;
            ctx.fillStyle = '#ff9e2c';
            ctx.beginPath();
            ctx.moveTo(cx, cy - 3);
            ctx.lineTo(cx + 3, cy + 3);
            ctx.lineTo(cx - 3, cy + 3);
            ctx.closePath();
            ctx.fill();
          } else if (cell === 3) {
            // Spectral Skull Power-Orb
            const cx = px + TILE / 2;
            const cy = py + TILE / 2;
            const pulse = 5.2 + Math.sin(now * 0.008) * 1.1;
            ctx.fillStyle = 'rgba(245, 242, 237, 0.95)';
            ctx.shadowColor = '#ff6b00';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(cx, cy - 0.5, pulse, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            // Skull eye dots
            ctx.fillStyle = '#8B0D1A';
            ctx.fillRect(cx - 2.3, cy - 1.5, 1.6, 1.6);
            ctx.fillRect(cx + 0.7, cy - 1.5, 1.6, 1.6);
          }
        }
      }

      // Draw Jack-o'-Lantern Player
      const jx = (s.player.x + 0.5) * TILE;
      const jy = (s.player.y + 0.5) * TILE;
      const mouthAngle = s.status === 'playing' ? 0.2 + Math.abs(Math.sin(s.mouthPhase)) * 0.48 : 0.35;
      const faceAngle = s.player.dir.angle;

      ctx.save();
      ctx.translate(jx, jy);
      ctx.rotate(faceAngle);
      ctx.fillStyle = '#ff6b00';
      ctx.shadowColor = '#ff9e2c';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 8, mouthAngle, Math.PI * 2 - mouthAngle);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      // Glowing eye & pumpkin stem notch
      ctx.fillStyle = '#0B0B0B';
      ctx.beginPath();
      ctx.moveTo(1, -5);
      ctx.lineTo(4, -3);
      ctx.lineTo(1, -2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Draw 3 AI Ghosts
      for (const g of s.ghosts) {
        const gx = (g.x + 0.5) * TILE;
        const gy = (g.y + 0.5) * TILE;
        const bodyColor = frightened
          ? now + 1500 > s.frightenedUntil && Math.floor(now / 150) % 2 === 0
            ? '#F5F2ED'
            : '#3b82f6'
          : g.color;

        ctx.save();
        ctx.translate(gx, gy);
        ctx.fillStyle = bodyColor;
        ctx.globalAlpha = frightened ? 0.78 : 1;
        ctx.beginPath();
        ctx.arc(0, -1, 7.5, Math.PI, 0);
        ctx.lineTo(7.5, 7);
        ctx.lineTo(3.5, 4.5);
        ctx.lineTo(0, 7);
        ctx.lineTo(-3.5, 4.5);
        ctx.lineTo(-7.5, 7);
        ctx.closePath();
        ctx.fill();

        // Eyes
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#F5F2ED';
        ctx.beginPath();
        ctx.arc(-2.6, -2, 2, 0, Math.PI * 2);
        ctx.arc(2.6, -2, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = frightened ? '#ff6b00' : '#0B0B0B';
        ctx.beginPath();
        ctx.arc(-2.6 + g.dir.x * 0.8, -2 + g.dir.y * 0.8, 1, 0, Math.PI * 2);
        ctx.arc(2.6 + g.dir.x * 0.8, -2 + g.dir.y * 0.8, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(stepAndDraw);
    };

    rafId = requestAnimationFrame(stepAndDraw);
    return () => cancelAnimationFrame(rafId);
  }, [syncScore]);

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      aria-label="Spooky Pac-Man Haunted Crypt Mini-Game. Use Arrow keys or WASD to move."
      className="w-fit rounded-2xl border-2 border-ectoplasm/45 bg-[#141118] p-3.5 shadow-[0_18px_50px_rgba(147,51,234,0.22)] focus-visible:outline-pumpkin"
    >
      {/* Arcade Marquee */}
      <div className="mb-2.5 flex items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-pumpkin-glow">
            CRYPT ARCADE // 60FPS
          </p>
          <p className="font-display text-sm font-bold text-bone">Spooky Pac-Man</p>
        </div>
        <div className="text-right font-mono text-[11px] tabular-nums">
          <div className="text-bone">
            SCORE <span className="text-pumpkin-glow font-bold">{score}</span>
          </div>
          <div className="text-bone/60">
            BEST <span className="text-ectoplasm-glow font-bold">{highScore}</span>
          </div>
        </div>
      </div>

      {/* 260x260 Game Canvas */}
      <div className="relative h-[260px] w-[260px] overflow-hidden rounded-xl border border-white/15 bg-black">
        <canvas ref={canvasRef} width={CANVAS_PX} height={CANVAS_PX} className="block h-[260px] w-[260px]" />

        {/* Overlay States */}
        {status !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 p-4 text-center backdrop-blur-[2px]">
            {status === 'gameover' ? (
              <>
                <p className="font-display text-base font-black text-crimson-bright tracking-wide">
                  YOU GOT HAUNTED
                </p>
                <p className="mt-1 font-mono text-xs text-bone/80">FINAL SCORE: {score}</p>
                <button
                  type="button"
                  onClick={() => resetGame(true)}
                  className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-pumpkin bg-pumpkin/25 px-4 py-1.5 font-mono text-xs font-bold text-bone hover:bg-pumpkin/45 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>PLAY AGAIN</span>
                </button>
              </>
            ) : (
              <>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-pumpkin-glow">
                  {status === 'paused' ? 'PAUSED IN THE CRYPT' : 'READY TO HAUNT'}
                </p>
                <p className="mt-1 font-mono text-[10px] text-bone/70">
                  WASD / Arrows • Corner Skulls = Power
                </p>
                <button
                  type="button"
                  onClick={togglePlayPause}
                  className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-pumpkin bg-pumpkin/25 px-4 py-1.5 font-mono text-xs font-bold text-bone hover:bg-pumpkin/45 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{status === 'paused' ? 'RESUME' : 'START GAME'}</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Controls Row + Touch D-Pad */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={togglePlayPause}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[10px] font-bold text-bone/85 hover:border-pumpkin"
          >
            {status === 'playing' ? (
              <>
                <Pause className="h-3 w-3 text-pumpkin" aria-hidden="true" />
                <span>PAUSE</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3 text-pumpkin" aria-hidden="true" />
                <span>START</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => resetGame(false)}
            aria-label="Reset Spooky Pac-Man game"
            className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-lg border border-white/15 bg-black/60 text-bone/80 hover:border-crimson-bright"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Compact Touch Arrows */}
        <div className="flex items-center gap-1" role="group" aria-label="Arcade directional controls">
          <button
            type="button"
            aria-label="Move left"
            onClick={() => queueDirection(DIRS.left)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/70 text-bone hover:border-pumpkin active:scale-95"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              aria-label="Move up"
              onClick={() => queueDirection(DIRS.up)}
              className="flex h-7 w-9 items-center justify-center rounded-md border border-white/15 bg-black/70 text-bone hover:border-pumpkin active:scale-95"
            >
              <ArrowUp className="h-3 w-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Move down"
              onClick={() => queueDirection(DIRS.down)}
              className="flex h-7 w-9 items-center justify-center rounded-md border border-white/15 bg-black/70 text-bone hover:border-pumpkin active:scale-95"
            >
              <ArrowDown className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            aria-label="Move right"
            onClick={() => queueDirection(DIRS.right)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/70 text-bone hover:border-pumpkin active:scale-95"
          >
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
