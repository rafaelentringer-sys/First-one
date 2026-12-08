import React from 'react';
import * as LucideIcons from 'lucide-react';

export default function MetricCard({ icon, label, value, trend, color = '#8B5CF6' }) {
  // Accept both component and string
  const Icon = typeof icon === 'string' ? (LucideIcons[icon] || LucideIcons.Activity) : icon;
  const isPositive = trend && trend.toString().startsWith('+');
  const isNegative = trend && trend.toString().startsWith('-');

  return (
    <div className="bg-[#1E293B] border border-[#2D3748] rounded-xl p-5 hover:border-[#4A5568] transition-all duration-300 group">
      <div className="flex items-center justify-between mb-4">
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
          style={{ backgroundColor: `${color}15`, color: color }}
        >
          <Icon size={24} />
        </div>
        {trend && (
          <div className={`text-xs font-medium px-2 py-1 rounded-full ${
            isPositive ? 'bg-[#10B981]/10 text-[#10B981]' : 
            isNegative ? 'bg-[#FF0050]/10 text-[#FF0050]' : 
            'bg-[#64748B]/10 text-[#94A3B8]'
          }`}>
            {trend}
          </div>
        )}
      </div>
      <div>
        <h4 className="text-sm font-medium text-[#94A3B8] mb-1">{label}</h4>
        <div className="text-2xl font-bold text-white tracking-tight">{value}</div>
      </div>
    </div>
  );
}
