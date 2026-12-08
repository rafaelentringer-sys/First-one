import React, { useState } from 'react';
import { useLiveData } from '../hooks/useLiveData';
import { useApp } from '../context/AppContext';
import GameCard from '../components/GameCard';
import GameLauncher from '../components/GameLauncher';
import GiftsCatalogModal from '../components/GiftsCatalogModal';
import { Plus, X, Gamepad2, Wifi, Zap, Flame, Globe, Monitor, ExternalLink, Sparkles, Gift } from 'lucide-react';
import { GAME_TYPES } from '../utils/constants';

const GameConnector = () => {
  const { games, lives, createGame, updateGame, deleteGame, linkGame } = useLiveData();
  const { realtimeData, isConnected } = useApp();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGiftsModalOpen, setIsGiftsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [launchingGame, setLaunchingGame] = useState(null);

  const [formData, setFormData] = useState({
    name: '', description: '', thumbnail: '', game_type: 'interactive', url_or_path: '', notes: ''
  });

  const activeLive = (lives || []).find(l => l.status === 'active');

  const openModal = (game = null) => {
    if (game) {
      setEditingGame(game);
      setFormData({
        name: game.name, description: game.description || '', thumbnail: game.thumbnail || '',
        game_type: game.game_type, url_or_path: game.url_or_path, notes: game.notes || ''
      });
    } else {
      setEditingGame(null);
      setFormData({
        name: '',
        description: '',
        thumbnail: '',
        game_type: selectedCategory !== 'all' ? selectedCategory : 'interactive',
        url_or_path: '',
        notes: ''
      });
    }
    setIsModalOpen(true);
  };

  const handlePreFillInteractive = () => {
    setFormData({
      name: 'Enquete Interativa (Votação por Rosas)',
      description: 'Overlay interativo com votação na live do TikTok em tempo real. Cada rosa enviada no chat conta como 1 voto para o candidato.',
      thumbnail: '',
      game_type: 'interactive',
      url_or_path: 'C:\\Users\\Conhecido\\Desktop\\jogos interativos\\overlay.html',
      notes: 'Pasta: C:\\Users\\Conhecido\\Desktop\\jogos interativos. Pode ser aberto no navegador ou adicionado como fonte de navegador (Browser Source) no OBS Studio.'
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingGame) {
      await updateGame(editingGame.id, formData);
    } else {
      await createGame(formData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Excluir este jogo?')) await deleteGame(id);
  };

  const handleLaunch = async (urlOrPath) => {
    if (window.electronAPI) {
      return await window.electronAPI.launchGame(urlOrPath);
    } else {
      window.open(urlOrPath, '_blank');
    }
  };

  const gameTypes = Object.entries(GAME_TYPES).map(([key, val]) => ({ key, ...val }));

  const filteredGames = (games || []).filter(game => {
    if (selectedCategory === 'all') return true;
    return game.game_type === selectedCategory;
  });

  const getCategoryCount = (type) => {
    if (type === 'all') return (games || []).length;
    return (games || []).filter(g => g.game_type === type).length;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F1F5F9] flex items-center gap-3">
            <Gamepad2 className="text-[#8B5CF6]" /> Conector de Jogos
          </h1>
          <p className="text-[#94A3B8] mt-1">Gerencie e lance jogos interativos, Roblox, overlays e games integrados com as lives</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => setIsGiftsModalOpen(true)} 
            className="flex items-center gap-2 bg-[#1E293B] hover:bg-[#2D3748] text-[#F1F5F9] border border-[#2D3748] px-3.5 py-2 rounded-lg text-sm font-medium transition-colors"
            title="Ver todos os presentes do TikTok e seus valores em moedas e R$"
          >
            <Gift size={16} className="text-[#EC4899]" /> Presentes TikTok
          </button>
          <button 
            onClick={() => openModal()} 
            className="flex items-center gap-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={18} /> Novo Jogo
          </button>
        </div>
      </div>

      {/* Banner de Conexão com Live */}
      {isConnected ? (
        <div className="bg-[#10B981]/10 border border-[#10B981]/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-[#10B981] animate-ping" />
            <div>
              <h3 className="font-semibold text-white flex items-center gap-2">
                <Wifi size={16} className="text-[#10B981]" /> Live Conectada: <span className="text-[#10B981]">@{realtimeData.username || 'tiktok'}</span>
              </h3>
              <p className="text-xs text-[#94A3B8]">
                {realtimeData.viewers} viewers • Presentes e eventos do TikTok integrados em tempo real!
              </p>
            </div>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40 flex items-center gap-1.5">
            <Zap size={13} /> Reações Ativas
          </span>
        </div>
      ) : (
        <div className="bg-[#1E293B] border border-[#2D3748] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Gamepad2 size={20} className="text-[#8B5CF6]" />
            <div>
              <h3 className="font-medium text-white text-sm">Integração Pronta para a Live</h3>
              <p className="text-xs text-[#94A3B8]">
                Conecte seu TikTok no Dashboard para sincronizar seus jogos interativos com a transmissão.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Categorias de Jogos */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#2D3748] pb-4">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
            selectedCategory === 'all'
              ? 'bg-[#8B5CF6] text-white shadow-lg shadow-[#8B5CF6]/20'
              : 'bg-[#1E293B] text-[#94A3B8] hover:text-white hover:bg-[#2D3748] border border-[#2D3748]'
          }`}
        >
          <Gamepad2 size={16} />
          <span>Todos</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${selectedCategory === 'all' ? 'bg-white/20 text-white' : 'bg-[#0F0F1A] text-[#94A3B8]'}`}>
            {getCategoryCount('all')}
          </span>
        </button>

        {gameTypes.map(type => {
          const count = getCategoryCount(type.key);
          const isSelected = selectedCategory === type.key;

          return (
            <button
              key={type.key}
              onClick={() => setSelectedCategory(type.key)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                isSelected
                  ? 'text-white border'
                  : 'bg-[#1E293B] text-[#94A3B8] hover:text-white hover:bg-[#2D3748] border border-[#2D3748]'
              }`}
              style={isSelected ? {
                backgroundColor: `${type.color}25`,
                borderColor: type.color,
                color: type.color
              } : {}}
            >
              {type.key === 'interactive' && <Flame size={16} className="text-[#F59E0B]" />}
              {type.key === 'roblox' && <Gamepad2 size={16} />}
              {type.key === 'web' && <Globe size={16} />}
              {type.key === 'desktop' && <Monitor size={16} />}
              {type.key === 'link' && <ExternalLink size={16} />}
              <span>{type.label}</span>
              <span 
                className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                  isSelected ? 'bg-white/20' : 'bg-[#0F0F1A] text-[#94A3B8]'
                }`}
                style={isSelected ? { color: type.color } : {}}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid de Jogos */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider flex items-center gap-2">
            {selectedCategory === 'all' ? (
              'Todos os Jogos Cadastrados'
            ) : (
              <>
                Jogos: <span className="text-white normal-case font-bold">{GAME_TYPES[selectedCategory]?.label || selectedCategory}</span>
              </>
            )}
            <span className="text-xs text-[#64748B]">({filteredGames.length})</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Add New Game Card */}
          <button 
            onClick={() => openModal()} 
            className="border-2 border-dashed border-[#2D3748] rounded-xl flex flex-col items-center justify-center py-12 hover:border-[#8B5CF6] hover:bg-[#8B5CF6]/5 transition-all group cursor-pointer"
          >
            <Plus size={48} className="text-[#4A5568] group-hover:text-[#8B5CF6] transition-colors mb-2" />
            <span className="text-[#94A3B8] group-hover:text-white font-medium transition-colors">
              {selectedCategory === 'interactive' ? 'Novo Jogo Interativo' : 'Novo Jogo'}
            </span>
          </button>

          {filteredGames.map(game => (
            <GameCard 
              key={game.id} 
              game={game} 
              onLaunch={(g) => setLaunchingGame(g)} 
              onEdit={(g) => openModal(g)} 
              onDelete={(id) => handleDelete(id)} 
              activeLive={activeLive} 
            />
          ))}
        </div>

        {filteredGames.length === 0 && (
          <div className="text-center py-12 bg-[#1E293B]/40 border border-[#2D3748]/50 rounded-xl mt-4">
            <Gamepad2 size={40} className="mx-auto text-[#64748B] mb-3 opacity-50" />
            <p className="text-white font-medium">Nenhum jogo nesta categoria.</p>
            <p className="text-xs text-[#94A3B8] mt-1">Clique em "Novo Jogo" para cadastrar um jogo nesta categoria.</p>
          </div>
        )}
      </div>

      {/* Game Launcher Modal */}
      {launchingGame && (
        <GameLauncher game={launchingGame} activeLive={activeLive} onClose={() => setLaunchingGame(null)} onLaunch={handleLaunch} onLink={linkGame} />
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1A1A2E] border border-[#2D3748] rounded-xl w-full max-w-lg overflow-hidden animate-scale-in">
            <div className="flex justify-between items-center p-4 border-b border-[#2D3748]">
              <h2 className="text-lg font-bold text-[#F1F5F9]">{editingGame ? 'Editar Jogo' : 'Novo Jogo'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-[#94A3B8] hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1">Nome do Jogo</label>
                <input 
                  type="text" 
                  required 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]" 
                  placeholder="Ex: Enquete de Live (Votação por Rosas)" 
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-medium text-[#94A3B8]">Categoria do Jogo</label>
                  {!editingGame && (
                    <button
                      type="button"
                      onClick={handlePreFillInteractive}
                      className="text-xs text-[#F59E0B] hover:underline flex items-center gap-1 font-medium"
                    >
                      <Sparkles size={13} /> Usar overlay da pasta Desktop
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                  {gameTypes.map(t => (
                    <button 
                      key={t.key} 
                      type="button" 
                      onClick={() => setFormData({...formData, game_type: t.key})} 
                      className={`py-2 px-2 rounded-lg border text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
                        formData.game_type === t.key ? 'text-white font-bold' : 'border-[#2D3748] text-[#94A3B8] hover:bg-[#1E293B]'
                      }`} 
                      style={formData.game_type === t.key ? { borderColor: t.color, backgroundColor: `${t.color}20`, color: t.color } : {}}
                    >
                      {t.key === 'interactive' && <Flame size={13} />}
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1">URL ou Caminho do Arquivo / Executável</label>
                <input 
                  type="text" 
                  required 
                  value={formData.url_or_path} 
                  onChange={e => setFormData({...formData, url_or_path: e.target.value})} 
                  className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]" 
                  placeholder={formData.game_type === 'interactive' ? "C:\\Users\\Conhecido\\Desktop\\jogos interativos\\overlay.html" : "https://www.roblox.com/games/... ou C:\\Games\\..."} 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1">Descrição</label>
                <textarea 
                  value={formData.description} 
                  onChange={e => setFormData({...formData, description: e.target.value})} 
                  className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6] h-20 resize-none" 
                  placeholder="Descreva o jogo ou regras da dinâmica..." 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1">Notas / Dicas de Uso</label>
                <textarea 
                  value={formData.notes} 
                  onChange={e => setFormData({...formData, notes: e.target.value})} 
                  className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6] h-16 resize-none" 
                  placeholder="Configurações no OBS, comandos de chat, presentes que ativam ações..." 
                />
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-[#2D3748]">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-[#94A3B8] hover:text-[#F1F5F9]">Cancelar</button>
                <button type="submit" className="bg-[#8B5CF6] hover:bg-[#7C3AED] text-white px-4 py-2 rounded-lg font-medium">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Catálogo de Presentes do TikTok */}
      <GiftsCatalogModal 
        isOpen={isGiftsModalOpen} 
        onClose={() => setIsGiftsModalOpen(false)} 
      />
    </div>
  );
};

export default GameConnector;
