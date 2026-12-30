import React from 'react';
import { WORLDS_DATA } from '../../game/data/worlds';
import type { SaveDataV1 } from '../../game/systems/SaveManager';

interface CoreRingProps {
  save: SaveDataV1;
  size?: number;
  showLabel?: boolean;
}

/**
 * Persistent 7-Shard Digital Core Ring visualizing world restoration progress.
 */
export const CoreRing: React.FC<CoreRingProps> = ({ save, size = 76, showLabel = true }) => {
  const shardsLit = WORLDS_DATA.map((w) => {
    const done =
      w.id === 7
        ? save.bossDefeated || save.completedStages.includes('w7')
        : w.stages.some((st) => save.completedStages.includes(st.id));
    return { id: w.id, color: w.accentColor, name: w.coreFragmentName, done };
  });
  const count = shardsLit.filter((s) => s.done).length;
  const cx = 50;
  const cy = 50;
  const r = 36;

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <svg width={size} height={size} viewBox="0 0 100 100" aria-label={`Digital Core ${count} of 7 shards restored`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1e293b" strokeWidth="8" />
        {shardsLit.map((sh, i) => {
          const a0 = ((i * 360) / 7 - 90 + 5) * (Math.PI / 180);
          const a1 = (((i + 1) * 360) / 7 - 90 - 5) * (Math.PI / 180);
          const x1 = cx + r * Math.cos(a0);
          const y1 = cy + r * Math.sin(a0);
          const x2 = cx + r * Math.cos(a1);
          const y2 = cy + r * Math.sin(a1);
          return (
            <path
              key={sh.id}
              d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`}
              fill="none"
              stroke={sh.done ? sh.color : '#334155'}
              strokeWidth={sh.done ? 9 : 6}
              strokeLinecap="round"
              opacity={sh.done ? 1 : 0.45}
            />
          );
        })}
        {/* Glowing center core diamond */}
        <polygon
          points="50,31 64,50 50,69 36,50"
          fill={count === 7 ? '#fde047' : count > 0 ? '#0ea5e9' : '#1e293b'}
          stroke={count > 0 ? '#a5f3fc' : '#475569'}
          strokeWidth="2.5"
        />
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          fill={count === 7 ? '#0f172a' : '#f8fafc'}
          fontSize="13"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {count}/7
        </text>
      </svg>
      {showLabel && (
        <span className="font-mono-code text-[9px] uppercase tracking-wider text-cyan-300">
          {count === 7 ? 'Core Restored' : 'Core Shards'}
        </span>
      )}
    </div>
  );
};
