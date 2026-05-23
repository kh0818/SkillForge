import { memo } from 'react';
import { Lock, Unlock, Briefcase } from 'lucide-react';
import type { Job, Skill, SkillCategory } from '../data/mockData';
import { CATEGORY_COLORS } from '../data/mockData';

interface JobNodeProps {
  job: Job;
  skills: Skill[];
  x: number;
  y: number;
  onClick?: () => void;
}

function JobNode({ job, skills, x, y, onClick }: JobNodeProps) {
  const requiredSkills = job.requiredSkillIds.map(
    id => skills.find(s => s.id === id)
  );
  const acquiredCount = requiredSkills.filter(
    s => s && s.status !== 'locked'
  ).length;
  const total = job.requiredSkillIds.length;
  const isUnlocked = acquiredCount === total;
  const progress = total > 0 ? (acquiredCount / total) * 100 : 0;
  const accent = CATEGORY_COLORS[job.category as SkillCategory];

  const nodeWidth = 160;
  const nodeHeight = 90;

  return (
    <g
      transform={`translate(${x}, ${y})`}
      className="cursor-pointer transition-transform duration-200 hover:scale-105"
      onClick={onClick}
    >
      {/* Unlocked glow effect */}
      {isUnlocked && (
        <>
          <rect
            x={-nodeWidth / 2 - 6}
            y={-nodeHeight / 2 - 6}
            width={nodeWidth + 12}
            height={nodeHeight + 12}
            rx="18"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2"
            opacity="0.5"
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
        rx="16"
        fill="#111827"
        stroke={isUnlocked ? '#22d3ee' : '#374151'}
        strokeWidth={isUnlocked ? 2.5 : 1.5}
        filter={isUnlocked ? 'url(#glow-cyan)' : undefined}
      />

      {/* Job icon */}
      <g transform={`translate(${-nodeWidth / 2 + 20}, ${-nodeHeight / 2 + 18})`}>
        <rect
          x="-10"
          y="-10"
          width="20"
          height="20"
          rx="6"
          fill={isUnlocked ? 'rgba(34,211,238,0.2)' : '#1f2937'}
        />
      </g>

      {/* Lock/Unlock icon */}
      <g transform={`translate(${nodeWidth / 2 - 20}, ${-nodeHeight / 2 + 18})`}>
        <circle
          r="11"
          fill={isUnlocked ? '#22d3ee' : '#374151'}
        />
      </g>

      {/* Job title */}
      <text
        y={-5}
        textAnchor="middle"
        fill={isUnlocked ? '#ffffff' : '#9ca3af'}
        fontSize="12"
        fontWeight="700"
      >
        {job.title}
      </text>

      {/* Progress bar background */}
      <rect
        x={-nodeWidth / 2 + 16}
        y={12}
        width={nodeWidth - 32}
        height="6"
        rx="3"
        fill="#374151"
      />

      {/* Progress bar fill */}
      <rect
        x={-nodeWidth / 2 + 16}
        y={12}
        width={(nodeWidth - 32) * (progress / 100)}
        height="6"
        rx="3"
        fill={isUnlocked ? '#22d3ee' : '#22c55e'}
        filter={isUnlocked ? 'url(#glow-cyan)' : undefined}
      />

      {/* Progress text */}
      <text
        y={30}
        textAnchor="middle"
        fill={isUnlocked ? '#22d3ee' : '#6b7280'}
        fontSize="10"
        fontWeight="600"
      >
        {acquiredCount}/{total} Skills
      </text>
    </g>
  );
}

export default memo(JobNode);
