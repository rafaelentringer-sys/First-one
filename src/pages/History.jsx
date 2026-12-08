import React from 'react';
import { useLiveData } from '../hooks/useLiveData';
import { useApp } from '../context/AppContext';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Eye, Gift, Users, Wifi, DollarSign } from 'lucide-react';
import { formatNumber, formatCurrency, formatDate, formatDuration } from '../utils/formatters';
import { PLATFORMS } from '../utils/constants';

const History = () => {
  const { history, lives } = useLiveData();
  const { isConnected, realtimeData } = useApp();
  
  const allLives = (lives || []).filter(l => l.status === 'ended');
  const chartData = allLives.slice(-10).map(live => ({
    name: live.title?.substring(0, 15) || 'Live',
    views: live.views || 0,
    gifts: live.total_gifts || 0,
    peak: live.peak_viewers || 0
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold text-[#F1F5F9] flex items-center gap-3">
          <TrendingUp className="text-[#8B5CF6]" /> Histórico de Lives
        </h1>
        {isConnected && (
          <span className="flex items-center gap-2 bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/30 px-3 py-1.5 rounded-full text-xs font-bold animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            Live em Andamento: @{realtimeData.username || 'tiktok'}
          </span>
        )}
      </div>

      {/* Card da Sessão ao Vivo em Tempo Real */}
      {isConnected && (
        <div className="bg-[#1E293B] border border-[#10B981]/40 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2 uppercase tracking-wider">
              <Wifi size={15} className="text-[#10B981]" /> Sessão Atual (Tempo Real)
            </h2>
            <span className="text-xs text-[#10B981] font-bold">Transmitindo Agora</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-3 bg-[#0F0F1A] rounded-lg border border-[#2D3748]">
              <span className="text-xs text-[#94A3B8]">Viewers Atuais</span>
              <p className="text-xl font-bold text-[#10B981] mt-0.5">{formatNumber(realtimeData.viewers || 0)}</p>
            </div>
            <div className="p-3 bg-[#0F0F1A] rounded-lg border border-[#2D3748]">
              <span className="text-xs text-[#94A3B8]">Pico de Audiência</span>
              <p className="text-xl font-bold text-[#3B82F6] mt-0.5">{formatNumber(realtimeData.peakViewers || 0)}</p>
            </div>
            <div className="p-3 bg-[#0F0F1A] rounded-lg border border-[#2D3748]">
              <span className="text-xs text-[#94A3B8]">Presentes na Sessão</span>
              <p className="text-xl font-bold text-[#EC4899] mt-0.5">{formatNumber(realtimeData.totalGifts || 0)}</p>
            </div>
            <div className="p-3 bg-[#0F0F1A] rounded-lg border border-[#2D3748]">
              <span className="text-xs text-[#94A3B8]">Valor Acumulado</span>
              <p className="text-xl font-bold text-[#F59E0B] mt-0.5">{formatCurrency(realtimeData.totalGiftValue || 0)}</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Views Chart */}
        <div className="bg-[#1E293B] border border-[#2D3748] rounded-xl p-4">
          <h2 className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider mb-4 flex items-center gap-2">
            <Eye size={16} /> Views por Live
          </h2>
          <div className="h-64">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" vertical={false} />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={formatNumber} />
                  <Tooltip contentStyle={{ backgroundColor: '#1A1A2E', borderColor: '#2D3748', borderRadius: '8px' }} itemStyle={{ color: '#8B5CF6' }} />
                  <Area type="monotone" dataKey="views" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#viewsGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-[#94A3B8] text-sm">Nenhum dado disponível</div>
            )}
          </div>
        </div>

        {/* Gifts Chart */}
        <div className="bg-[#1E293B] border border-[#2D3748] rounded-xl p-4">
          <h2 className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider mb-4 flex items-center gap-2">
            <Gift size={16} /> Presentes por Live
          </h2>
          <div className="h-64">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" vertical={false} />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#1A1A2E', borderColor: '#2D3748', borderRadius: '8px' }} />
                  <Bar dataKey="gifts" fill="#EC4899" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-[#94A3B8] text-sm">Nenhum dado disponível</div>
            )}
          </div>
        </div>
      </div>

      {/* Lives Table */}
      <div className="bg-[#1E293B] border border-[#2D3748] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#2D3748]">
          <h2 className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider">Todas as Lives</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#2D3748]">
                <th className="text-left text-xs font-medium text-[#64748B] px-4 py-3">Título</th>
                <th className="text-left text-xs font-medium text-[#64748B] px-4 py-3">Plataforma</th>
                <th className="text-right text-xs font-medium text-[#64748B] px-4 py-3">Views</th>
                <th className="text-right text-xs font-medium text-[#64748B] px-4 py-3">Presentes</th>
                <th className="text-right text-xs font-medium text-[#64748B] px-4 py-3">Pico</th>
                <th className="text-right text-xs font-medium text-[#64748B] px-4 py-3">Valor</th>
                <th className="text-right text-xs font-medium text-[#64748B] px-4 py-3">Duração</th>
              </tr>
            </thead>
            <tbody>
              {allLives.length > 0 ? allLives.map(live => (
                <tr key={live.id} className="border-b border-[#2D3748]/50 hover:bg-[#2D3748]/20 transition-colors">
                  <td className="px-4 py-3 text-sm text-white font-medium truncate max-w-[200px]">{live.title}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-bold px-2 py-1 rounded" style={{ backgroundColor: `${(PLATFORMS[live.platform] || PLATFORMS.tiktok).color}20`, color: (PLATFORMS[live.platform] || PLATFORMS.tiktok).color }}>
                      {(PLATFORMS[live.platform] || PLATFORMS.tiktok).name}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-right text-[#F1F5F9]">{formatNumber(live.views || 0)}</td>
                  <td className="px-4 py-3 text-sm text-right text-[#F1F5F9]">{formatNumber(live.total_gifts || 0)}</td>
                  <td className="px-4 py-3 text-sm text-right text-[#F1F5F9]">{formatNumber(live.peak_viewers || 0)}</td>
                  <td className="px-4 py-3 text-sm text-right text-[#10B981]">{formatCurrency(live.gift_value || 0)}</td>
                  <td className="px-4 py-3 text-sm text-right text-[#94A3B8]">{live.started_at ? formatDuration(live.started_at, live.ended_at) : '-'}</td>
                </tr>
              )) : (
                <tr><td colSpan="7" className="text-center py-8 text-[#94A3B8]">Nenhuma live encerrada encontrada.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default History;
