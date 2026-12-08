import React, { useState } from 'react';
import { X, Play, Link, ExternalLink, Loader2, Info, Flame, Sparkles, CheckCircle2 } from 'lucide-react';
import { GAME_TYPES } from '../utils/constants';

export default function GameLauncher({ game, activeLive, onClose, onLaunch, onLink }) {
  const [status, setStatus] = useState('idle');
  const [linkToLive, setLinkToLive] = useState(true);
  const typeConfig = GAME_TYPES[game.game_type] || GAME_TYPES.desktop;

  const handleLaunchMode = async (mode = 'live') => {
    setStatus('launching');
    
    if (activeLive && linkToLive && onLink) {
      await onLink(activeLive.id, game.id);
    }
    
    try {
      let finalPath = game.url_or_path;
      if (game.game_type === 'interactive') {
        const sep = finalPath.includes('?') ? '&' : '?';
        finalPath = `${finalPath}${sep}modo=${mode}`;
      }

      // Se for caminho Windows local com query params, normaliza para URL file:///
      if (finalPath.includes('?') && !finalPath.startsWith('http://') && !finalPath.startsWith('https://') && !finalPath.startsWith('file://')) {
        const [filePath, query] = finalPath.split('?');
        const normalized = filePath.replace(/\\/g, '/').replace(/^\/+/, '');
        finalPath = `file:///${encodeURI(normalized)}?${query}`;
      }

      if (onLaunch) await onLaunch(finalPath);
      setStatus('running');
      setTimeout(() => onClose(), 2500);
    } catch (error) {
      console.error("Erro ao lançar jogo:", error);
      setStatus('idle');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-[#1E293B] border border-[#2D3748] rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in">
        <div className="flex items-center justify-between p-4 border-b border-[#2D3748] bg-[#1A1A2E]">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <Play size={18} className="text-[#8B5CF6]" /> Lançador de Jogo
          </h2>
          <button onClick={onClose} className="text-[#94A3B8] hover:text-white p-1 rounded transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-20 h-20 bg-[#1A1A2E] border border-[#2D3748] rounded-lg flex items-center justify-center shrink-0">
              {game.thumbnail ? (
                <img src={game.thumbnail} alt={game.name} className="w-full h-full object-cover rounded-lg" />
              ) : game.game_type === 'interactive' ? (
                <Flame size={34} style={{ color: typeConfig.color }} />
              ) : (
                <Play size={32} style={{ color: typeConfig.color }} />
              )}
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">{game.name}</h3>
              <div 
                className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase border mb-2"
                style={{ backgroundColor: `${typeConfig.color}20`, color: typeConfig.color, borderColor: `${typeConfig.color}40` }}
              >
                {typeConfig.label}
              </div>
              <p className="text-sm text-[#94A3B8] line-clamp-2">{game.description}</p>
            </div>
          </div>

          <div className="bg-[#1A1A2E] rounded-lg p-4 mb-6 border border-[#2D3748]">
            <h4 className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Info size={14} /> Detalhes do Jogo
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Tipo:</span>
                <span className="text-[#cbd5e1] font-medium">{typeConfig.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Caminho/URL:</span>
                <span className="text-[#cbd5e1] truncate max-w-[250px]" title={game.url_or_path}>{game.url_or_path || 'Não especificado'}</span>
              </div>
              {game.notes && (
                <div className="pt-2 border-t border-[#2D3748]/60 text-xs text-[#94A3B8]">
                  {game.notes}
                </div>
              )}
            </div>
          </div>

          {activeLive && (
            <label className="flex items-center gap-3 p-3 rounded-lg border border-[#2D3748] bg-[#1A1A2E]/50 cursor-pointer hover:bg-[#2D3748]/30 transition-colors mb-6">
              <input 
                type="checkbox" checked={linkToLive} onChange={(e) => setLinkToLive(e.target.checked)}
                className="w-4 h-4 rounded border-[#4A5568] text-[#8B5CF6] bg-[#1A1A2E]"
              />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-white flex items-center gap-2">
                  <Link size={14} /> Vincular à Live Atual
                </span>
                <span className="text-xs text-[#94A3B8] truncate max-w-[300px]">{activeLive.title}</span>
              </div>
            </label>
          )}

          {/* Botões de Ação com Suporte aos 2 Modos: Play Ao Vivo vs Play Demo */}
          {game.game_type === 'interactive' ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => handleLaunchMode('live')} 
                  disabled={status !== 'idle'}
                  className={`py-3 px-3 rounded-xl font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition-all ${
                    status === 'running' 
                      ? 'bg-[#10B981] text-white' 
                      : 'bg-[#10B981] hover:bg-[#059669] text-white shadow-lg shadow-[#10B981]/25 border border-[#10B981]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-sm">
                    <Play size={16} fill="currentColor" /> Play Ao Vivo
                  </div>
                  <span className="text-[10px] font-normal opacity-90">Conectado à live (100% preciso)</span>
                </button>

                <button 
                  onClick={() => handleLaunchMode('demo')} 
                  disabled={status !== 'idle'}
                  className="py-3 px-3 rounded-xl font-bold text-xs flex flex-col items-center justify-center gap-1.5 bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 text-[#FBBF24] border border-[#F59E0B]/40 transition-all shadow-lg shadow-[#F59E0B]/10"
                >
                  <div className="flex items-center gap-1.5 text-sm">
                    <Sparkles size={16} /> Play Demo (Testes)
                  </div>
                  <span className="text-[10px] font-normal opacity-90">Simular doações e leaderboard</span>
                </button>
              </div>

              <button 
                onClick={onClose} 
                disabled={status !== 'idle'} 
                className="w-full py-2 bg-[#2D3748] text-[#94A3B8] hover:text-white rounded-lg transition-colors font-medium text-xs"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <div className="flex gap-3">
              <button 
                onClick={onClose} 
                disabled={status !== 'idle'} 
                className="flex-1 px-4 py-2.5 bg-[#2D3748] text-[#F1F5F9] rounded-lg hover:bg-[#4A5568] transition-colors font-medium"
              >
                Cancelar
              </button>
              <button 
                onClick={() => handleLaunchMode('live')} 
                disabled={status !== 'idle'}
                className={`flex-[2] px-4 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors ${
                  status === 'running' ? 'bg-[#10B981] text-white' : 'bg-[#8B5CF6] hover:bg-[#7C3AED] text-white'
                }`}
              >
                {status === 'idle' && <><Play size={18} fill="currentColor" /> Iniciar Jogo</>}
                {status === 'launching' && <><Loader2 size={18} className="animate-spin" /> Lançando...</>}
                {status === 'running' && <><CheckCircle2 size={18} /> Iniciado com Sucesso</>}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
