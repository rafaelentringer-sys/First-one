import React from 'react';
import { useLiveData } from '../hooks/useLiveData';
import { useApp } from '../context/AppContext';
import MetricCard from '../components/MetricCard';
import LiveCard from '../components/LiveCard';
import GiftRanking from '../components/GiftRanking';
import GameCard from '../components/GameCard';
import RealtimePanel from '../components/RealtimePanel';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Radio, Eye, Gift, DollarSign, Wifi } from 'lucide-react';
import { formatNumber, formatCurrency, formatDate } from '../utils/formatters';

const Dashboard = () => {
  const { stats, history, lives, games, isLoading } = useLiveData();
  const { realtimeData, connectionStatus, connect, disconnect, syncToDb, isConnected } = useApp();
  
  const chartData = (history || []).slice(-7).map(item => ({
    date: formatDate(item.ended_at || item.created_at),
    views: item.views || 0,
  }));

  const recentLives = (lives || []).slice(0, 5);
  const activeLive = (lives || []).find(l => l.status === 'active');

  const [topDonors, setTopDonors] = React.useState([]);

  React.useEffect(() => {
    if (window.electronAPI && window.electronAPI.getTopDonors) {
      window.electronAPI.getTopDonors(null, 10).then(data => {
        if (data) setTopDonors(data);
      }).catch(console.error);
    }
  }, [lives]);

  // Use realtime data for metrics when connected
  const displayStats = isConnected ? {
    totalLives: stats.totalLives || 0,
    totalViews: (stats.totalViews || 0) + (realtimeData.viewers || 0),
    totalGifts: (stats.totalGifts || 0) + (realtimeData.totalGifts || 0),
    totalGiftValue: (stats.totalGiftValue || 0) + (realtimeData.totalGiftValue || 0),
  } : stats;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8B5CF6]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#F1F5F9]">Dashboard</h1>
        {isConnected && (
          <div className="flex items-center gap-2 bg-[#10B981]/10 px-3 py-1.5 rounded-full border border-[#10B981]/20">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
            <Wifi size={14} className="text-[#10B981]" />
            <span className="text-xs font-medium text-[#10B981]">TikTok Ao Vivo</span>
          </div>
        )}
      </div>

      {/* Realtime Panel - always visible for connection control */}
      <RealtimePanel
        realtimeData={realtimeData}
        connectionStatus={connectionStatus}
        isConnected={isConnected}
        onConnect={connect}
        onDisconnect={disconnect}
        onSync={syncToDb}
        activeLiveId={activeLive?.id}
      />
      
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          icon={Radio} 
          label="Total de Lives" 
          value={displayStats.totalLives || 0} 
          color="#8B5CF6" 
        />
        <MetricCard 
          icon={Eye} 
          label="Total de Views" 
          value={formatNumber(displayStats.totalViews || 0)} 
          color="#3B82F6" 
        />
        <MetricCard 
          icon={Gift} 
          label="Total de Presentes" 
          value={formatNumber(displayStats.totalGifts || 0)} 
          color="#EC4899" 
        />
        <MetricCard 
          icon={DollarSign} 
          label="Valor Total" 
          value={formatCurrency(displayStats.totalGiftValue || 0)} 
          color="#10B981" 
        />
      </div>

      {/* Chart and Ranking Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#1E293B] border border-[#2D3748] rounded-xl p-4">
          <h2 className="text-lg font-semibold text-[#F1F5F9] mb-4">Evolução de Views</h2>
          <div className="h-64">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" vertical={false} />
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={formatNumber} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1A1A2E', borderColor: '#2D3748', color: '#F1F5F9', borderRadius: '8px' }}
                    itemStyle={{ color: '#8B5CF6' }}
                  />
                  <Area type="monotone" dataKey="views" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#colorViews)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-[#94A3B8]">
                Nenhum dado de histórico disponível ainda.
              </div>
            )}
          </div>
        </div>
        
        <div className="bg-[#1E293B] border border-[#2D3748] rounded-xl p-0 overflow-hidden flex flex-col">
          <GiftRanking donors={isConnected ? Object.values(realtimeData.topDonors || {}).map(d => ({ donor_name: d.username, total_value: d.totalValue, total_gifts: d.totalGifts })) : topDonors} />
        </div>
      </div>

      {/* Recent Lives */}
      <div>
        <h2 className="text-lg font-semibold text-[#F1F5F9] mb-4">Lives Recentes</h2>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {recentLives.map(live => (
            <div key={live.id} className="min-w-[300px]">
              <LiveCard live={live} />
            </div>
          ))}
          {recentLives.length === 0 && (
            <div className="text-[#94A3B8] italic p-8 bg-[#1E293B] rounded-xl border border-[#2D3748] w-full text-center">
              Nenhuma live encontrada. Crie sua primeira live na aba &quot;Lives&quot;!
            </div>
          )}
        </div>
      </div>

      {/* Quick Access Games */}
      {(games || []).length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-[#F1F5F9] mb-4">Jogos Cadastrados</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {games.slice(0, 4).map(game => (
              <GameCard 
                key={game.id} 
                game={game} 
                onLaunch={() => window.electronAPI?.launchGame(game.url_or_path)} 
                activeLive={activeLive}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
