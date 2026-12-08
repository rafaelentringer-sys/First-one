import React from 'react';
import { formatCurrency } from '../utils/formatters';
import { Trophy, Gift, Medal } from 'lucide-react';

export default function GiftRanking({ donors = [] }) {
  if (!donors || donors.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-[#94A3B8] h-full">
        <Gift size={48} className="mb-4 opacity-20" />
        <p className="text-sm">Nenhum doador encontrado ainda.</p>
        <p className="text-xs mt-1">Os top doadores aparecerão aqui.</p>
      </div>
    );
  }

  // Support both camelCase and snake_case
  const normalize = (d) => ({
    name: d.donor_name || d.name || 'Anônimo',
    totalValue: d.total_value ?? d.totalValue ?? 0,
    totalGifts: d.total_gifts ?? d.totalGifts ?? 0
  });

  const sortedDonors = donors.map(normalize).sort((a, b) => b.totalValue - a.totalValue);
  const top3 = sortedDonors.slice(0, 3);
  const rest = sortedDonors.slice(3, 10);

  const podiumColors = ['#F59E0B', '#94A3B8', '#B45309'];
  const podiumSizes = ['w-16 h-16', 'w-12 h-12', 'w-10 h-10'];
  const podiumHeights = ['h-20', 'h-14', 'h-10'];

  return (
    <div className="flex flex-col h-full p-4">
      <h3 className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider mb-4 flex items-center gap-2">
        <Trophy size={16} className="text-[#F59E0B]" /> Top Doadores
      </h3>
      
      {top3.length > 0 && (
        <div className="flex justify-center items-end gap-3 mb-4">
          {[1, 0, 2].map(idx => {
            const donor = top3[idx];
            if (!donor) return <div key={idx} className="w-1/3" />;
            return (
              <div key={idx} className="flex flex-col items-center w-1/3">
                <div className={`${podiumSizes[idx]} rounded-full border-2 flex items-center justify-center text-white font-bold text-sm mb-1`} style={{ borderColor: podiumColors[idx], backgroundColor: `${podiumColors[idx]}20` }}>
                  {donor.name.charAt(0).toUpperCase()}
                </div>
                <p className="text-xs font-bold text-white truncate w-full text-center">{donor.name}</p>
                <p className="text-[10px] text-[#94A3B8]">{formatCurrency(donor.totalValue)}</p>
                <div className={`w-full bg-[#2D3748] ${podiumHeights[idx]} mt-1 rounded-t-md flex items-start justify-center pt-1`}>
                  <span className="font-black text-lg" style={{ color: `${podiumColors[idx]}60` }}>{idx + 1}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {rest.length > 0 && (
        <div className="flex-1 overflow-y-auto space-y-1">
          {rest.map((donor, index) => (
            <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-[#2D3748]/40 transition-colors">
              <div className="flex items-center gap-2">
                <span className="w-5 text-center text-xs font-bold text-[#64748B]">{index + 4}</span>
                <span className="text-sm text-white">{donor.name}</span>
              </div>
              <span className="text-xs font-medium text-[#94A3B8]">{formatCurrency(donor.totalValue)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
