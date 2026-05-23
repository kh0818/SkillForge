import { useMemo, useState, useCallback } from 'react';
import { SKILLS, JOBS, CATEGORY_COLORS, type Skill, type Job, type SkillCategory } from '../data/mockData';
import SkillNode from '../components/SkillNode';
import JobNode from '../components/JobNode';
import Legend from '../components/Legend';

// ──────────────────────────────────────────────
// Layout constants for radial design
// ──────────────────────────────────────────────
const CENTER_X = 600;
const CENTER_Y = 450;
const RING_RADII = [0, 140, 240, 340, 480]; // Foundation, Ring 1, Ring 2, Ring 3, Jobs

const CATEGORIES: SkillCategory[] = ['Tech', 'Business', 'Medicine', 'Creative', 'Sciences', 'Education'];
const FILTER_OPTIONS: (SkillCategory | 'All')[] = ['All', 'Foundation', ...CATEGORIES];

// Get angle for a category (dividing circle into 6 sections)
function getCategoryAngle(category: SkillCategory, index: number = 0): number {
  const categoryIndex = CATEGORIES.indexOf(category);
  if (categoryIndex === -1) return 0;
  // Start from top (-90 degrees) and go clockwise
  const baseAngle = -90 + (categoryIndex * 60) + 30; // 60 degrees per category, offset by 30 to center
  return (baseAngle + index * 15) * (Math.PI / 180);
}

// Get position for a skill based on ring and category
function getSkillPosition(skill: Skill): { x: number; y: number } {
  if (skill.ring === 0) {
    return { x: CENTER_X, y: CENTER_Y };
  }
  
  const radius = RING_RADII[skill.ring];
  const skillsInRing = SKILLS.filter(s => s.ring === skill.ring);
  const sameRingSameCategory = skillsInRing.filter(s => s.category === skill.category);
  const indexInCategory = sameRingSameCategory.indexOf(skill);
  
  const angle = getCategoryAngle(skill.category as SkillCategory, indexInCategory);
  
  return {
    x: CENTER_X + radius * Math.cos(angle),
    y: CENTER_Y + radius * Math.sin(angle),
  };
}

// Get position for a job on the outermost ring
function getJobPosition(job: Job, index: number): { x: number; y: number } {
  const categoryIndex = CATEGORIES.indexOf(job.category as SkillCategory);
  const baseAngle = -90 + (categoryIndex * 60) + 30;
  const angle = baseAngle * (Math.PI / 180);
  const radius = RING_RADII[4];
  
  return {
    x: CENTER_X + radius * Math.cos(angle),
    y: CENTER_Y + radius * Math.sin(angle),
  };
}

// ──────────────────────────────────────────────
// Edge building
// ──────────────────────────────────────────────
const acquiredStatuses = new Set(['declared', 'evidenced', 'verified']);

interface Edge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  active: boolean;
  type: 'skill' | 'job';
}

function buildEdges(skills: Skill[], jobs: Job[]): Edge[] {
  const edges: Edge[] = [];
  const foundation = skills.find(s => s.ring === 0);
  const foundationPos = foundation ? getSkillPosition(foundation) : { x: CENTER_X, y: CENTER_Y };

  // Foundation to Ring 1
  skills.filter(s => s.ring === 1).forEach(skill => {
    const pos = getSkillPosition(skill);
    const active = acquiredStatuses.has(skill.status);
    edges.push({
      id: `edge-foundation-${skill.id}`,
      x1: foundationPos.x,
      y1: foundationPos.y,
      x2: pos.x,
      y2: pos.y,
      active,
      type: 'skill',
    });
  });

  // Ring 1 to Ring 2 (same category)
  skills.filter(s => s.ring === 2).forEach(skill => {
    const ring1Skills = skills.filter(s => s.ring === 1 && s.category === skill.category);
    ring1Skills.forEach(ring1Skill => {
      const pos1 = getSkillPosition(ring1Skill);
      const pos2 = getSkillPosition(skill);
      const active = acquiredStatuses.has(ring1Skill.status);
      edges.push({
        id: `edge-${ring1Skill.id}-${skill.id}`,
        x1: pos1.x,
        y1: pos1.y,
        x2: pos2.x,
        y2: pos2.y,
        active,
        type: 'skill',
      });
    });
  });

  // Ring 2 to Ring 3 (same category)
  skills.filter(s => s.ring === 3).forEach(skill => {
    const ring2Skills = skills.filter(s => s.ring === 2 && s.category === skill.category);
    ring2Skills.forEach(ring2Skill => {
      const pos1 = getSkillPosition(ring2Skill);
      const pos2 = getSkillPosition(skill);
      const active = acquiredStatuses.has(ring2Skill.status);
      edges.push({
        id: `edge-${ring2Skill.id}-${skill.id}`,
        x1: pos1.x,
        y1: pos1.y,
        x2: pos2.x,
        y2: pos2.y,
        active,
        type: 'skill',
      });
    });
  });

  // Skills to Jobs
  jobs.forEach((job, i) => {
    const jobPos = getJobPosition(job, i);
    job.requiredSkillIds.forEach(skillId => {
      const skill = skills.find(s => s.id === skillId);
      if (skill) {
        const skillPos = getSkillPosition(skill);
        const active = acquiredStatuses.has(skill.status);
        edges.push({
          id: `edge-${skill.id}-${job.id}`,
          x1: skillPos.x,
          y1: skillPos.y,
          x2: jobPos.x,
          y2: jobPos.y,
          active,
          type: 'job',
        });
      }
    });
  });

  return edges;
}

export default function SkillTree() {
  const [activeFilter, setActiveFilter] = useState<SkillCategory | 'All'>('All');
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  const filteredSkills = useMemo(() => {
    if (activeFilter === 'All') return SKILLS;
    if (activeFilter === 'Foundation') return SKILLS.filter(s => s.category === 'Foundation');
    return SKILLS.filter(s => s.category === activeFilter || s.category === 'Foundation');
  }, [activeFilter]);

  const filteredJobs = useMemo(() => {
    if (activeFilter === 'All') return JOBS;
    if (activeFilter === 'Foundation') return [];
    return JOBS.filter(j => j.category === activeFilter);
  }, [activeFilter]);

  const edges = useMemo(() => buildEdges(filteredSkills, filteredJobs), [filteredSkills, filteredJobs]);

  // Stats
  const skillsAcquired = SKILLS.filter(s => s.status !== 'locked' && s.ring !== 0).length;
  const skillsVerified = SKILLS.filter(s => s.status === 'verified' && s.ring !== 0).length;
  const jobsUnlocked = JOBS.filter(j => 
    j.requiredSkillIds.every(id => {
      const skill = SKILLS.find(s => s.id === id);
      return skill && skill.status !== 'locked';
    })
  ).length;

  const totalSkills = SKILLS.filter(s => s.ring !== 0).length;

  const handleNodeClick = useCallback((id: string) => {
    console.log('Node clicked:', id);
  }, []);

  return (
    <div className="w-full h-screen bg-[#030712] relative overflow-hidden">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 px-8 pt-6 pb-4 bg-gradient-to-b from-[#030712] via-[#030712]/90 to-transparent pointer-events-none">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-6 h-6 rounded-lg bg-cyan-400/20 border border-cyan-400/40 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.8)]" />
              </div>
              <span className="text-cyan-400 font-bold text-lg tracking-tight">SkillForge</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Your Skill Tree</h1>
            <p className="text-sm text-gray-500 mt-0.5">Build skills. Unlock roles. Level up your career.</p>
          </div>

          {/* Stats Cards */}
          <div className="flex gap-4 pointer-events-auto">
            {[
              { label: 'Skills Acquired', value: skillsAcquired, total: totalSkills, color: 'text-green-400' },
              { label: 'Verified', value: skillsVerified, total: totalSkills, color: 'text-yellow-400' },
              { label: 'Jobs Unlocked', value: jobsUnlocked, total: JOBS.length, color: 'text-cyan-400' },
            ].map(stat => (
              <div key={stat.label} className="bg-[#111827]/80 border border-[#374151] rounded-xl px-5 py-3 backdrop-blur-sm text-center min-w-[100px]">
                <p className={`text-2xl font-bold ${stat.color}`}>
                  {stat.value}
                </p>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 mt-6 pointer-events-auto">
          {FILTER_OPTIONS.map(filter => {
            const isActive = activeFilter === filter;
            const color = filter === 'All' ? '#22d3ee' : CATEGORY_COLORS[filter as SkillCategory];
            return (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`
                  px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider
                  transition-all duration-200 border
                  ${isActive 
                    ? 'text-white' 
                    : 'text-gray-400 border-[#374151] bg-[#111827]/50 hover:border-gray-500'}
                `}
                style={isActive ? {
                  backgroundColor: `${color}20`,
                  borderColor: color,
                  color: color,
                  boxShadow: `0 0 12px ${color}33`,
                } : undefined}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      {/* SVG Canvas for Radial Tree */}
      <svg 
        viewBox="0 0 1200 900" 
        className="w-full h-full"
        style={{ background: '#030712' }}
      >
        {/* Defs for glow effects */}
        <defs>
          <filter id="glow-cyan" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-green" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-gold" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background concentric rings */}
        {[1, 2, 3, 4].map(ring => (
          <circle
            key={`ring-${ring}`}
            cx={CENTER_X}
            cy={CENTER_Y}
            r={RING_RADII[ring]}
            fill="none"
            stroke="#1f2937"
            strokeWidth="1"
            strokeDasharray={ring === 4 ? "8 4" : undefined}
            opacity="0.5"
          />
        ))}

        {/* Category divider lines */}
        {CATEGORIES.map((_, i) => {
          const angle = (-90 + i * 60) * (Math.PI / 180);
          const x2 = CENTER_X + RING_RADII[4] * Math.cos(angle);
          const y2 = CENTER_Y + RING_RADII[4] * Math.sin(angle);
          return (
            <line
              key={`divider-${i}`}
              x1={CENTER_X}
              y1={CENTER_Y}
              x2={x2}
              y2={y2}
              stroke="#1f2937"
              strokeWidth="1"
              opacity="0.3"
            />
          );
        })}

        {/* Edges */}
        {edges.map(edge => (
          <line
            key={edge.id}
            x1={edge.x1}
            y1={edge.y1}
            x2={edge.x2}
            y2={edge.y2}
            stroke={edge.active ? (edge.type === 'job' ? '#22d3ee' : '#22c55e') : '#374151'}
            strokeWidth={edge.active ? 2 : 1}
            strokeDasharray={edge.active ? "6 3" : "4 4"}
            opacity={edge.active ? 0.7 : 0.3}
            className={edge.active ? 'animate-dash' : ''}
          />
        ))}

        {/* Skill Nodes */}
        {filteredSkills.map(skill => {
          const pos = getSkillPosition(skill);
          return (
            <SkillNode
              key={skill.id}
              skill={skill}
              x={pos.x}
              y={pos.y}
              onClick={() => handleNodeClick(skill.id)}
            />
          );
        })}

        {/* Job Nodes */}
        {filteredJobs.map((job, i) => {
          const pos = getJobPosition(job, i);
          return (
            <JobNode
              key={job.id}
              job={job}
              skills={SKILLS}
              x={pos.x}
              y={pos.y}
              onClick={() => handleNodeClick(job.id)}
            />
          );
        })}

        {/* Category Labels */}
        {(activeFilter === 'All' ? CATEGORIES : [activeFilter]).filter(c => c !== 'Foundation').map((category, i) => {
          const catIndex = CATEGORIES.indexOf(category as SkillCategory);
          const angle = (-90 + catIndex * 60 + 30) * (Math.PI / 180);
          const labelRadius = RING_RADII[4] + 60;
          const x = CENTER_X + labelRadius * Math.cos(angle);
          const y = CENTER_Y + labelRadius * Math.sin(angle);
          const color = CATEGORY_COLORS[category as SkillCategory];
          
          return (
            <g key={`label-${category}`} transform={`translate(${x}, ${y})`}>
              <text
                textAnchor="middle"
                fill={color}
                fontSize="11"
                fontWeight="700"
                className="uppercase tracking-widest"
                style={{ textShadow: `0 0 10px ${color}` }}
              >
                {category}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <Legend activeFilter={activeFilter} onFilterChange={setActiveFilter} />

      {/* Animated dash keyframes */}
      <style>{`
        @keyframes dash {
          to {
            stroke-dashoffset: -18;
          }
        }
        .animate-dash {
          animation: dash 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
