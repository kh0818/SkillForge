import { memo } from 'react';
import { Lock, CheckCircle, FileText, Eye } from 'lucide-react';
import type { Skill, SkillCategory } from '../data/mockData';
import { CATEGORY_COLORS } from '../data/mockData';

interface SkillNodeProps {
  skill: Skill;
  x: number;
  y: number;
  onClick?: () => void;
}

const statusConfig = {
  locked: {
    bg: 'bg-[#111827]',
    border: 'border-[#374151]',
    text: 'text-gray-400',
    glow: '',
    label: 'Locked',
    icon: Lock,
    badgeBg: 'bg-gray-700',
    badgeText: 'text-gray-400',
  },
  declared: {
    bg: 'bg-[#111827]',
    border: 'border-green-700',
    text: 'text-white',
    glow: 'shadow-[0_0_15px_rgba(34,197,94,0.25)]',
    label: 'Declared',
    icon: FileText,
    badgeBg: 'bg-gray-700',
    badgeText: 'text-green-400',
  },
  evidenced: {
    bg: 'bg-[#111827]',
    border: 'border-green-500',
    text: 'text-white',
    glow: 'shadow-[0_0_20px_rgba(34,197,94,0.35)]',
    label: 'Evidenced',
    icon: Eye,
    badgeBg: 'bg-green-900/60',
    badgeText: 'text-green-400',
  },
  verified: {
    bg: 'bg-[#111827]',
    border: 'border-yellow-500',
    text: 'text-white',
    glow: 'shadow-[0_0_25px_rgba(234,179,8,0.4)]',
    label: 'Verified',
    icon: CheckCircle,
    badgeBg: 'bg-yellow-500/20',
    badgeText: 'text-yellow-400',
  },
};

function SkillNode({ skill, x, y, onClick }: SkillNodeProps) {
  const cfg = statusConfig[skill.status];
  const accent = CATEGORY_COLORS[skill.category as SkillCategory];
  const StatusIcon = cfg.icon;
  const isVerified = skill.status === 'verified';
  const isFoundation = skill.category === 'Foundation';

  // Foundation hub is larger and centered
  if (isFoundation) {
    return (
      <g
        transform={`translate(${x}, ${y})`}
        className="cursor-pointer"
        onClick={onClick}
      >
        {/* Outer glow ring */}
        <circle
          r="52"
          fill="none"
          stroke="#22d3ee"
          strokeWidth="2"
          opacity="0.3"
          className="animate-pulse"
        />
        <circle
          r="45"
          fill="#111827"
          stroke="#22d3ee"
          strokeWidth="3"
          filter="url(#glow-cyan)"
        />
        <circle
          r="20"
          fill="#22d3ee"
          opacity="0.2"
        />
        <circle
          r="8"
          fill="#22d3ee"
          filter="url(#glow-cyan)"
        />
        <text
          y="70"
          textAnchor="middle"
          fill="#22d3ee"
          fontSize="13"
          fontWeight="700"
          className="uppercase tracking-wider"
        >
          Foundation
        </text>
      </g>
    );
  }

  const nodeWidth = skill.ring === 3 ? 130 : 120;
  const nodeHeight = skill.ring === 3 ? 58 : 52;

  return (
    <g
      transform={`translate(${x}, ${y})`}
      className="cursor-pointer transition-transform duration-200 hover:scale-105"
      onClick={onClick}
    >
      {/* Verified gold glow effect */}
      {isVerified && (
        <>
          <rect
            x={-nodeWidth / 2 - 4}
            y={-nodeHeight / 2 - 4}
            width={nodeWidth + 8}
            height={nodeHeight + 8}
            rx="14"
            fill="none"
            stroke="#eab308"
            strokeWidth="2"
            opacity="0.4"
            className="animate-pulse"
          />
        </>
      )}

      {/* Node background */}
      <rect
        x={-nodeWidth / 2}
        y={-nodeHeight / 2}
        width={nodeWidth}
        height={nodeHeight}
        rx="12"
        fill="#111827"
        stroke={isVerified ? '#eab308' : skill.status === 'locked' ? '#374151' : '#22c55e'}
        strokeWidth={isVerified ? 2 : 1.5}
        filter={isVerified ? 'url(#glow-gold)' : skill.status !== 'locked' ? 'url(#glow-green)' : undefined}
      />

      {/* Category accent bar at top */}
      <rect
        x={-nodeWidth / 2 + 12}
        y={-nodeHeight / 2}
        width={nodeWidth - 24}
        height="3"
        rx="1.5"
        fill={accent}
      />

      {/* Skill name */}
      <text
        y={-5}
        textAnchor="middle"
        fill={skill.status === 'locked' ? '#9ca3af' : '#ffffff'}
        fontSize="11"
        fontWeight="600"
      >
        {skill.name}
      </text>

      {/* Status badge */}
      <g transform={`translate(0, 14)`}>
        <rect
          x="-30"
          y="-8"
          width="60"
          height="16"
          rx="8"
          fill={skill.status === 'locked' ? '#374151' : skill.status === 'verified' ? 'rgba(234,179,8,0.2)' : 'rgba(34,197,94,0.2)'}
        />
        <text
          textAnchor="middle"
          y="3"
          fill={skill.status === 'locked' ? '#6b7280' : skill.status === 'verified' ? '#eab308' : '#22c55e'}
          fontSize="8"
          fontWeight="600"
          className="uppercase tracking-wider"
        >
          {cfg.label}
        </text>
      </g>
    </g>
  );
}

export default memo(SkillNode);
