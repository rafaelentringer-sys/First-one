import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

const TYPE_CONFIG = {
  success: { icon: CheckCircle2, color: '#10B981', bg: 'bg-[#10B981]/10', border: 'border-l-[#10B981]' },
  warning: { icon: AlertTriangle, color: '#F59E0B', bg: 'bg-[#F59E0B]/10', border: 'border-l-[#F59E0B]' },
  info: { icon: Info, color: '#3B82F6', bg: 'bg-[#3B82F6]/10', border: 'border-l-[#3B82F6]' },
  error: { icon: XCircle, color: '#FF0050', bg: 'bg-[#FF0050]/10', border: 'border-l-[#FF0050]' }
};

export default function AlertBanner({ type = 'info', message, onClose }) {
  const [isVisible, setIsVisible] = useState(true);
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.info;
  const Icon = config.icon;

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => { if (onClose) onClose(); }, 300);
  };

  return (
    <div className={`flex items-start gap-3 p-4 rounded-lg shadow-lg border-l-4 ${config.bg} ${config.border} bg-[#1E293B] border border-[#2D3748] transition-all duration-300 w-80 ${
      isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
    }`}>
      <Icon size={20} className="mt-0.5 shrink-0" style={{ color: config.color }} />
      <div className="flex-1 text-sm font-medium text-[#F1F5F9] leading-snug">{message}</div>
      <button onClick={handleClose} className="text-[#94A3B8] hover:text-white shrink-0 transition-colors">
        <X size={16} />
      </button>
    </div>
  );
}
