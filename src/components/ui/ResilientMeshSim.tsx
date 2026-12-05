import { useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface MeshNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

const MESH_NODES: MeshNode[] = [
  { id: 'N1', label: 'INGRESS', x: 56, y: 95 },
  { id: 'N2', label: 'AUTH', x: 145, y: 42 },
  { id: 'N3', label: 'CORE', x: 145, y: 148 },
  { id: 'N4', label: 'BACKUP', x: 245, y: 42 },
  { id: 'N5', label: 'MESH', x: 245, y: 148 },
  { id: 'N6', label: 'EGRESS', x: 334, y: 95 },
];

const EDGES: Array<[string, string]> = [
  ['N1', 'N2'],
  ['N1', 'N3'],
  ['N2', 'N3'],
  ['N2', 'N4'],
  ['N3', 'N5'],
  ['N2', 'N5'],
  ['N3', 'N4'],
  ['N4', 'N6'],
  ['N5', 'N6'],
];

export function ResilientMeshSim({ themeName }: { themeName: string }) {
  const [failedNodes, setFailedNodes] = useState<string[]>([]);

  const toggleNode = (id: string) => {
    setFailedNodes((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const injectFault = () => {
    const healthy = MESH_NODES.filter(
      (n) => n.id !== 'N1' && n.id !== 'N6' && !failedNodes.includes(n.id)
    );
    if (healthy.length > 0) {
      setFailedNodes((prev) => [...prev, healthy[0].id]);
    } else {
      setFailedNodes(['N2']);
    }
  };

  const replayMesh = () => {
    setFailedNodes([]);
  };

  const isFailed = (id: string) => failedNodes.includes(id);
  const hasFault = failedNodes.length > 0;

  return (
    <div className="border border-[var(--zh-hairline)] bg-[var(--zh-bg)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--zh-hairline)] pb-3">
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="text-[var(--zh-accent-bright)]">SIM // RESILIENT MESH</span>
          <span className="text-[var(--zh-text-muted)]">· {themeName}</span>
        </div>

        <div
          aria-live="polite"
          className={`font-mono text-[11px] font-semibold ${
            hasFault ? 'text-[#D97706]' : 'text-[#16A34A]'
          }`}
        >
          {hasFault ? 'NODE FAULT → REROUTING' : 'NOMINAL MESH TOPOLOGY'}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center">
        <svg
          viewBox="0 0 390 190"
          className="h-44 w-full max-w-[420px]"
          role="img"
          aria-label={`Interactive resilient network mesh simulation for ${themeName}`}
        >
          {EDGES.map(([a, b]) => {
            const na = MESH_NODES.find((n) => n.id === a)!;
            const nb = MESH_NODES.find((n) => n.id === b)!;
            const edgeDead = isFailed(a) || isFailed(b);
            const isReroute = hasFault && !edgeDead;
            return (
              <line
                key={`${a}-${b}`}
                x1={na.x}
                y1={na.y}
                x2={nb.x}
                y2={nb.y}
                stroke={
                  edgeDead
                    ? 'rgba(220, 38, 38, 0.35)'
                    : isReroute
                      ? 'var(--zh-accent-bright)'
                      : 'rgba(184, 181, 204, 0.35)'
                }
                strokeWidth={isReroute ? 2 : 1.2}
                strokeDasharray={edgeDead ? '4 4' : undefined}
              />
            );
          })}

          {MESH_NODES.map((node) => {
            const failed = isFailed(node.id);
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => toggleNode(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleNode(node.id);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-pressed={failed}
                aria-label={`${node.label} node ${failed ? 'failed, click to restore' : 'active, click to fail'}`}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x="-24"
                  y="-16"
                  width="48"
                  height="32"
                  fill={failed ? '#2B0D14' : 'var(--zh-surface)'}
                  stroke={failed ? '#EF4444' : 'var(--zh-accent-bright)'}
                  strokeWidth={failed ? 1.8 : 1.2}
                />
                <text
                  x="0"
                  y="-1"
                  textAnchor="middle"
                  fill={failed ? '#FCA5A5' : '#FFFFFF'}
                  fontSize="9"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="600"
                >
                  {node.id}
                </text>
                <text
                  x="0"
                  y="10"
                  textAnchor="middle"
                  fill={failed ? '#F87171' : '#B8B5CC'}
                  fontSize="7"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {failed ? 'FAULT' : node.label}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="flex flex-1 flex-col justify-between gap-3 text-xs text-[var(--zh-text-muted)]">
          <p className="leading-relaxed">
            Click any mesh node or inject a live fault to observe Zero Hour failover routing across
            redundant paths.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={injectFault}
              className="inline-flex items-center gap-1.5 border border-[var(--zh-accent)] bg-[var(--zh-accent-tint)] px-3.5 py-2 font-mono text-xs font-medium text-[var(--zh-text)] transition-colors hover:bg-[var(--zh-accent)]"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Inject Fault</span>
            </button>
            <button
              type="button"
              onClick={replayMesh}
              className="inline-flex items-center gap-1.5 border border-[var(--zh-hairline)] px-3.5 py-2 font-mono text-xs text-[var(--zh-text-muted)] transition-colors hover:border-[var(--zh-accent-bright)] hover:text-[var(--zh-text)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
