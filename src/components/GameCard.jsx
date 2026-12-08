import React from 'react';
import { Gamepad2, Play, Edit2, Trash2, Link, Link2Off, Monitor, Globe, ExternalLink, Flame } from 'lucide-react';
import { GAME_TYPES } from '../utils/constants';

export default function GameCard({ game, onLaunch, onEdit, onDelete, onLink, activeLive }) {
  const typeConfig = GAME_TYPES[game.game_type] || GAME_TYPES.desktop;
  
  const getIcon = () => {
    switch(game.game_type) {
      case 'interactive': return <Flame size={24} className="text-[#F59E0B]" />;
      case 'roblox': return <Gamepad2 size={24} />;
      case 'web': return <Globe size={24} />;
      case 'desktop': return <Monitor size={24} />;
      case 'link': return <ExternalLink size={24} />;
      default: return <Gamepad2 size={24} />;
    }
  };

  return (
    <div className="bg-[#1E293B] border border-[#2D3748] rounded-xl flex flex-col group overflow-hidden hover:border-[#4A5568] transition-all">
      <div className="relative h-32 bg-[#1A1A2E] flex items-center justify-center border-b border-[#2D3748]">
        {game.thumbnail ? (
          <img src={game.thumbnail} alt={game.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
        ) : (
          <div className="text-[#4A5568] group-hover:text-[#64748B] transition-colors scale-150">
            {getIcon()}
          </div>
        )}
        <div 
          className="absolute top-3 right-3 px-2 py-1 rounded text-[10px] font-bold tracking-wider uppercase border"
          style={{ 
            backgroundColor: `${typeConfig.color}20`, 
            color: typeConfig.color,
            borderColor: `${typeConfig.color}40`
          }}
        >
          {typeConfig.label}
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-lg font-semibold text-white mb-1 truncate" title={game.name}>{game.name}</h3>
        <p className="text-xs text-[#94A3B8] line-clamp-2 mb-4 h-8" title={game.description}>
          {game.description || "Nenhuma descrição fornecida."}
        </p>

        <div className="flex items-center gap-2 mt-auto">
          {onLaunch && (
            <button 
              onClick={() => onLaunch(game)}
              className="flex-1 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <Play size={16} fill="currentColor" /> Lançar
            </button>
          )}
          {onEdit && (
            <button 
              onClick={() => onEdit(game)}
              className="p-2 text-[#94A3B8] hover:text-white hover:bg-[#2D3748] rounded-lg transition-colors"
              title="Editar"
            >
              <Edit2 size={18} />
            </button>
          )}
          {onDelete && (
            <button 
              onClick={() => onDelete(game.id)}
              className="p-2 text-[#94A3B8] hover:text-[#FF0050] hover:bg-[#FF0050]/10 rounded-lg transition-colors"
              title="Excluir"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
