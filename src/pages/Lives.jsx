import React, { useState } from 'react';
import { useLiveData } from '../hooks/useLiveData';
import { useApp } from '../context/AppContext';
import LiveCard from '../components/LiveCard';
import { Plus, X, Video, Filter, Gift } from 'lucide-react';

const Lives = () => {
  const { lives, createLive, updateLive, deleteLive, refreshLives } = useLiveData();
  const { addNotification, realtimeData, isConnected, syncToDb } = useApp();
  const [filter, setFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLive, setEditingLive] = useState(null);
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    platform: 'tiktok',
    title: '',
    url: '',
    status: 'scheduled'
  });

  const [giftData, setGiftData] = useState({
    live_id: '',
    donor_name: '',
    gift_name: '',
    gift_value: 0,
    quantity: 1
  });

  const filteredLives = (lives || []).filter(live => {
    if (filter === 'all') return true;
    if (filter === 'active') return live.status === 'active';
    if (filter === 'ended') return live.status === 'ended';
    if (filter === 'tiktok') return live.platform === 'tiktok';
    if (filter === 'youtube') return live.platform === 'youtube';
    return true;
  });

  const openModal = (live = null) => {
    if (live) {
      setEditingLive(live);
      setFormData({
        platform: live.platform,
        title: live.title,
        url: live.url || '',
        status: live.status
      });
    } else {
      setEditingLive(null);
      setFormData({ platform: 'tiktok', title: '', url: '', status: 'scheduled' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingLive) {
      await updateLive(editingLive.id, formData);
    } else {
      await createLive(formData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta live?')) {
      await deleteLive(id);
    }
  };

  const handleToggleStatus = async (live) => {
    const nextStatus = live.status === 'active' ? 'ended' : 'active';
    const updates = { status: nextStatus };
    if (nextStatus === 'active') updates.started_at = new Date().toISOString();
    if (nextStatus === 'ended') updates.ended_at = new Date().toISOString();
    await updateLive(live.id, updates);
  };

  const handleAddGift = async (e) => {
    e.preventDefault();
    if (window.electronAPI) {
      await window.electronAPI.addGift(giftData);
      addNotification('success', 'Presente adicionado!');
      await refreshLives();
      setIsGiftModalOpen(false);
      setGiftData({ live_id: '', donor_name: '', gift_name: '', gift_value: 0, quantity: 1 });
    }
  };

  const filters = [
    { key: 'all', label: 'Todas' },
    { key: 'tiktok', label: 'TikTok' },
    { key: 'youtube', label: 'YouTube' },
    { key: 'active', label: 'Ativas' },
    { key: 'ended', label: 'Encerradas' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold text-[#F1F5F9]">Gerenciar Lives</h1>
        <div className="flex gap-2">
          <button onClick={() => setIsGiftModalOpen(true)} className="flex items-center gap-2 bg-[#EC4899] hover:bg-[#DB2777] text-white px-4 py-2 rounded-lg transition-colors">
            <Gift size={18} /> Adicionar Presente
          </button>
          <button onClick={() => openModal()} className="flex items-center gap-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white px-4 py-2 rounded-lg transition-colors">
            <Plus size={20} /> Nova Live
          </button>
        </div>
      </div>

      {/* Banner de Live Conectada em Tempo Real */}
      {isConnected && (
        <div className="bg-[#10B981]/10 border border-[#10B981]/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-[#10B981] animate-ping" />
            <div>
              <h3 className="font-semibold text-white flex items-center gap-2">
                TikTok Conectado ao Vivo: <span className="text-[#10B981]">@{realtimeData.username}</span>
              </h3>
              <p className="text-xs text-[#94A3B8]">
                {realtimeData.viewers} espectadores ativos • {realtimeData.totalGifts} presentes recebidos
              </p>
            </div>
          </div>
          <button
            onClick={async () => {
              const active = (lives || []).find(l => l.status === 'active');
              if (active) {
                await syncToDb(active.id);
                await refreshLives();
                addNotification('success', 'Dados da live sincronizados no banco de dados!');
              } else {
                addNotification('warning', 'Inicie uma live para sincronizar os dados.');
              }
            }}
            className="bg-[#10B981] hover:bg-[#059669] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            Sincronizar com Live Ativa
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2 items-center bg-[#1E293B] p-2 rounded-xl border border-[#2D3748]">
        <Filter size={18} className="text-[#94A3B8] ml-2 mr-1" />
        {filters.map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === f.key ? 'bg-[#2D3748] text-white' : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#1A1A2E]'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {filteredLives.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLives.map(live => {
            const isTargetLive = live.status === 'active' && isConnected;
            const displayLive = isTargetLive ? {
              ...live,
              views: Math.max(live.views || 0, realtimeData.viewers || 0),
              peak_viewers: Math.max(live.peak_viewers || 0, realtimeData.peakViewers || 0),
              total_gifts: (live.total_gifts || 0) + (realtimeData.totalGifts || 0),
              gift_value: (live.gift_value || 0) + (realtimeData.totalGiftValue || 0),
              isLiveRealtime: true
            } : live;

            return (
              <LiveCard 
                key={live.id} 
                live={displayLive} 
                onEdit={() => openModal(live)} 
                onDelete={() => handleDelete(live.id)} 
                onToggleStatus={() => handleToggleStatus(live)} 
              />
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-[#94A3B8]">
          <Video size={64} className="opacity-20 mb-4" />
          <p className="text-lg">Nenhuma live encontrada.</p>
          <p className="text-sm">Clique em "Nova Live" para criar sua primeira transmissão.</p>
        </div>
      )}

      {/* Live Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1A1A2E] border border-[#2D3748] rounded-xl w-full max-w-md overflow-hidden animate-scale-in">
            <div className="flex justify-between items-center p-4 border-b border-[#2D3748]">
              <h2 className="text-lg font-bold text-[#F1F5F9]">{editingLive ? 'Editar Live' : 'Nova Live'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-[#94A3B8] hover:text-white transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1">Plataforma</label>
                <div className="grid grid-cols-2 gap-2">
                  {[{key:'tiktok',label:'TikTok',color:'#FF0050'},{key:'youtube',label:'YouTube',color:'#FF0000'}].map(p => (
                    <button key={p.key} type="button" onClick={() => setFormData({...formData, platform: p.key})} className={`py-2 rounded-lg border text-sm font-medium transition-colors ${formData.platform === p.key ? `border-[${p.color}] text-white` : 'border-[#2D3748] text-[#94A3B8] hover:bg-[#1E293B]'}`} style={formData.platform === p.key ? { borderColor: p.color, backgroundColor: `${p.color}20` } : {}}>
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1">Título</label>
                <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]" placeholder="Ex: Jogando Roblox com inscritos" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1">URL (Opcional)</label>
                <input type="url" value={formData.url} onChange={e => setFormData({...formData, url: e.target.value})} className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]" placeholder="https://..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1">Status</label>
                <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]">
                  <option value="scheduled">Agendada</option>
                  <option value="active">Ao Vivo</option>
                  <option value="ended">Encerrada</option>
                </select>
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-[#2D3748]">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-[#94A3B8] hover:text-[#F1F5F9] transition-colors">Cancelar</button>
                <button type="submit" className="bg-[#8B5CF6] hover:bg-[#7C3AED] text-white px-4 py-2 rounded-lg transition-colors font-medium">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Gift Modal */}
      {isGiftModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1A1A2E] border border-[#2D3748] rounded-xl w-full max-w-md overflow-hidden animate-scale-in">
            <div className="flex justify-between items-center p-4 border-b border-[#2D3748]">
              <h2 className="text-lg font-bold text-[#F1F5F9]">Adicionar Presente</h2>
              <button onClick={() => setIsGiftModalOpen(false)} className="text-[#94A3B8] hover:text-white transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddGift} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1">Live</label>
                <select required value={giftData.live_id} onChange={e => setGiftData({...giftData, live_id: parseInt(e.target.value)})} className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]">
                  <option value="">Selecione uma live...</option>
                  {(lives || []).map(l => <option key={l.id} value={l.id}>{l.title} ({l.platform})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-1">Doador</label>
                  <input type="text" required value={giftData.donor_name} onChange={e => setGiftData({...giftData, donor_name: e.target.value})} className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]" placeholder="Nome" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-1">Presente</label>
                  <input type="text" value={giftData.gift_name} onChange={e => setGiftData({...giftData, gift_name: e.target.value})} className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]" placeholder="Rosa, Leão..." />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-1">Valor (R$)</label>
                  <input type="number" step="0.01" min="0" value={giftData.gift_value} onChange={e => setGiftData({...giftData, gift_value: parseFloat(e.target.value) || 0})} className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-1">Quantidade</label>
                  <input type="number" min="1" value={giftData.quantity} onChange={e => setGiftData({...giftData, quantity: parseInt(e.target.value) || 1})} className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]" />
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-[#2D3748]">
                <button type="button" onClick={() => setIsGiftModalOpen(false)} className="px-4 py-2 text-[#94A3B8] hover:text-[#F1F5F9] transition-colors">Cancelar</button>
                <button type="submit" className="bg-[#EC4899] hover:bg-[#DB2777] text-white px-4 py-2 rounded-lg transition-colors font-medium">Adicionar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Lives;
