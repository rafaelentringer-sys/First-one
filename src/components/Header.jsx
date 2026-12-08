import React from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, Eye, Gift, DollarSign, Wifi } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatNumber, formatCurrency } from '../utils/formatters';

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/lives': 'Gerenciar Lives',
  '/history': 'Histórico',
  '/games': 'Jogos Interativos',
  '/goals': 'Metas',
  '/settings': 'Configurações'
};

export default function Header() {
  const { state, realtimeData, isConnected } = useApp();
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'LiveStream Hub';
  const hasActiveLive = (state.lives || []).some(l => l.status === 'active');
  const notificationCount = (state.notifications || []).length;

  return (
    <header className="h-16 bg-[#1A1A2E] border-b border-[#2D3748] flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold text-[#F1F5F9]">{title}</h1>
        
        {/* Badge Ao Vivo com dados em tempo real */}
        {isConnected ? (
          <div className="flex items-center gap-3 bg-[#10B981]/10 px-3 py-1.5 rounded-full border border-[#10B981]/30 animate-pulse">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]"></span>
            <span className="text-xs font-bold text-[#10B981] flex items-center gap-1.5">
              <Wifi size={13} /> AO VIVO: @{realtimeData.username || 'tiktok'}
            </span>
            <div className="h-3 w-px bg-[#10B981]/30" />
            <span className="text-xs font-medium text-[#F1F5F9] flex items-center gap-1">
              <Eye size={12} className="text-[#3B82F6]" /> {formatNumber(realtimeData.viewers || 0)}
            </span>
            <span className="text-xs font-medium text-[#F1F5F9] flex items-center gap-1">
              <Gift size={12} className="text-[#EC4899]" /> {formatNumber(realtimeData.totalGifts || 0)}
            </span>
          </div>
        ) : hasActiveLive ? (
          <div className="flex items-center gap-2 bg-[#10B981]/10 px-2.5 py-1 rounded-full border border-[#10B981]/20">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
            <span className="text-xs font-medium text-[#10B981]">Live Ativa no Hub</span>
          </div>
        ) : null}
      </div>

      <div className="flex items-center gap-3">
        {isConnected && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg bg-[#0F0F1A] border border-[#2D3748] text-xs">
            <DollarSign size={13} className="text-[#10B981]" />
            <span className="text-[#94A3B8]">Receita Live:</span>
            <span className="font-bold text-[#10B981]">{formatCurrency(realtimeData.totalGiftValue || 0)}</span>
          </div>
        )}

        <button className="relative p-2 text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#2D3748] rounded-full transition-colors">
          <Bell size={20} />
          {notificationCount > 0 && (
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#FF0050] rounded-full border-2 border-[#1A1A2E]"></span>
          )}
        </button>
      </div>
    </header>
  );
}
