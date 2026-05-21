export type SkillStatus = 'locked' | 'self-declared' | 'evidenced' | 'verified';
export type SkillCategory =
  | 'Tech'
  | 'Business'
  | 'Communication'
  | 'Creative'
  | 'Operations'
  | 'Finance and Accounting'
  | 'Product Management'
  | 'Data and Analytics'
  | 'People and Culture'
  | 'Legal and Compliance'
  | 'Healthcare and Life Sciences'
  | 'Education and Training';

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  description: string;
  status: SkillStatus;
  level: number; // 1-3 for tree depth
  prerequisiteIds?: string[];
}

export function arePrerequisitesMet(skill: Skill, allSkills: Skill[]): boolean {
  if (!skill.prerequisiteIds?.length) return true;
  return skill.prerequisiteIds.every(
    id => allSkills.find(s => s.id === id)?.status === 'verified',
  );
}

export function getUnmetPrerequisites(skill: Skill, allSkills: Skill[]): Skill[] {
  if (!skill.prerequisiteIds?.length) return [];
  return skill.prerequisiteIds
    .map(id => allSkills.find(s => s.id === id))
    .filter((s): s is Skill => !!s && s.status !== 'verified');
}

export interface Job {
  id: string;
  title: string;
  description: string;
  requiredSkillIds: string[];
  isUnlocked?: boolean;
}

export const SKILLS: Skill[] = [
  // Tech — digital economy backbone across SG, MY, ID, VN, PH
  { id: 'skill-react', name: 'React', category: 'Tech', description: 'Build component-based web UIs for regional product teams', status: 'verified', level: 1 },
  { id: 'skill-typescript', name: 'TypeScript', category: 'Tech', description: 'Ship type-safe frontends for scalable ASEAN SaaS products', status: 'evidenced', level: 1 },
  { id: 'skill-nodejs', name: 'Node.js', category: 'Tech', description: 'Develop APIs and services for high-traffic regional platforms', status: 'self-declared', level: 2, prerequisiteIds: ['skill-react', 'skill-typescript'] },
  { id: 'skill-sql', name: 'SQL & Databases', category: 'Tech', description: 'Query and model data for analytics and transactional systems', status: 'verified', level: 2, prerequisiteIds: ['skill-typescript', 'skill-react'] },
  { id: 'skill-python', name: 'Python Automation', category: 'Tech', description: 'Automate reporting pipelines and data tasks common in SEA ops teams', status: 'locked', level: 2, prerequisiteIds: ['skill-sql', 'skill-nodejs'] },
  { id: 'skill-api-design', name: 'REST API Design', category: 'Tech', description: 'Design reliable APIs for mobile-first and super-app integrations', status: 'locked', level: 3, prerequisiteIds: ['skill-nodejs', 'skill-python'] },

  // Business — growth, PM, and analyst roles
  { id: 'skill-agile', name: 'Agile & Scrum', category: 'Business', description: 'Run sprints with distributed teams across time zones', status: 'evidenced', level: 1 },
  { id: 'skill-analytics', name: 'Data Analytics', category: 'Business', description: 'Turn user and revenue data into decisions for regional markets', status: 'verified', level: 1 },
  { id: 'skill-product', name: 'Product Thinking', category: 'Business', description: 'Prioritise features for diverse SEA user behaviours and price points', status: 'self-declared', level: 2, prerequisiteIds: ['skill-agile', 'skill-analytics'] },
  { id: 'skill-market-research', name: 'Market Research', category: 'Business', description: 'Validate demand across markets like Indonesia, Thailand, and Vietnam', status: 'locked', level: 2, prerequisiteIds: ['skill-analytics', 'skill-agile'] },
  { id: 'skill-business-case', name: 'Business Case Writing', category: 'Business', description: 'Build ROI cases for stakeholders and regional expansion plans', status: 'locked', level: 2, prerequisiteIds: ['skill-analytics', 'skill-presentation'] },
  { id: 'skill-finance', name: 'Financial Literacy', category: 'Business', description: 'Read P&L, unit economics, and budgeting for SEA startup contexts', status: 'locked', level: 3, prerequisiteIds: ['skill-business-case', 'skill-market-research'] },

  // Communication — multilingual, remote, cross-cultural workplaces
  { id: 'skill-writing', name: 'Business Writing', category: 'Communication', description: 'Write clear emails, specs, and docs in English for global clients', status: 'verified', level: 1 },
  { id: 'skill-presentation', name: 'Presentation Skills', category: 'Communication', description: 'Pitch ideas to leadership, investors, and regional partners', status: 'evidenced', level: 1 },
  { id: 'skill-stakeholder', name: 'Stakeholder Management', category: 'Communication', description: 'Align product, engineering, and business across matrixed orgs', status: 'self-declared', level: 2, prerequisiteIds: ['skill-writing', 'skill-presentation'] },
  { id: 'skill-negotiation', name: 'Negotiation', category: 'Communication', description: 'Close vendor deals and salary discussions in competitive markets', status: 'locked', level: 2, prerequisiteIds: ['skill-presentation', 'skill-stakeholder'] },
  { id: 'skill-cross-cultural', name: 'Cross-Cultural Communication', category: 'Communication', description: 'Collaborate respectfully across ASEAN languages and work styles', status: 'locked', level: 2, prerequisiteIds: ['skill-writing', 'skill-presentation'] },
  { id: 'skill-executive-comms', name: 'Executive Communication', category: 'Communication', description: 'Distil complex updates into concise leadership briefings', status: 'locked', level: 3, prerequisiteIds: ['skill-stakeholder', 'skill-cross-cultural'] },

  // Creative — UX, content, and brand in mobile-first markets
  { id: 'skill-ui-design', name: 'UI Design Principles', category: 'Creative', description: 'Design accessible interfaces for varied devices and literacy levels', status: 'verified', level: 1 },
  { id: 'skill-figma', name: 'Figma & Prototyping', category: 'Creative', description: 'Prototype flows fast for user testing in regional markets', status: 'evidenced', level: 1 },
  { id: 'skill-user-research', name: 'User Research', category: 'Creative', description: 'Run interviews and usability tests with local user segments', status: 'self-declared', level: 2, prerequisiteIds: ['skill-ui-design', 'skill-figma'] },
  { id: 'skill-visual-story', name: 'Visual Storytelling', category: 'Creative', description: 'Communicate ideas through visuals for social and product surfaces', status: 'locked', level: 2, prerequisiteIds: ['skill-figma', 'skill-ui-design'] },
  { id: 'skill-content-writing', name: 'Content Writing', category: 'Creative', description: 'Write engaging copy for blogs, ads, and product microcopy', status: 'locked', level: 2, prerequisiteIds: ['skill-writing', 'skill-figma'] },
  { id: 'skill-brand', name: 'Brand Strategy', category: 'Creative', description: 'Shape consistent brand voice across SEA campaigns and touchpoints', status: 'locked', level: 3, prerequisiteIds: ['skill-visual-story', 'skill-content-writing'] },

  // Operations — logistics, e-commerce, and BPO-heavy economies
  { id: 'skill-process', name: 'Process Mapping', category: 'Operations', description: 'Document workflows for ops teams scaling across warehouses and hubs', status: 'verified', level: 1 },
  { id: 'skill-supply-chain', name: 'Supply Chain Basics', category: 'Operations', description: 'Understand inventory, fulfilment, and last-mile in ASEAN trade lanes', status: 'evidenced', level: 1 },
  { id: 'skill-vendor', name: 'Vendor Management', category: 'Operations', description: 'Manage third-party partners, SLAs, and regional supplier networks', status: 'self-declared', level: 2, prerequisiteIds: ['skill-process', 'skill-supply-chain'] },
  { id: 'skill-lean', name: 'Lean Operations', category: 'Operations', description: 'Eliminate waste in high-volume transactional operations', status: 'locked', level: 2, prerequisiteIds: ['skill-process', 'skill-supply-chain'] },
  { id: 'skill-logistics', name: 'Logistics & Fulfilment', category: 'Operations', description: 'Coordinate shipping, customs, and COD-heavy e-commerce flows', status: 'locked', level: 2, prerequisiteIds: ['skill-supply-chain', 'skill-vendor'] },
  { id: 'skill-qa', name: 'Quality Assurance', category: 'Operations', description: 'Define QA standards for customer-facing ops and service delivery', status: 'locked', level: 3, prerequisiteIds: ['skill-lean', 'skill-logistics'] },

  // Finance and Accounting — regional hubs, fintech, and cross-border reporting
  { id: 'skill-fin-modeling', name: 'Financial Modeling', category: 'Finance and Accounting', description: 'Build forecasts and valuation models for SEA growth and M&A deals', status: 'verified', level: 1 },
  { id: 'skill-risk-mgmt', name: 'Risk Management', category: 'Finance and Accounting', description: 'Assess credit, market, and operational risk in volatile regional markets', status: 'evidenced', level: 1 },
  { id: 'skill-reg-compliance-fin', name: 'Regulatory Compliance', category: 'Finance and Accounting', description: 'Navigate MAS, OJK, BSP, and local filing rules for regulated entities', status: 'self-declared', level: 2, prerequisiteIds: ['skill-fin-modeling', 'skill-risk-mgmt'] },
  { id: 'skill-corp-finance', name: 'Corporate Finance', category: 'Finance and Accounting', description: 'Manage capital structure, treasury, and funding for regional subsidiaries', status: 'locked', level: 2, prerequisiteIds: ['skill-fin-modeling', 'skill-risk-mgmt'] },
  { id: 'skill-tax-planning', name: 'Tax Planning', category: 'Finance and Accounting', description: 'Optimise tax across ASEAN transfer pricing and incentive regimes', status: 'locked', level: 3, prerequisiteIds: ['skill-corp-finance', 'skill-reg-compliance-fin'] },

  // Product Management — discovery and delivery for regional product orgs
  { id: 'skill-plm', name: 'Product Lifecycle Management', category: 'Product Management', description: 'Guide products from discovery through sunset in multi-market portfolios', status: 'evidenced', level: 1, prerequisiteIds: ['skill-agile'] },
  { id: 'skill-roadmap', name: 'Roadmap Planning', category: 'Product Management', description: 'Prioritise releases against capacity and regional go-live timelines', status: 'verified', level: 1 },
  { id: 'skill-user-stories', name: 'User Story Writing', category: 'Product Management', description: 'Define acceptance criteria for squads shipping bilingual products', status: 'self-declared', level: 2, prerequisiteIds: ['skill-plm', 'skill-roadmap'] },
  { id: 'skill-stakeholder-align', name: 'Stakeholder Alignment', category: 'Product Management', description: 'Secure buy-in from commercial, legal, and engineering leaders', status: 'locked', level: 2, prerequisiteIds: ['skill-plm', 'skill-roadmap'] },
  { id: 'skill-gtm', name: 'Go-to-Market Strategy', category: 'Product Management', description: 'Launch features across price-sensitive and platform-diverse markets', status: 'locked', level: 3, prerequisiteIds: ['skill-stakeholder-align', 'skill-roadmap'] },

  // Data and Analytics — insight teams powering SEA digital economies
  { id: 'skill-sql-query', name: 'SQL Querying', category: 'Data and Analytics', description: 'Extract and join warehouse data for daily business reporting', status: 'verified', level: 1 },
  { id: 'skill-bi', name: 'Business Intelligence', category: 'Data and Analytics', description: 'Build dashboards executives use for regional performance reviews', status: 'evidenced', level: 1 },
  { id: 'skill-stat-model', name: 'Statistical Modeling', category: 'Data and Analytics', description: 'Apply regression and forecasting to noisy emerging-market data', status: 'self-declared', level: 2, prerequisiteIds: ['skill-sql-query', 'skill-bi'] },
  { id: 'skill-data-viz', name: 'Data Visualization', category: 'Data and Analytics', description: 'Present trends clearly for mixed technical and business audiences', status: 'locked', level: 2, prerequisiteIds: ['skill-bi', 'skill-sql-query'] },
  { id: 'skill-data-pipeline', name: 'Data Pipeline Building', category: 'Data and Analytics', description: 'Ingest and transform data from apps, ads, and offline retail channels', status: 'locked', level: 3, prerequisiteIds: ['skill-stat-model', 'skill-sql-query'] },

  // People and Culture — talent markets across diverse ASEAN workforces
  { id: 'skill-talent-acq', name: 'Talent Acquisition', category: 'People and Culture', description: 'Hire competitively across hubs like Singapore, Manila, and Bangkok', status: 'verified', level: 1 },
  { id: 'skill-perf-mgmt', name: 'Performance Management', category: 'People and Culture', description: 'Run reviews and goals aligned to local labour norms and unions', status: 'evidenced', level: 1 },
  { id: 'skill-employee-eng', name: 'Employee Engagement', category: 'People and Culture', description: 'Design programmes that retain hybrid and frontline teams', status: 'self-declared', level: 2, prerequisiteIds: ['skill-talent-acq', 'skill-perf-mgmt'] },
  { id: 'skill-org-dev', name: 'Organizational Development', category: 'People and Culture', description: 'Shape team structures during rapid regional scaling', status: 'locked', level: 2, prerequisiteIds: ['skill-perf-mgmt', 'skill-talent-acq'] },
  { id: 'skill-hr-analytics', name: 'HR Analytics', category: 'People and Culture', description: 'Track attrition, diversity, and workforce cost across entities', status: 'locked', level: 3, prerequisiteIds: ['skill-org-dev', 'skill-employee-eng'] },

  // Legal and Compliance — contracts and governance in multi-jurisdiction groups
  { id: 'skill-contract-draft', name: 'Contract Drafting', category: 'Legal and Compliance', description: 'Draft vendor and employment agreements under local law', status: 'evidenced', level: 1, prerequisiteIds: ['skill-legal-research'] },
  { id: 'skill-reg-frameworks', name: 'Regulatory Frameworks', category: 'Legal and Compliance', description: 'Interpret sector rules for fintech, health, and data businesses', status: 'verified', level: 1 },
  { id: 'skill-corp-governance', name: 'Corporate Governance', category: 'Legal and Compliance', description: 'Support board processes and subsidiary compliance in ASEAN groups', status: 'self-declared', level: 2, prerequisiteIds: ['skill-reg-frameworks', 'skill-contract-draft'] },
  { id: 'skill-ip', name: 'Intellectual Property', category: 'Legal and Compliance', description: 'Protect trademarks and software rights across regional filings', status: 'locked', level: 2, prerequisiteIds: ['skill-reg-frameworks', 'skill-corp-governance'] },
  { id: 'skill-legal-research', name: 'Legal Research', category: 'Legal and Compliance', description: 'Investigate precedents and guidance from multiple jurisdictions', status: 'locked', level: 3, prerequisiteIds: ['skill-reg-frameworks', 'skill-ip'] },

  // Healthcare and Life Sciences — hospitals, pharma, and health-tech growth
  { id: 'skill-clinical-ops', name: 'Clinical Operations', category: 'Healthcare and Life Sciences', description: 'Coordinate trials and site operations across public and private systems', status: 'verified', level: 1, prerequisiteIds: ['skill-med-terminology'] },
  { id: 'skill-med-terminology', name: 'Medical Terminology', category: 'Healthcare and Life Sciences', description: 'Use clinical language for records, coding, and patient communications', status: 'evidenced', level: 1 },
  { id: 'skill-health-admin', name: 'Healthcare Administration', category: 'Healthcare and Life Sciences', description: 'Manage clinics and hospital units under national insurance schemes', status: 'self-declared', level: 2, prerequisiteIds: ['skill-clinical-ops', 'skill-med-terminology'] },
  { id: 'skill-bioinformatics', name: 'Bioinformatics', category: 'Healthcare and Life Sciences', description: 'Analyse genomic and lab data for research and diagnostics teams', status: 'locked', level: 2, prerequisiteIds: ['skill-med-terminology', 'skill-health-admin'] },
  { id: 'skill-patient-data', name: 'Patient Data Management', category: 'Healthcare and Life Sciences', description: 'Handle PHI with PDPA and local health-data privacy requirements', status: 'locked', level: 3, prerequisiteIds: ['skill-bioinformatics', 'skill-health-admin'] },

  // Education and Training — upskilling workforces and edtech scale-up
  { id: 'skill-instructional-design', name: 'Instructional Design', category: 'Education and Training', description: 'Design modular courses for corporate and vocational learners', status: 'verified', level: 1 },
  { id: 'skill-curriculum-dev', name: 'Curriculum Development', category: 'Education and Training', description: 'Align learning outcomes with national skills frameworks and employers', status: 'evidenced', level: 1 },
  { id: 'skill-corp-training', name: 'Corporate Training', category: 'Education and Training', description: 'Deliver workshops for distributed teams in English and local languages', status: 'self-declared', level: 2, prerequisiteIds: ['skill-instructional-design', 'skill-curriculum-dev'] },
  { id: 'skill-lms', name: 'Learning Management Systems', category: 'Education and Training', description: 'Administer platforms used by enterprises and training providers', status: 'locked', level: 2, prerequisiteIds: ['skill-corp-training', 'skill-instructional-design'] },
  { id: 'skill-pedagogy', name: 'Pedagogy', category: 'Education and Training', description: 'Apply adult-learning principles to blended and mobile-first delivery', status: 'locked', level: 3, prerequisiteIds: ['skill-curriculum-dev', 'skill-lms'] },
];

export const JOBS: Job[] = [
  {
    id: 'job-full-stack',
    title: 'Full Stack Developer',
    description: 'Build end-to-end web products for regional startups and enterprises',
    requiredSkillIds: ['skill-react', 'skill-typescript', 'skill-nodejs', 'skill-sql', 'skill-api-design'],
  },
  {
    id: 'job-data-analyst',
    title: 'Data Analyst',
    description: 'Turn business data into insights for growth teams across Southeast Asia',
    requiredSkillIds: ['skill-sql', 'skill-analytics', 'skill-python', 'skill-market-research', 'skill-presentation'],
  },
  {
    id: 'job-product-manager',
    title: 'Product Manager',
    description: 'Own roadmap and delivery for mobile-first products in competitive SEA markets',
    requiredSkillIds: ['skill-agile', 'skill-product', 'skill-analytics', 'skill-stakeholder', 'skill-user-research', 'skill-presentation'],
  },
  {
    id: 'job-business-analyst',
    title: 'Business Analyst',
    description: 'Bridge business needs and technical solutions for digital transformation projects',
    requiredSkillIds: ['skill-agile', 'skill-analytics', 'skill-business-case', 'skill-process', 'skill-stakeholder'],
  },
  {
    id: 'job-ux-designer',
    title: 'UX Designer',
    description: 'Design intuitive experiences for diverse users across ASEAN markets',
    requiredSkillIds: ['skill-ui-design', 'skill-figma', 'skill-user-research', 'skill-visual-story', 'skill-presentation'],
  },
  {
    id: 'job-digital-marketer',
    title: 'Digital Marketer',
    description: 'Drive acquisition and engagement on social and performance channels in SEA',
    requiredSkillIds: ['skill-content-writing', 'skill-brand', 'skill-analytics', 'skill-market-research', 'skill-visual-story'],
  },
  {
    id: 'job-operations-executive',
    title: 'Operations Executive',
    description: 'Run day-to-day ops for e-commerce, logistics, or BPO organisations',
    requiredSkillIds: ['skill-process', 'skill-supply-chain', 'skill-vendor', 'skill-lean', 'skill-logistics'],
  },
  {
    id: 'job-content-strategist',
    title: 'Content Strategist',
    description: 'Plan and govern content across product, brand, and regional campaigns',
    requiredSkillIds: ['skill-content-writing', 'skill-brand', 'skill-writing', 'skill-user-research', 'skill-visual-story'],
  },
  {
    id: 'job-financial-analyst',
    title: 'Financial Analyst',
    description: 'Model performance and support investment decisions for regional entities',
    requiredSkillIds: ['skill-fin-modeling', 'skill-corp-finance', 'skill-analytics', 'skill-sql-query', 'skill-presentation'],
  },
  {
    id: 'job-compliance-officer-fin',
    title: 'Compliance Officer',
    description: 'Ensure financial and operational adherence to regulators across markets',
    requiredSkillIds: ['skill-reg-compliance-fin', 'skill-risk-mgmt', 'skill-reg-frameworks', 'skill-corp-governance', 'skill-business-case'],
  },
  {
    id: 'job-product-owner',
    title: 'Product Owner',
    description: 'Own backlog and delivery for squad-based product teams in ASEAN',
    requiredSkillIds: ['skill-plm', 'skill-user-stories', 'skill-agile', 'skill-stakeholder', 'skill-roadmap'],
  },
  {
    id: 'job-senior-product-manager',
    title: 'Senior Product Manager',
    description: 'Lead multi-market roadmaps and launches for high-growth products',
    requiredSkillIds: ['skill-roadmap', 'skill-gtm', 'skill-product', 'skill-stakeholder-align', 'skill-market-research', 'skill-presentation'],
  },
  {
    id: 'job-data-scientist',
    title: 'Data Scientist',
    description: 'Build predictive models for regional product and revenue teams',
    requiredSkillIds: ['skill-stat-model', 'skill-data-pipeline', 'skill-python', 'skill-sql-query', 'skill-sql'],
  },
  {
    id: 'job-bi-analyst',
    title: 'BI Analyst',
    description: 'Deliver self-serve analytics and executive dashboards for SEA leadership',
    requiredSkillIds: ['skill-bi', 'skill-data-viz', 'skill-sql-query', 'skill-analytics', 'skill-presentation'],
  },
  {
    id: 'job-hr-business-partner',
    title: 'HR Business Partner',
    description: 'Partner with leaders on talent strategy and workforce planning',
    requiredSkillIds: ['skill-talent-acq', 'skill-perf-mgmt', 'skill-org-dev', 'skill-cross-cultural', 'skill-hr-analytics'],
  },
  {
    id: 'job-talent-manager',
    title: 'Talent Manager',
    description: 'Run hiring pipelines and employer brand for competitive regional hubs',
    requiredSkillIds: ['skill-talent-acq', 'skill-employee-eng', 'skill-negotiation', 'skill-presentation', 'skill-writing'],
  },
  {
    id: 'job-legal-analyst',
    title: 'Legal Analyst',
    description: 'Support counsel on transactions, policies, and regulatory change',
    requiredSkillIds: ['skill-contract-draft', 'skill-legal-research', 'skill-reg-frameworks', 'skill-writing', 'skill-ip'],
  },
  {
    id: 'job-compliance-specialist',
    title: 'Compliance Specialist',
    description: 'Monitor controls and remediation across group subsidiaries',
    requiredSkillIds: ['skill-reg-frameworks', 'skill-reg-compliance-fin', 'skill-corp-governance', 'skill-risk-mgmt', 'skill-process'],
  },
  {
    id: 'job-healthcare-administrator',
    title: 'Healthcare Administrator',
    description: 'Oversee clinic or hospital operations under national health schemes',
    requiredSkillIds: ['skill-health-admin', 'skill-clinical-ops', 'skill-med-terminology', 'skill-process', 'skill-patient-data'],
  },
  {
    id: 'job-clinical-data-analyst',
    title: 'Clinical Data Analyst',
    description: 'Analyse trial and patient datasets for providers and health-tech firms',
    requiredSkillIds: ['skill-patient-data', 'skill-bioinformatics', 'skill-stat-model', 'skill-sql-query', 'skill-data-viz'],
  },
  {
    id: 'job-ld-specialist',
    title: 'Learning and Development Specialist',
    description: 'Design and roll out upskilling programmes for regional workforces',
    requiredSkillIds: ['skill-instructional-design', 'skill-corp-training', 'skill-lms', 'skill-presentation', 'skill-cross-cultural'],
  },
  {
    id: 'job-instructional-designer',
    title: 'Instructional Designer',
    description: 'Create blended learning experiences for enterprise and edtech clients',
    requiredSkillIds: ['skill-instructional-design', 'skill-curriculum-dev', 'skill-pedagogy', 'skill-user-research', 'skill-visual-story'],
  },
];
