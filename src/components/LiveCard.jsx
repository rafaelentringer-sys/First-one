import React from 'react';
import { Play, Square, Edit2, Trash2, Eye, Gift, Users, Clock, Music, Youtube } from 'lucide-react';
import { LIVE_STATUS, PLATFORMS } from '../utils/constants';
import { formatNumber, formatDuration, formatDate } from '../utils/formatters';

export default function LiveCard({ live, onEdit, onDelete, onToggleStatus }) {
  const platform = PLATFORMS[live.platform] || PLATFORMS.tiktok;
  const isTikTok = live.platform === 'tiktok';
  const status = LIVE_STATUS[live.status] || LIVE_STATUS.scheduled;
  const isActive = live.status === 'active';

  return (
    <div className="bg-[#1E293B] border border-[#2D3748] rounded-xl p-5 flex flex-col group hover:border-[#4A5568] transition-all">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
            style={{ backgroundColor: platform.color }}
          >
            {isTikTok ? <Music size={20} /> : <Youtube size={20} />}
          </div>
          <div>
            <h3 className="font-semibold text-white text-lg leading-tight line-clamp-1" title={live.title}>
              {live.title}
            </h3>
            <p className="text-sm text-[#94A3B8]">{formatDate(live.started_at || live.created_at)}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {live.isLiveRealtime && (
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40 flex items-center gap-1 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
              REAL-TIME
            </span>
          )}
          <div 
            className="px-2.5 py-1 text-xs font-medium rounded-full border flex items-center gap-1.5 shrink-0"
            style={{ 
              backgroundColor: `${status.color}15`, 
              color: status.color,
              borderColor: `${status.color}30`
            }}
          >
            {isActive && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: status.color }}></span>}
            {status.label}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-5 flex-1">
        <div className="flex flex-col">
          <span className="text-xs text-[#94A3B8] flex items-center gap-1.5 mb-1">
            <Eye size={14} className={live.isLiveRealtime ? "text-[#10B981]" : ""} /> {live.isLiveRealtime ? "Viewers Agora" : "Views"}
          </span>
          <span className={`text-xl font-bold ${live.isLiveRealtime ? "text-[#10B981]" : "text-white"}`}>{formatNumber(live.views || 0)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-[#94A3B8] flex items-center gap-1.5 mb-1">
            <Gift size={14} className={live.isLiveRealtime ? "text-[#EC4899]" : ""} /> Presentes
          </span>
          <span className={`text-xl font-bold ${live.isLiveRealtime ? "text-[#EC4899]" : "text-white"}`}>{formatNumber(live.total_gifts || 0)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-[#94A3B8] flex items-center gap-1.5 mb-1">
            <Users size={14} /> Pico
          </span>
          <span className="text-lg font-semibold text-white">{formatNumber(live.peak_viewers || 0)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-[#94A3B8] flex items-center gap-1.5 mb-1">
            <Clock size={14} /> Duração
          </span>
          <span className="text-lg font-semibold text-white">
            {live.started_at ? formatDuration(live.started_at, live.ended_at) : '-'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-4 border-t border-[#2D3748] mt-auto">
        {onToggleStatus && (
          <button 
            onClick={() => onToggleStatus()}
            className={`flex-1 py-2 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-colors ${
              isActive 
                ? 'bg-[#2D3748] text-white hover:bg-[#FF0050]/20 hover:text-[#FF0050]' 
                : 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED]'
            }`}
          >
            {isActive ? (
              <><Square size={16} /> Encerrar</>
            ) : (
              <><Play size={16} fill="currentColor" /> Iniciar</>
            )}
          </button>
        )}
        {onEdit && (
          <button 
            onClick={() => onEdit()}
            className="p-2 text-[#94A3B8] hover:text-white hover:bg-[#2D3748] rounded-lg transition-colors"
            title="Editar"
          >
            <Edit2 size={18} />
          </button>
        )}
        {onDelete && (
          <button 
            onClick={() => onDelete()}
            className="p-2 text-[#94A3B8] hover:text-[#FF0050] hover:bg-[#FF0050]/10 rounded-lg transition-colors"
            title="Excluir"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
