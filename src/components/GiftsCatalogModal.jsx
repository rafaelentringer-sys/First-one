import React, { useState } from 'react';
import { X, Search, Gift, Sparkles, Filter, Coins } from 'lucide-react';
import { TIKTOK_GIFTS, GIFT_TIERS } from '../utils/tiktokGifts';
import { formatCurrency } from '../utils/formatters';

export default function GiftsCatalogModal({ isOpen, onClose, onSelectGift }) {
  const [search, setSearch] = useState('');
  const [selectedTier, setSelectedTier] = useState('all');

  if (!isOpen) return null;

  const filteredGifts = TIKTOK_GIFTS.filter(gift => {
    const matchesSearch = 
      gift.name.toLowerCase().includes(search.toLowerCase()) ||
      gift.namePt.toLowerCase().includes(search.toLowerCase());
    const matchesTier = selectedTier === 'all' || gift.tier === selectedTier;
    return matchesSearch && matchesTier;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-[#1A1A2E] border border-[#2D3748] rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#2D3748] bg-[#161626]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 flex items-center justify-center text-[#8B5CF6]">
              <Gift size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Catálogo de Presentes TikTok
                <span className="text-xs bg-[#8B5CF6]/20 text-[#A78BFA] px-2 py-0.5 rounded-full border border-[#8B5CF6]/30">
                  {TIKTOK_GIFTS.length} Presentes Oficiais
                </span>
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Tabela oficial de doações com quantidade de moedas e valor correspondente em R$ (Base: 1 Moeda = R$ 0,05)
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-[#94A3B8] hover:text-white hover:bg-[#2D3748] rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Filtros e Busca */}
        <div className="p-4 border-b border-[#2D3748] bg-[#121220] flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar por nome (ex: Rosa, Panda, Leão, Galáxia)..."
              className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg pl-9 pr-3 py-2 text-sm text-[#F1F5F9] focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setSelectedTier('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedTier === 'all'
                  ? 'bg-[#8B5CF6] text-white shadow-md'
                  : 'bg-[#1E293B] text-[#94A3B8] hover:text-white border border-[#2D3748]'
              }`}
            >
              Todos ({TIKTOK_GIFTS.length})
            </button>
            {Object.entries(GIFT_TIERS).map(([tierKey, tier]) => {
              const count = TIKTOK_GIFTS.filter(g => g.tier === tierKey).length;
              const isSelected = selectedTier === tierKey;
              return (
                <button
                  key={tierKey}
                  onClick={() => setSelectedTier(tierKey)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isSelected
                      ? 'text-white border'
                      : 'bg-[#1E293B] text-[#94A3B8] hover:text-white border border-[#2D3748]'
                  }`}
                  style={isSelected ? {
                    backgroundColor: `${tier.color}25`,
                    borderColor: tier.color,
                    color: tier.color
                  } : {}}
                >
                  {tier.label.split(' ')[0]} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid de Presentes */}
        <div className="p-5 overflow-y-auto flex-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
          {filteredGifts.map(gift => (
            <div
              key={gift.id}
              onClick={() => onSelectGift && onSelectGift(gift)}
              className={`bg-[#0F0F1A] border border-[#2D3748] rounded-xl p-3 flex flex-col justify-between hover:border-[#8B5CF6] hover:bg-[#1E293B]/70 transition-all group ${onSelectGift ? 'cursor-pointer' : ''}`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl group-hover:scale-110 transition-transform">
                    {gift.icon}
                  </span>
                  <span 
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase"
                    style={{
                      backgroundColor: `${gift.color}15`,
                      color: gift.color,
                      borderColor: `${gift.color}35`
                    }}
                  >
                    {GIFT_TIERS[gift.tier]?.label.split(' ')[0]}
                  </span>
                </div>
                <h4 className="font-bold text-white text-sm truncate" title={gift.namePt}>
                  {gift.namePt}
                </h4>
                <p className="text-[11px] text-[#64748B] truncate" title={gift.name}>
                  {gift.name}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-[#2D3748]/60 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#FBBF24] flex items-center gap-1">
                  <Coins size={12} /> {gift.coins.toLocaleString('pt-BR')} 💎
                </span>
                <span className="text-xs font-bold text-[#10B981]">
                  {formatCurrency(gift.valueBrl)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#2D3748] bg-[#161626] flex items-center justify-between text-xs text-[#94A3B8]">
          <span>Exibindo <b>{filteredGifts.length}</b> presentes</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#2D3748] hover:bg-[#3D4B60] text-white rounded-lg font-medium transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
