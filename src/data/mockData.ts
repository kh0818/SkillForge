export type SkillStatus = 'locked' | 'declared' | 'evidenced' | 'verified';
export type SkillCategory = 'Foundation' | 'Tech' | 'Business' | 'Medicine' | 'Creative' | 'Sciences' | 'Education';

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  description: string;
  status: SkillStatus;
  ring: number; // 0 = Foundation hub, 1-3 for skill rings
}

export interface Job {
  id: string;
  title: string;
  description: string;
  requiredSkillIds: string[];
  category: SkillCategory;
}

export const CATEGORY_COLORS: Record<SkillCategory, string> = {
  Foundation: '#22d3ee', // cyan
  Tech: '#3b82f6',       // blue
  Business: '#f59e0b',   // amber
  Medicine: '#22c55e',   // green
  Creative: '#a855f7',   // purple
  Sciences: '#06b6d4',   // cyan/teal
  Education: '#f97316',  // orange
};

export const SKILLS: Skill[] = [
  // Foundation (Center Hub - Ring 0)
  { id: 'skill-foundation', name: 'Foundation', category: 'Foundation', description: 'Core universal skills', status: 'verified', ring: 0 },

  // Ring 1 - Inner ring (8 skills)
  { id: 'skill-critical-thinking', name: 'Critical Thinking', category: 'Tech', description: 'Analyze and evaluate information', status: 'verified', ring: 1 },
  { id: 'skill-communication', name: 'Communication', category: 'Business', description: 'Express ideas clearly', status: 'evidenced', ring: 1 },
  { id: 'skill-anatomy-basics', name: 'Anatomy Basics', category: 'Medicine', description: 'Understanding human body systems', status: 'declared', ring: 1 },
  { id: 'skill-design-principles', name: 'Design Principles', category: 'Creative', description: 'Visual hierarchy and composition', status: 'verified', ring: 1 },
  { id: 'skill-scientific-method', name: 'Scientific Method', category: 'Sciences', description: 'Hypothesis testing and research', status: 'evidenced', ring: 1 },
  { id: 'skill-pedagogy', name: 'Pedagogy', category: 'Education', description: 'Methods of teaching and learning', status: 'declared', ring: 1 },
  { id: 'skill-problem-solving', name: 'Problem Solving', category: 'Tech', description: 'Systematic approach to challenges', status: 'verified', ring: 1 },
  { id: 'skill-leadership', name: 'Leadership', category: 'Business', description: 'Guide and inspire teams', status: 'locked', ring: 1 },

  // Ring 2 - Middle ring (8 skills)
  { id: 'skill-programming', name: 'Programming', category: 'Tech', description: 'Write and understand code', status: 'verified', ring: 2 },
  { id: 'skill-finance', name: 'Finance', category: 'Business', description: 'Budgeting and financial planning', status: 'evidenced', ring: 2 },
  { id: 'skill-diagnostics', name: 'Diagnostics', category: 'Medicine', description: 'Identifying medical conditions', status: 'locked', ring: 2 },
  { id: 'skill-ux-design', name: 'UX Design', category: 'Creative', description: 'User experience and interfaces', status: 'declared', ring: 2 },
  { id: 'skill-data-analysis', name: 'Data Analysis', category: 'Sciences', description: 'Statistical methods and insights', status: 'verified', ring: 2 },
  { id: 'skill-curriculum-design', name: 'Curriculum Design', category: 'Education', description: 'Structured learning paths', status: 'locked', ring: 2 },
  { id: 'skill-system-design', name: 'System Design', category: 'Tech', description: 'Architecture and scalability', status: 'evidenced', ring: 2 },
  { id: 'skill-marketing', name: 'Marketing', category: 'Business', description: 'Promote products and services', status: 'declared', ring: 2 },

  // Ring 3 - Outer ring (8 advanced skills)
  { id: 'skill-ml-engineering', name: 'ML Engineering', category: 'Tech', description: 'Machine learning systems', status: 'verified', ring: 3 },
  { id: 'skill-strategy', name: 'Strategy', category: 'Business', description: 'Long-term planning and vision', status: 'locked', ring: 3 },
  { id: 'skill-surgery', name: 'Surgery', category: 'Medicine', description: 'Surgical procedures and techniques', status: 'locked', ring: 3 },
  { id: 'skill-3d-modeling', name: '3D Modeling', category: 'Creative', description: 'Create 3D assets and scenes', status: 'declared', ring: 3 },
  { id: 'skill-research', name: 'Research', category: 'Sciences', description: 'Advanced research methodologies', status: 'evidenced', ring: 3 },
  { id: 'skill-mentorship', name: 'Mentorship', category: 'Education', description: 'Guide and develop others', status: 'verified', ring: 3 },
  { id: 'skill-cloud-arch', name: 'Cloud Architecture', category: 'Tech', description: 'Distributed cloud systems', status: 'locked', ring: 3 },
  { id: 'skill-entrepreneurship', name: 'Entrepreneurship', category: 'Business', description: 'Build and scale ventures', status: 'declared', ring: 3 },
];

export const JOBS: Job[] = [
  {
    id: 'job-software-engineer',
    title: 'Software Engineer',
    description: 'Build scalable software systems',
    requiredSkillIds: ['skill-programming', 'skill-system-design', 'skill-critical-thinking', 'skill-problem-solving'],
    category: 'Tech',
  },
  {
    id: 'job-product-manager',
    title: 'Product Manager',
    description: 'Lead product strategy and execution',
    requiredSkillIds: ['skill-communication', 'skill-leadership', 'skill-marketing', 'skill-strategy'],
    category: 'Business',
  },
  {
    id: 'job-physician',
    title: 'Physician',
    description: 'Diagnose and treat patients',
    requiredSkillIds: ['skill-anatomy-basics', 'skill-diagnostics', 'skill-surgery', 'skill-scientific-method'],
    category: 'Medicine',
  },
  {
    id: 'job-creative-director',
    title: 'Creative Director',
    description: 'Lead creative vision and teams',
    requiredSkillIds: ['skill-design-principles', 'skill-ux-design', 'skill-3d-modeling', 'skill-communication'],
    category: 'Creative',
  },
  {
    id: 'job-data-scientist',
    title: 'Data Scientist',
    description: 'Extract insights from data',
    requiredSkillIds: ['skill-data-analysis', 'skill-research', 'skill-ml-engineering', 'skill-programming'],
    category: 'Sciences',
  },
  {
    id: 'job-instructor',
    title: 'Lead Instructor',
    description: 'Design and deliver education',
    requiredSkillIds: ['skill-pedagogy', 'skill-curriculum-design', 'skill-mentorship', 'skill-communication'],
    category: 'Education',
  },
];
