import { useCallback, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  type NodeProps,
  type Viewport,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import {
  SKILLS,
  JOBS,
  arePrerequisitesMet,
  getUnmetPrerequisites,
  type Job,
  type Skill,
  type SkillCategory,
} from '../data/mockData';
import SkillNode from '../components/SkillNode';
import JobNode from '../components/JobNode';
import Legend from '../components/Legend';
import SkillQuizModal from '../components/SkillQuizModal';
import JobRequirementsModal from '../components/JobRequirementsModal';

function CategoryLabelNode({ data }: NodeProps) {
  const { label, color } = data as { label: string; color: string };
  return (
    <div
      className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border whitespace-nowrap"
      style={{
        color,
        borderColor: `${color}44`,
        background: `${color}11`,
        boxShadow: `0 0 12px ${color}22`,
      }}
    >
      {label}
    </div>
  );
}

const nodeTypes = {
  skillNode: SkillNode,
  jobNode: JobNode,
  categoryLabelNode: CategoryLabelNode,
};

// ──────────────────────────────────────────────
// Radial layout constants
// ──────────────────────────────────────────────
const LAYOUT_CENTER = { x: 1500, y: 1500 };

const CATEGORY_ORDER: SkillCategory[] = [
  'Tech',
  'Business',
  'Communication',
  'Creative',
  'Operations',
  'Finance and Accounting',
  'Product Management',
  'Data and Analytics',
  'People and Culture',
  'Legal and Compliance',
  'Healthcare and Life Sciences',
  'Education and Training',
];

const CATEGORY_COUNT = CATEGORY_ORDER.length;
const SECTOR_ARC = (2 * Math.PI) / CATEGORY_COUNT;

const SKILL_RADIUS_BY_LEVEL: Record<number, number> = {
  1: 500,
  2: 750,
  3: 1000,
};
const CATEGORY_LABEL_RADIUS = 300;
const JOB_RING_RADIUS = 1350;

/** Approximate rendered node size for overlap-safe arc spacing */
const SKILL_NODE_WIDTH = 148;
const JOB_NODE_WIDTH = 208;

const SKILL_NODE_OFFSET = { x: SKILL_NODE_WIDTH / 2, y: 55 };
const JOB_NODE_OFFSET = { x: JOB_NODE_WIDTH / 2, y: 70 };

const DEFAULT_ZOOM = 0.35;

function createCenteredViewport(
  center: { x: number; y: number } = LAYOUT_CENTER,
  zoom: number = DEFAULT_ZOOM,
): Viewport {
  const w = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const h = typeof window !== 'undefined' ? window.innerHeight : 900;
  return {
    x: w / 2 - center.x * zoom,
    y: h / 2 - center.y * zoom,
    zoom,
  };
}

const DEFAULT_VIEWPORT = createCenteredViewport();

const FILTER_CATEGORIES: SkillCategory[] = CATEGORY_ORDER;

const CATEGORY_FILTER_COLORS: Record<SkillCategory, string> = {
  Tech: '#3b82f6',
  Business: '#f59e0b',
  Communication: '#10b981',
  Creative: '#a855f7',
  Operations: '#f97316',
  'Finance and Accounting': '#06b6d4',
  'Product Management': '#ec4899',
  'Data and Analytics': '#8b5cf6',
  'People and Culture': '#14b8a6',
  'Legal and Compliance': '#f43f5e',
  'Healthcare and Life Sciences': '#22c55e',
  'Education and Training': '#fb923c',
};

const DIM_OPACITY = 0.2;
const CATEGORY_LABEL_OFFSET = { x: 52, y: 14 };

function polarToXY(cx: number, cy: number, radius: number, angleRad: number) {
  return {
    x: cx + radius * Math.cos(angleRad),
    y: cy + radius * Math.sin(angleRad),
  };
}

function nodePositionFromCenter(
  center: { x: number; y: number },
  offset: { x: number; y: number },
) {
  return { x: center.x - offset.x, y: center.y - offset.y };
}

function getCategoryIndex(category: SkillCategory): number {
  return CATEGORY_ORDER.indexOf(category);
}

function getSectorCenterAngle(categoryIndex: number): number {
  return categoryIndex * SECTOR_ARC - Math.PI / 2 + SECTOR_ARC / 2;
}

/** Minimum radians between peer nodes so bounding boxes do not overlap on a ring */
function minAngleStepForRadius(radius: number, nodeWidth: number): number {
  return (nodeWidth / radius) * 1.4;
}

/** Wider arc budget when a sector has more than two nodes on the same level */
function getIntraLevelAngleStep(count: number, radius: number): number {
  if (count <= 1) return 0;
  const minStep = minAngleStepForRadius(radius, SKILL_NODE_WIDTH);
  const sectorBudget = count > 2 ? SECTOR_ARC * 0.9 : SECTOR_ARC * 0.58;
  return Math.max(minStep, sectorBudget / (count - 1));
}

function getCategoryLabelPosition(categoryIndex: number): { x: number; y: number } {
  const angle = getSectorCenterAngle(categoryIndex);
  const center = polarToXY(LAYOUT_CENTER.x, LAYOUT_CENTER.y, CATEGORY_LABEL_RADIUS, angle);
  return nodePositionFromCenter(center, CATEGORY_LABEL_OFFSET);
}

function getSkillPosition(skill: Skill, allSkills: Skill[]): { x: number; y: number } {
  const categoryIndex = getCategoryIndex(skill.category);
  const peers = allSkills
    .filter(s => s.category === skill.category && s.level === skill.level)
    .sort((a, b) => a.id.localeCompare(b.id));
  const index = peers.findIndex(s => s.id === skill.id);
  const count = peers.length;
  const radius = SKILL_RADIUS_BY_LEVEL[skill.level] ?? SKILL_RADIUS_BY_LEVEL[2];
  const angleStep = getIntraLevelAngleStep(count, radius);
  const angleSpread = count <= 1 ? 0 : (index - (count - 1) / 2) * angleStep;
  const angle = getSectorCenterAngle(categoryIndex) + angleSpread;

  const center = polarToXY(LAYOUT_CENTER.x, LAYOUT_CENTER.y, radius, angle);
  return nodePositionFromCenter(center, SKILL_NODE_OFFSET);
}

function getJobPosition(index: number, total: number): { x: number; y: number } {
  const angle = (2 * Math.PI * (index + 0.5)) / total - Math.PI / 2;
  const center = polarToXY(LAYOUT_CENTER.x, LAYOUT_CENTER.y, JOB_RING_RADIUS, angle);
  return nodePositionFromCenter(center, JOB_NODE_OFFSET);
}

// ──────────────────────────────────────────────
// Edge styling helpers
// ──────────────────────────────────────────────
const acquiredStatuses = new Set(['self-declared', 'evidenced', 'verified']);

function buildEdges(
  skills: Skill[],
  activeJobId: string | null,
  categoryFilter: SkillCategory | null,
): Edge[] {
  const edges: Edge[] = [];
  const byCategory: Record<string, Skill[]> = {};
  for (const s of skills) {
    (byCategory[s.category] ??= []).push(s);
  }

  const categoriesToRender = categoryFilter
    ? [categoryFilter]
    : Object.keys(byCategory);

  for (const category of categoriesToRender) {
    const catSkills = byCategory[category];
    if (!catSkills) continue;
    const sorted = [...catSkills].sort((a, b) => a.level - b.level);
    for (let i = 0; i < sorted.length - 1; i++) {
      const src = sorted[i];
      const tgt = sorted[i + 1];
      const active = acquiredStatuses.has(src.status);
      edges.push({
        id: `e-${src.id}-${tgt.id}`,
        source: src.id,
        target: tgt.id,
        animated: active,
        style: {
          stroke: active ? '#22c55e' : '#374151',
          strokeWidth: active ? 2 : 1,
          opacity: active ? 0.8 : 0.4,
        },
      });
    }
  }

  if (activeJobId) {
    const job = JOBS.find(j => j.id === activeJobId);
    if (job) {
      job.requiredSkillIds.forEach(skillId => {
        const skill = skills.find(s => s.id === skillId);
        if (!skill) return;
        if (categoryFilter && skill.category !== categoryFilter) return;
        const active = acquiredStatuses.has(skill.status);
        edges.push({
          id: `e-${skillId}-${job.id}`,
          source: skillId,
          target: job.id,
          animated: active,
          style: {
            stroke: active ? '#22d3ee' : '#67e8f9',
            strokeWidth: active ? 2 : 1.5,
            strokeDasharray: active ? undefined : '4 4',
            opacity: active ? 0.9 : 0.65,
          },
        });
      });
    }
  }

  return edges;
}

function getCategoryFilterHighlight(
  category: SkillCategory,
  skills: Skill[],
): { skillIds: Set<string>; jobIds: Set<string> } {
  const skillIds = new Set(
    skills.filter(s => s.category === category).map(s => s.id),
  );
  const jobIds = new Set(
    JOBS.filter(job =>
      job.requiredSkillIds.some(id => {
        const skill = skills.find(s => s.id === id);
        return skill?.category === category;
      }),
    ).map(j => j.id),
  );
  return { skillIds, jobIds };
}

export default function SkillTree() {
  const [skills, setSkills] = useState<Skill[]>(() => [...SKILLS]);
  const [quizSkill, setQuizSkill] = useState<Skill | null>(null);
  const [jobModal, setJobModal] = useState<Job | null>(null);
  const [hoveredJobId, setHoveredJobId] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<SkillCategory | null>(null);
  const [filterCollapsed, setFilterCollapsed] = useState(false);

  const activeJobId = selectedJobId ?? hoveredJobId;

  const filterHighlight = useMemo(
    () =>
      categoryFilter ? getCategoryFilterHighlight(categoryFilter, skills) : null,
    [categoryFilter, skills],
  );

  const handleCategoryFilterClick = useCallback((category: SkillCategory | null) => {
    if (category === null) {
      setCategoryFilter(null);
      return;
    }
    setCategoryFilter(prev => (prev === category ? null : category));
  }, []);

  const activeJob = useMemo(
    () => (activeJobId ? JOBS.find(j => j.id === activeJobId) : undefined),
    [activeJobId],
  );

  const requiredSkillIds = useMemo(
    () => (activeJob ? new Set(activeJob.requiredSkillIds) : null),
    [activeJob],
  );

  const nodes = useMemo<Node[]>(() => {
    const transition = { transition: 'opacity 0.2s ease' };

    const skillNodes: Node[] = skills.map(skill => {
      let opacity = 1;

      if (filterHighlight) {
        opacity = filterHighlight.skillIds.has(skill.id) ? 1 : DIM_OPACITY;
      } else if (requiredSkillIds) {
        opacity = requiredSkillIds.has(skill.id) ? 1 : 0.35;
      }

      const prerequisiteBlocked = !arePrerequisitesMet(skill, skills);
      const unmetPrerequisites = getUnmetPrerequisites(skill, skills).map(s => ({
        id: s.id,
        name: s.name,
      }));

      return {
        id: skill.id,
        type: 'skillNode',
        position: getSkillPosition(skill, skills),
        data: { skill, prerequisiteBlocked, unmetPrerequisites },
        draggable: true,
        style: { opacity, ...transition },
      };
    });

    const jobNodes: Node[] = JOBS.map((job, i) => {
      let opacity = 1;

      if (filterHighlight) {
        opacity = filterHighlight.jobIds.has(job.id) ? 1 : DIM_OPACITY;
      } else if (activeJobId) {
        opacity = activeJobId === job.id ? 1 : 0.5;
      }

      return {
        id: job.id,
        type: 'jobNode',
        position: getJobPosition(i, JOBS.length),
        data: { job, skills },
        draggable: true,
        style: { opacity, ...transition },
      };
    });

    const categoryLabelNodes: Node[] = FILTER_CATEGORIES.map((category, i) => {
      let opacity = 1;
      if (filterHighlight && categoryFilter !== category) {
        opacity = DIM_OPACITY;
      }

      return {
        id: `category-label-${category}`,
        type: 'categoryLabelNode',
        position: getCategoryLabelPosition(i),
        data: { label: category, color: CATEGORY_FILTER_COLORS[category] },
        draggable: false,
        selectable: false,
        connectable: false,
        focusable: false,
        zIndex: 0,
        style: { opacity, transition: 'opacity 0.2s ease' },
      };
    });

    return [...categoryLabelNodes, ...skillNodes, ...jobNodes];
  }, [skills, requiredSkillIds, activeJobId, filterHighlight, categoryFilter]);

  const edges = useMemo(
    () => buildEdges(skills, activeJobId, categoryFilter),
    [skills, activeJobId, categoryFilter],
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    if (node.type === 'categoryLabelNode') return;

    if (node.type === 'skillNode') {
      const skill = skills.find(s => s.id === node.id);
      if (
        skill?.status === 'locked' &&
        arePrerequisitesMet(skill, skills)
      ) {
        setQuizSkill(skill);
      }
      return;
    }

    if (node.type === 'jobNode') {
      setSelectedJobId(node.id);
      const job = JOBS.find(j => j.id === node.id);
      if (!job) return;
      const isLocked = !job.requiredSkillIds.every(id => {
        const s = skills.find(sk => sk.id === id);
        return s?.status === 'verified';
      });
      if (isLocked) {
        setJobModal(job);
      }
    }
  }, [skills]);

  const onNodeMouseEnter = useCallback((_: React.MouseEvent, node: Node) => {
    if (node.type === 'jobNode') {
      setHoveredJobId(node.id);
    }
  }, []);

  const onNodeMouseLeave = useCallback((_: React.MouseEvent, node: Node) => {
    if (node.type === 'jobNode') {
      setHoveredJobId(null);
    }
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedJobId(null);
  }, []);

  const handleVerified = useCallback((skillId: string) => {
    setSkills(prev =>
      prev.map(s => (s.id === skillId ? { ...s, status: 'verified' as const } : s)),
    );
  }, []);

  return (
    <div className="w-full h-screen bg-gray-950 relative overflow-hidden">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 px-8 pt-6 pb-4 bg-gradient-to-b from-gray-950 via-gray-950/90 to-transparent pointer-events-none">
        <div className="flex items-end justify-between">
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

          <div className="flex gap-4 pointer-events-auto">
            {[
              { label: 'Skills Acquired', value: skills.filter(s => s.status !== 'locked').length, total: skills.length, color: 'text-green-400' },
              { label: 'Verified', value: skills.filter(s => s.status === 'verified').length, total: skills.length, color: 'text-yellow-400' },
              { label: 'Jobs Unlocked', value: JOBS.filter(j => j.requiredSkillIds.every(id => skills.find(s => s.id === id)?.status === 'verified')).length, total: JOBS.length, color: 'text-cyan-400' },
            ].map(stat => (
              <div key={stat.label} className="bg-gray-900/80 border border-gray-700 rounded-xl px-4 py-2.5 backdrop-blur-sm text-center">
                <p className={`text-xl font-bold ${stat.color}`}>{stat.value}<span className="text-gray-600 text-sm">/{stat.total}</span></p>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute inset-0">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeClick={onNodeClick}
          onNodeMouseEnter={onNodeMouseEnter}
          onNodeMouseLeave={onNodeMouseLeave}
          onPaneClick={onPaneClick}
          minZoom={0.25}
          maxZoom={1.8}
          defaultViewport={DEFAULT_VIEWPORT}
          proOptions={{ hideAttribution: true }}
          style={{ background: 'transparent' }}
        >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="#1f2937"
        />
        <Controls
          style={{
            background: '#111827',
            border: '1px solid #374151',
            borderRadius: 12,
          }}
        />
        <MiniMap
          style={{
            background: '#0f172a',
            border: '1px solid #374151',
            borderRadius: 12,
          }}
          nodeColor={(node) => {
            if (node.type === 'jobNode') return '#22d3ee33';
            const skill = skills.find(s => s.id === node.id);
            if (!skill || skill.status === 'locked') return '#374151';
            if (skill.status === 'verified') return '#facc15';
            return '#22c55e';
          }}
          maskColor="rgba(0,0,0,0.6)"
        />
        </ReactFlow>
      </div>

      {/* Legend — top left, below header */}
      <div className="absolute left-6 top-28 z-10 pointer-events-auto">
        <Legend />
      </div>

      {/* Category filter — bottom left, scrollable */}
      <div className="absolute left-6 bottom-6 z-10 pointer-events-auto w-44">
        <div className="bg-gray-900/90 border border-gray-700 rounded-xl backdrop-blur-sm overflow-hidden">
          <div className="flex items-center justify-between gap-1 px-2 py-1.5 border-b border-gray-700/80">
            <p className="text-[9px] text-gray-500 uppercase tracking-widest font-semibold">
              Filter
            </p>
            <button
              type="button"
              onClick={() => setFilterCollapsed(c => !c)}
              className="p-0.5 rounded text-gray-500 hover:text-gray-300 hover:bg-gray-800 transition-colors"
              aria-label={filterCollapsed ? 'Expand filter' : 'Collapse filter'}
            >
              {filterCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
            </button>
          </div>
          {!filterCollapsed && (
            <div className="max-h-[42vh] overflow-y-auto p-2 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => handleCategoryFilterClick(null)}
                className={`
                  w-full px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border transition-all shrink-0
                  ${categoryFilter === null
                    ? 'bg-gray-100 text-gray-900 border-gray-200'
                    : 'bg-gray-900/80 text-gray-400 border-gray-700 hover:border-gray-500 hover:text-gray-200'}
                `}
              >
                All
              </button>
              {FILTER_CATEGORIES.map(category => {
                const color = CATEGORY_FILTER_COLORS[category];
                const isActive = categoryFilter === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleCategoryFilterClick(category)}
                    title={category}
                    className="w-full px-2 py-1 rounded-full text-[10px] font-bold border transition-all truncate shrink-0"
                    style={
                      isActive
                        ? {
                            color: '#0f172a',
                            backgroundColor: color,
                            borderColor: color,
                            boxShadow: `0 0 10px ${color}55`,
                          }
                        : {
                            color,
                            backgroundColor: `${color}14`,
                            borderColor: `${color}55`,
                          }
                    }
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {quizSkill && (
        <SkillQuizModal
          skill={quizSkill}
          onClose={() => setQuizSkill(null)}
          onVerified={handleVerified}
        />
      )}

      {jobModal && (
        <JobRequirementsModal
          job={jobModal}
          skills={skills}
          onClose={() => setJobModal(null)}
        />
      )}
    </div>
  );
}
