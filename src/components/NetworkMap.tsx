import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Radar, RotateCw, Tag, ZoomIn, ZoomOut } from 'lucide-react';
import { INITIAL_NETWORK_LINKS, INITIAL_NETWORK_NODES } from '../data/cyberData';
import type { NetworkNode, ThemeId } from '../types';

interface NetworkMapProps {
  theme: ThemeId;
  onPlaySound: (kind: 'click' | 'scan') => void;
  onNotify: (title: string, message: string, kind?: 'info' | 'success') => void;
}

type Layout3D = 'sphere' | 'lattice' | 'helix';

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface ProjectedNode {
  node: NetworkNode;
  sx: number;
  sy: number;
  depth: number;
  scale: number;
}

const THEME_HEX: Record<ThemeId, { primary: string; secondary: string; tertiary: string }> = {
  matrix: { primary: '#00ff88', secondary: '#00e5ff', tertiary: '#b366ff' },
  cyan: { primary: '#00e5ff', secondary: '#00ff9d', tertiary: '#c084fc' },
  phantom: { primary: '#b366ff', secondary: '#00e5ff', tertiary: '#00ff9d' },
};

function getNode3D(node: NetworkNode, index: number, total: number, mode: Layout3D): Point3D {
  if (mode === 'sphere') {
    return { x: node.x3, y: node.y3, z: node.z3 };
  }
  if (mode === 'lattice') {
    const coords: Point3D[] = [
      { x: 0, y: 0, z: 0 },
      { x: -0.78, y: 0.48, z: 0.48 },
      { x: 0.78, y: 0.48, z: 0.48 },
      { x: -0.78, y: -0.48, z: 0.48 },
      { x: 0.78, y: -0.48, z: 0.48 },
      { x: -0.68, y: 0.48, z: -0.56 },
      { x: 0.68, y: 0.48, z: -0.56 },
      { x: 0, y: -0.62, z: -0.64 },
    ];
    return coords[index] ?? { x: node.x3, y: node.y3, z: node.z3 };
  }
  // helix
  const t = index / Math.max(total - 1, 1);
  const angle = t * Math.PI * 2.8;
  return {
    x: Math.cos(angle) * 0.74,
    y: (t - 0.5) * 1.45,
    z: Math.sin(angle) * 0.74,
  };
}

function projectPoint(
  p: Point3D,
  yaw: number,
  pitch: number,
  zoom: number,
  cx: number,
  cy: number,
  baseRadius: number
) {
  // Rotate around Y axis (yaw)
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  // Rotate around X axis (pitch)
  const cosX = Math.cos(pitch);
  const sinX = Math.sin(pitch);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  const perspective = 3.2;
  const scale = (perspective / (perspective + z2)) * zoom;
  return {
    sx: cx + x1 * baseRadius * scale,
    sy: cy - y2 * baseRadius * scale,
    depth: z2,
    scale,
  };
}

export function NetworkMap({ theme, onPlaySound, onNotify }: NetworkMapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [layout, setLayout] = useState<Layout3D>('sphere');
  const [autoRotate, setAutoRotate] = useState(true);
  const [paused, setPaused] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedId, setSelectedId] = useState<string>('core');
  const [zoom, setZoom] = useState(1);
  const [sweepActive, setSweepActive] = useState(false);

  const nodes = INITIAL_NETWORK_NODES;
  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedId) || nodes[0],
    [nodes, selectedId]
  );

  const yawRef = useRef(0.45);
  const pitchRef = useRef(0.28);
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number; moved: boolean }>({
    active: false,
    lastX: 0,
    lastY: 0,
    moved: false,
  });
  const projectedRef = useRef<ProjectedNode[]>([]);
  const hoveredRef = useRef<string | null>(null);
  const sweepRef = useRef(0);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  const triggerSweep = () => {
    sweepRef.current = 0.001;
    setSweepActive(true);
    onPlaySound('scan');
    onNotify('Hologram Pulse Sweep', 'Scanning 8 simulated holographic nodes for integrity.', 'info');
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = THEME_HEX[theme];
    const packets = INITIAL_NETWORK_LINKS.map((_link, i) => ({
      linkIdx: i,
      t: Math.random(),
      speed: 0.0045 + Math.random() * 0.005,
      dir: Math.random() > 0.5 ? 1 : -1,
    }));

    let width = 0;
    let height = 0;
    let raf = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent?.clientWidth || 800;
      height = parent?.clientHeight || 480;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawRing = (
      cx: number,
      cy: number,
      baseR: number,
      yOffset: number,
      radius: number,
      strokeColor: string,
      alpha: number
    ) => {
      const segs = 48;
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const ang = (i / segs) * Math.PI * 2;
        const p = projectPoint(
          { x: Math.cos(ang) * radius, y: yOffset, z: Math.sin(ang) * radius },
          yawRef.current,
          pitchRef.current,
          zoomRef.current,
          cx,
          cy,
          baseR
        );
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.strokeStyle = strokeColor;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.globalAlpha = 1;
    };

    const render = (time: number) => {
      raf = window.requestAnimationFrame(render);
      if (!pausedRef.current && autoRotateRef.current && !dragRef.current.active) {
        yawRef.current += 0.004;
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const baseR = Math.min(width, height) * 0.36;

      // Ambient holographic core glow
      const radial = ctx.createRadialGradient(cx, cy, 8, cx, cy, baseR * 1.4);
      radial.addColorStop(0, `${palette.primary}20`);
      radial.addColorStop(0.55, `${palette.secondary}08`);
      radial.addColorStop(1, 'transparent');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);

      // 3D equatorial & orbital wireframe rings
      drawRing(cx, cy, baseR, 0, 1.0, palette.secondary, 0.14);
      drawRing(cx, cy, baseR, 0.45, 0.85, palette.primary, 0.08);
      drawRing(cx, cy, baseR, -0.45, 0.85, palette.primary, 0.08);

      // Radar sweep expansion
      if (sweepRef.current > 0) {
        if (!pausedRef.current) {
          sweepRef.current += 0.015;
        }
        const currR = sweepRef.current * baseR * 1.55;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, currR, 0, Math.PI * 2);
        ctx.strokeStyle = palette.primary;
        ctx.globalAlpha = Math.max(0, 1 - sweepRef.current) * 0.85;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
        if (sweepRef.current >= 1) {
          sweepRef.current = 0;
          setSweepActive(false);
        }
      }

      // Project all nodes into 2D screen space
      const projectedList: ProjectedNode[] = nodes.map((node, idx) => {
        const pt3 = getNode3D(node, idx, nodes.length, layout);
        const proj = projectPoint(
          pt3,
          yawRef.current,
          pitchRef.current,
          zoomRef.current,
          cx,
          cy,
          baseR
        );
        return { node, ...proj };
      });
      const projMap = new Map(projectedList.map((p) => [p.node.id, p]));
      projectedRef.current = projectedList;

      // Draw connecting links
      INITIAL_NETWORK_LINKS.forEach((link) => {
        const a = projMap.get(link.from);
        const b = projMap.get(link.to);
        if (!a || !b) return;
        const avgDepth = (a.depth + b.depth) * 0.5;
        const depthFade = Math.max(0.14, Math.min(0.65, 0.45 - avgDepth * 0.22));
        const isHighlighted =
          selectedId === a.node.id ||
          selectedId === b.node.id ||
          hoveredRef.current === a.node.id ||
          hoveredRef.current === b.node.id;

        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.strokeStyle = isHighlighted ? palette.primary : palette.secondary;
        ctx.globalAlpha = isHighlighted ? 0.78 : depthFade;
        ctx.lineWidth = isHighlighted ? 2.1 : 1.1;
        ctx.stroke();
        ctx.globalAlpha = 1;
      });

      // Draw traveling data packets
      packets.forEach((pkt) => {
        if (!pausedRef.current) {
          pkt.t += pkt.speed * pkt.dir;
          if (pkt.t > 1) pkt.t = 0;
          if (pkt.t < 0) pkt.t = 1;
        }
        const link = INITIAL_NETWORK_LINKS[pkt.linkIdx];
        const a = projMap.get(link.from);
        const b = projMap.get(link.to);
        if (!a || !b) return;
        const px = a.sx + (b.sx - a.sx) * pkt.t;
        const py = a.sy + (b.sy - a.sy) * pkt.t;
        const ps = (a.scale + b.scale) * 0.5;

        ctx.beginPath();
        ctx.arc(px, py, Math.max(2, 3.1 * ps), 0, Math.PI * 2);
        ctx.fillStyle = pkt.dir > 0 ? palette.primary : palette.secondary;
        ctx.shadowColor = pkt.dir > 0 ? palette.primary : palette.secondary;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Depth-sort nodes (back to front)
      const sorted = [...projectedList].sort((a, b) => b.depth - a.depth);
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.0045);

      sorted.forEach(({ node, sx, sy, scale, depth }) => {
        const isSelected = node.id === selectedId;
        const isHovered = node.id === hoveredRef.current;
        const color =
          node.status === 'monitoring'
            ? '#fbbf24'
            : node.id === 'core'
            ? palette.primary
            : palette.secondary;
        const radius = (node.id === 'core' ? 14 : 9.5) * Math.max(0.7, scale);
        const depthAlpha = Math.max(0.55, Math.min(1, 0.9 - depth * 0.25));

        ctx.save();
        ctx.globalAlpha = isSelected || isHovered ? 1 : depthAlpha;

        if (isSelected || isHovered) {
          ctx.beginPath();
          ctx.arc(sx, sy, radius + 9 + pulse * 5, 0, Math.PI * 2);
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.42;
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // Holographic node hexagon/circle
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = '#06101c';
        ctx.fill();
        ctx.lineWidth = isSelected ? 2.6 : 1.7;
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = isSelected ? 18 : 9;
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(2.5, radius * 0.34), 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        if (showLabels || isSelected || isHovered) {
          ctx.font = `${isSelected ? 600 : 500} ${Math.max(10, Math.round(11 * scale))}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.fillStyle = isSelected ? '#f4fcf9' : '#b2cfc4';
          ctx.fillText(node.label, sx, sy + radius + 15);
        }
        ctx.restore();
      });
    };

    raf = window.requestAnimationFrame(render);

    const findNearest = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const mx = clientX - rect.left;
      const my = clientY - rect.top;
      let hit: NetworkNode | null = null;
      let bestDist = 30;
      for (const p of projectedRef.current) {
        const d = Math.hypot(p.sx - mx, p.sy - my);
        if (d < bestDist) {
          bestDist = d;
          hit = p.node;
        }
      }
      return hit;
    };

    const onPointerDown = (e: PointerEvent) => {
      dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY, moved: false };
      canvas.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (dragRef.current.active) {
        const dx = e.clientX - dragRef.current.lastX;
        const dy = e.clientY - dragRef.current.lastY;
        if (Math.hypot(dx, dy) > 2) dragRef.current.moved = true;
        yawRef.current += dx * 0.008;
        pitchRef.current = Math.max(-1.1, Math.min(1.1, pitchRef.current + dy * 0.008));
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
        canvas.style.cursor = 'grabbing';
        return;
      }
      const hit = findNearest(e.clientX, e.clientY);
      hoveredRef.current = hit?.id ?? null;
      canvas.style.cursor = hit ? 'pointer' : 'grab';
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasMoved = dragRef.current.moved;
      dragRef.current.active = false;
      canvas.style.cursor = 'grab';
      if (!wasMoved) {
        const hit = findNearest(e.clientX, e.clientY);
        if (hit) {
          setSelectedId(hit.id);
          onPlaySound('click');
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setZoom((z) => Math.max(0.7, Math.min(1.5, Number((z - e.deltaY * 0.0008).toFixed(2)))));
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', () => {
      dragRef.current.active = false;
    });
    canvas.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [nodes, theme, layout, selectedId, showLabels, onPlaySound]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <p className="font-mono-cyber text-xs tracking-[0.2em] text-[var(--accent)]">
            NETWORK HOLOGRAM · INTERACTIVE 3D PROJECTION
          </p>
          <h1
            data-text="NETWORK HOLOGRAM"
            className="glitch-text font-display mt-1 text-3xl font-bold tracking-[0.06em] text-[var(--text-primary)]"
          >
            NETWORK HOLOGRAM
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Drag to orbit in 3D, scroll to zoom, and click any glowing node to inspect simulated telemetry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-surface-soft)] p-1 ring-1 ring-[var(--divider-subtle)]">
            {(['sphere', 'lattice', 'helix'] as Layout3D[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setLayout(mode);
                  onPlaySound('click');
                }}
                className={`rounded-md px-3 py-1.5 font-mono-cyber text-xs capitalize transition-colors whitespace-nowrap ${
                  layout === mode
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono-cyber text-xs transition-colors whitespace-nowrap ${
              autoRotate
                ? 'border-[var(--border-strong)] bg-[var(--accent-dim)] text-[var(--accent)]'
                : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]'
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>Orbit</span>
          </button>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] px-3 py-1.5 font-mono-cyber text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{paused ? 'Resume' : 'Pause'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLabels((l) => !l)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono-cyber text-xs transition-colors whitespace-nowrap ${
              showLabels
                ? 'border-[var(--border-strong)] bg-[var(--accent-dim)] text-[var(--accent)]'
                : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            <span>Labels</span>
          </button>

          <button
            type="button"
            onClick={triggerSweep}
            disabled={sweepActive}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-1.5 font-mono-cyber text-xs font-semibold text-[var(--accent-contrast)] transition-all hover:brightness-110 disabled:opacity-60 whitespace-nowrap"
          >
            <Radar className="h-3.5 w-3.5" />
            <span>Pulse Sweep</span>
          </button>
        </div>
      </div>

      {/* 3D Hologram Canvas + Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="cyber-panel holo-panel relative h-[460px] overflow-hidden rounded-2xl bg-[#030912] lg:col-span-8 lg:h-[520px]">
          <canvas ref={canvasRef} className="block h-full w-full touch-none" />
          <div className="pointer-events-none absolute left-4 top-4 font-mono-cyber text-[11px] text-[#8aa3b5]">
            3D Hologram · {nodes.length} Virtual Nodes · {INITIAL_NETWORK_LINKS.length} Links · Zoom {Math.round(zoom * 100)}%
          </div>
          <div className="absolute bottom-4 right-4 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
              aria-label="Zoom out"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/60 text-[#cbd5e1] backdrop-blur hover:border-[var(--border-strong)] hover:text-white"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
              aria-label="Zoom in"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/60 text-[#cbd5e1] backdrop-blur hover:border-[var(--border-strong)] hover:text-white"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
        </div>

        <aside className="cyber-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-4">
          <div>
            <p className="font-mono-cyber text-[11px] text-[var(--accent)]">SELECTED HOLOGRAM NODE</p>
            <h2 className="font-display mt-1 text-2xl font-bold text-[var(--text-primary)]">
              {selectedNode.label}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">{selectedNode.role}</p>

            <div className="mt-6 space-y-3 border-t border-[var(--divider-subtle)] pt-5 font-mono-cyber text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Protection State</span>
                <span
                  className={
                    selectedNode.status === 'monitoring'
                      ? 'font-semibold uppercase text-[var(--warning)]'
                      : 'font-semibold uppercase text-[var(--accent)]'
                  }
                >
                  {selectedNode.status}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Sample Latency</span>
                <span className="text-[var(--text-primary)]">{selectedNode.latencyMs.toFixed(1)} ms</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Throughput (Sim)</span>
                <span className="text-[var(--text-primary)]">{selectedNode.throughputMbps} Mbps</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Integrity Score</span>
                <span className="text-[var(--accent)]">{selectedNode.integrity}%</span>
              </div>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-hover)]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${selectedNode.integrity}%`,
                  background: 'linear-gradient(90deg, var(--accent-secondary), var(--accent))',
                }}
              />
            </div>

            <div className="mt-6 border-t border-[var(--divider-subtle)] pt-5">
              <p className="mb-2.5 font-mono-cyber text-[11px] text-[var(--text-muted)]">
                Focus Node
              </p>
              <div className="grid grid-cols-2 gap-2">
                {nodes.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(node.id);
                      onPlaySound('click');
                    }}
                    className={`truncate rounded-md border px-2.5 py-1.5 text-left font-mono-cyber text-[11px] transition-colors ${
                      node.id === selectedId
                        ? 'border-[var(--border-strong)] bg-[var(--accent-dim)] text-[var(--accent)]'
                        : 'border-[var(--divider-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {node.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-6 border-t border-[var(--divider-subtle)] pt-3 text-[11px] text-[var(--text-muted)]">
            Simulated 3D holographic projection. Zero real devices or external IPs are scanned.
          </p>
        </aside>
      </div>
    </div>
  );
}
