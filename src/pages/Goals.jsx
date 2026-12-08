import React, { useState } from 'react';
import { useLiveData } from '../hooks/useLiveData';
import { useApp } from '../context/AppContext';
import { Plus, X, Target, Gift, Users, Heart, Trophy, Edit2, Trash2 } from 'lucide-react';
import { GOAL_TYPES } from '../utils/constants';

const GOAL_ICONS = { gifts: Gift, views: Users, donors: Heart };
const GOAL_COLORS = { gifts: '#EC4899', views: '#3B82F6', donors: '#F59E0B' };

const Goals = () => {
  const { goals } = useLiveData();
  const { addNotification, realtimeData, isConnected } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [formData, setFormData] = useState({ title: '', target_value: 100, current_value: 0, goal_type: 'gifts' });

  // Calcular progresso dinâmico com a live em tempo real
  const getGoalEffectiveCurrent = (goal) => {
    let liveAdd = 0;
    if (isConnected) {
      if (goal.goal_type === 'gifts') liveAdd = Number(realtimeData.totalGifts || 0);
      else if (goal.goal_type === 'views') return Math.max(Number(goal.current_value || 0), Number(realtimeData.peakViewers || realtimeData.viewers || 0));
      else if (goal.goal_type === 'donors') liveAdd = Object.keys(realtimeData.topDonors || {}).length;
    }
    return Number(goal.current_value || 0) + liveAdd;
  };

  const activeGoals = (goals || []).filter(g => g.is_active === 1);
  const completedGoals = activeGoals.filter(g => getGoalEffectiveCurrent(g) >= g.target_value);

  const openModal = (goal = null) => {
    if (goal) {
      setEditingGoal(goal);
      setFormData({ title: goal.title, target_value: goal.target_value, current_value: goal.current_value, goal_type: goal.goal_type });
    } else {
      setEditingGoal(null);
      setFormData({ title: '', target_value: 100, current_value: 0, goal_type: 'gifts' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (window.electronAPI) {
      if (editingGoal) {
        await window.electronAPI.updateGoal(editingGoal.id, formData);
        addNotification('success', 'Meta atualizada!');
      } else {
        await window.electronAPI.addGoal(formData);
        addNotification('success', 'Meta criada!');
      }
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Excluir esta meta?') && window.electronAPI) {
      await window.electronAPI.deleteGoal(id);
      addNotification('success', 'Meta excluída.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-[#F1F5F9] flex items-center gap-3">
          <Target className="text-[#8B5CF6]" /> Metas
        </h1>
        <button onClick={() => openModal()} className="flex items-center gap-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white px-4 py-2 rounded-lg transition-colors">
          <Plus size={20} /> Nova Meta
        </button>
      </div>

      {/* Banner de Sincronização em Tempo Real */}
      {isConnected && (
        <div className="bg-[#8B5CF6]/10 border border-[#8B5CF6]/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#8B5CF6] animate-ping" />
            <div>
              <h3 className="font-semibold text-white flex items-center gap-2">
                Metas Reagindo à Live ao Vivo (@{realtimeData.username || 'tiktok'})
              </h3>
              <p className="text-xs text-[#94A3B8]">
                {realtimeData.totalGifts} presentes e {realtimeData.viewers} espectadores recebidos nesta sessão estão avançando o progresso das suas metas em tempo real!
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#8B5CF6] bg-[#8B5CF6]/20 px-3 py-1.5 rounded-full border border-[#8B5CF6]/40">
            Sincronização Ativa
          </span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-[#1E293B] border border-[#2D3748] rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{(goals || []).length}</p>
          <p className="text-xs text-[#94A3B8]">Total de Metas</p>
        </div>
        <div className="bg-[#1E293B] border border-[#2D3748] rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-[#10B981]">{completedGoals.length}</p>
          <p className="text-xs text-[#94A3B8]">Concluídas</p>
        </div>
        <div className="bg-[#1E293B] border border-[#2D3748] rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-[#F59E0B]">{activeGoals.length - completedGoals.length}</p>
          <p className="text-xs text-[#94A3B8]">Em Progresso</p>
        </div>
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeGoals.map(goal => {
          const GoalIcon = GOAL_ICONS[goal.goal_type] || Gift;
          const goalColor = GOAL_COLORS[goal.goal_type] || '#8B5CF6';
          const effectiveCurrent = getGoalEffectiveCurrent(goal);
          const liveBonus = effectiveCurrent - Number(goal.current_value || 0);
          const progress = Math.min(100, Math.round((effectiveCurrent / goal.target_value) * 100));
          const isComplete = progress >= 100;

          return (
            <div key={goal.id} className={`bg-[#1E293B] border rounded-xl p-5 transition-all ${isComplete ? 'border-[#10B981] shadow-lg shadow-[#10B981]/5' : 'border-[#2D3748] hover:border-[#4A5568]'}`}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${goalColor}15`, color: goalColor }}>
                    <GoalIcon size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{goal.title}</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: `${goalColor}20`, color: goalColor }}>
                        {GOAL_TYPES[goal.goal_type]?.label || goal.goal_type}
                      </span>
                      {liveBonus > 0 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#10B981]/20 text-[#10B981] animate-pulse">
                          +{liveBonus} ao vivo
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openModal(goal)} className="p-1.5 text-[#94A3B8] hover:text-white rounded transition-colors"><Edit2 size={14} /></button>
                  <button onClick={() => handleDelete(goal.id)} className="p-1.5 text-[#94A3B8] hover:text-[#FF0050] rounded transition-colors"><Trash2 size={14} /></button>
                </div>
              </div>

              <div className="mb-2">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-[#94A3B8]">
                    <span className="font-bold text-white">{effectiveCurrent}</span> / {goal.target_value}
                  </span>
                  <span className="font-bold" style={{ color: isComplete ? '#10B981' : goalColor }}>{progress}%</span>
                </div>
                <div className="w-full bg-[#0F0F1A] rounded-full h-2.5 overflow-hidden">
                  <div className="h-2.5 rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%`, backgroundColor: isComplete ? '#10B981' : goalColor }} />
                </div>
              </div>

              {isComplete && (
                <div className="flex items-center gap-2 text-[#10B981] text-xs font-medium mt-3 bg-[#10B981]/10 px-2.5 py-1.5 rounded-lg border border-[#10B981]/20 animate-fade-in">
                  <Trophy size={14} /> Meta alcançada! 🎉
                </div>
              )}
            </div>
          );
        })}

        {activeGoals.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-[#94A3B8]">
            <Target size={48} className="opacity-20 mb-4" />
            <p>Nenhuma meta criada ainda.</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1A1A2E] border border-[#2D3748] rounded-xl w-full max-w-md overflow-hidden animate-scale-in">
            <div className="flex justify-between items-center p-4 border-b border-[#2D3748]">
              <h2 className="text-lg font-bold text-[#F1F5F9]">{editingGoal ? 'Editar Meta' : 'Nova Meta'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-[#94A3B8] hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1">Título</label>
                <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]" placeholder="Ex: 1000 presentes na live" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1">Tipo</label>
                <select value={formData.goal_type} onChange={e => setFormData({...formData, goal_type: e.target.value})} className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]">
                  <option value="gifts">Presentes</option>
                  <option value="views">Espectadores</option>
                  <option value="donors">Doadores</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-1">Meta</label>
                  <input type="number" min="1" required value={formData.target_value} onChange={e => setFormData({...formData, target_value: parseFloat(e.target.value)})} className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-1">Atual</label>
                  <input type="number" min="0" value={formData.current_value} onChange={e => setFormData({...formData, current_value: parseFloat(e.target.value)})} className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]" />
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-[#2D3748]">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-[#94A3B8] hover:text-[#F1F5F9]">Cancelar</button>
                <button type="submit" className="bg-[#8B5CF6] hover:bg-[#7C3AED] text-white px-4 py-2 rounded-lg font-medium">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Goals;
