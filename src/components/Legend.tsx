import { CheckCircle, Eye, FileText, Lock } from 'lucide-react';
import { CATEGORY_COLORS, type SkillCategory } from '../data/mockData';

interface LegendProps {
  activeFilter: SkillCategory | 'All';
  onFilterChange: (filter: SkillCategory | 'All') => void;
}

export default function Legend({ activeFilter, onFilterChange }: LegendProps) {
  const statusItems = [
    { icon: Lock, label: 'Locked', color: 'text-gray-500' },
    { icon: FileText, label: 'Declared', color: 'text-green-400' },
    { icon: Eye, label: 'Evidenced', color: 'text-green-300' },
    { icon: CheckCircle, label: 'Verified', color: 'text-yellow-400' },
  ];

  const categories: (SkillCategory | 'All')[] = ['All', 'Foundation', 'Tech', 'Business', 'Medicine', 'Creative', 'Sciences', 'Education'];

  return (
    <div className="absolute bottom-6 left-6 z-10 bg-[#111827]/90 border border-[#374151] rounded-2xl p-4 backdrop-blur-sm">
      <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-3 font-semibold">Legend</p>

      <div className="space-y-1.5 mb-4">
        {statusItems.map(item => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex items-center gap-2">
              <Icon size={12} className={item.color} />
              <span className={`text-xs ${item.color}`}>{item.label}</span>
            </div>
          );
        })}
      </div>

      <div className="border-t border-[#374151] pt-3">
        <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 font-semibold">Categories</p>
        <div className="space-y-1.5">
          {categories.filter(c => c !== 'All').map(cat => (
            <div key={cat} className="flex items-center gap-2">
              <div 
                className="w-2.5 h-2.5 rounded-full" 
                style={{ 
                  background: cat === 'All' ? '#ffffff' : CATEGORY_COLORS[cat as SkillCategory], 
                  boxShadow: cat !== 'All' ? `0 0 6px ${CATEGORY_COLORS[cat as SkillCategory]}` : undefined 
                }} 
              />
              <span className="text-xs text-gray-400">{cat}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
