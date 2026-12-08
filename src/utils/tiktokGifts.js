// Catálogo completo de presentes e doações do TikTok com seus valores em Moedas e R$
// Referência oficial da taxa de conversão padrão: 1 Moeda = R$ 0,05 (R$ 50 para cada 1.000 moedas)

export const TIKTOK_GIFTS = [
  // ==========================================
  // TIER 1: PRESENTES BÁSICOS / COMUNS (1 - 9 Moedas)
  // ==========================================
  { id: 'rose', name: 'Rose', namePt: 'Rosa', coins: 1, valueBrl: 0.05, icon: '🌹', tier: 'common', color: '#F43F5E' },
  { id: 'tiktok', name: 'TikTok', namePt: 'Logo TikTok', coins: 1, valueBrl: 0.05, icon: '🎵', tier: 'common', color: '#00F2FE' },
  { id: 'ice_cream', name: 'Ice Cream Cone', namePt: 'Casquinha de Sorvete', coins: 1, valueBrl: 0.05, icon: '🍦', tier: 'common', color: '#FBBF24' },
  { id: 'mini_speaker', name: 'Mini Speaker', namePt: 'Mini Alto-Falante', coins: 1, valueBrl: 0.05, icon: '📢', tier: 'common', color: '#38BDF8' },
  { id: 'gg', name: 'GG', namePt: 'GG Bom Jogo', coins: 1, valueBrl: 0.05, icon: '🎮', tier: 'common', color: '#A855F7' },
  { id: 'tennis', name: 'Tennis', namePt: 'Tênis', coins: 1, valueBrl: 0.05, icon: '🎾', tier: 'common', color: '#84CC16' },
  { id: 'football', name: 'Football', namePt: 'Futebol', coins: 1, valueBrl: 0.05, icon: '⚽', tier: 'common', color: '#94A3B8' },
  { id: 'weights', name: 'Weights', namePt: 'Pesos de Academia', coins: 1, valueBrl: 0.05, icon: '🏋️', tier: 'common', color: '#64748B' },
  { id: 'lightning_bolt', name: 'Lightning Bolt', namePt: 'Raio de Energia', coins: 1, valueBrl: 0.05, icon: '⚡', tier: 'common', color: '#EAB308' },
  { id: 'finger_heart', name: 'Finger Heart', namePt: 'Coração de Dedo', coins: 5, valueBrl: 0.25, icon: '🫰', tier: 'common', color: '#EC4899' },
  { id: 'panda', name: 'Panda', namePt: 'Panda Fofo', coins: 5, valueBrl: 0.25, icon: '🐼', tier: 'common', color: '#CBD5E1' },
  { id: 'mic', name: 'Mic', namePt: 'Microfone', coins: 5, valueBrl: 0.25, icon: '🎤', tier: 'common', color: '#6366F1' },
  { id: 'hand_wave', name: 'Hand Wave', namePt: 'Tchauzinho', coins: 9, valueBrl: 0.45, icon: '👋', tier: 'common', color: '#F59E0B' },

  // ==========================================
  // TIER 2: PRESENTES MÉDIOS (10 - 99 Moedas)
  // ==========================================
  { id: 'lollipop', name: 'Lollipop', namePt: 'Pirulito', coins: 10, valueBrl: 0.50, icon: '🍭', tier: 'medium', color: '#EC4899' },
  { id: 'gamepad', name: 'Gamepad', namePt: 'Controle Gamer', coins: 10, valueBrl: 0.50, icon: '🕹️', tier: 'medium', color: '#8B5CF6' },
  { id: 'capybara', name: 'Capybara', namePt: 'Capivara', coins: 10, valueBrl: 0.50, icon: '🐾', tier: 'medium', color: '#D97706' },
  { id: 'gold_rose', name: 'Golden Rose', namePt: 'Rosa de Ouro', coins: 10, valueBrl: 0.50, icon: '✨', tier: 'medium', color: '#F59E0B' },
  { id: 'perfume', name: 'Perfume', namePt: 'Perfume', coins: 20, valueBrl: 1.00, icon: '🧴', tier: 'medium', color: '#A855F7' },
  { id: 'doughnut', name: 'Doughnut', namePt: 'Rosquinha Donuts', coins: 30, valueBrl: 1.50, icon: '🍩', tier: 'medium', color: '#F43F5E' },
  { id: 'mirror', name: 'Mirror', namePt: 'Espelho de Mão', coins: 30, valueBrl: 1.50, icon: '🪞', tier: 'medium', color: '#38BDF8' },
  { id: 'little_crown', name: 'Little Crown', namePt: 'Coroazinha', coins: 99, valueBrl: 4.95, icon: '👑', tier: 'medium', color: '#EAB308' },
  { id: 'paper_crane', name: 'Paper Crane', namePt: 'Origami de Papel', coins: 99, valueBrl: 4.95, icon: '🕊️', tier: 'medium', color: '#67E8F9' },
  { id: 'cap', name: 'Cap', namePt: 'Boné TikTok', coins: 99, valueBrl: 4.95, icon: '🧢', tier: 'medium', color: '#3B82F6' },
  { id: 'confetti', name: 'Confetti', namePt: 'Confetes de Festa', coins: 100, valueBrl: 5.00, icon: '🎉', tier: 'medium', color: '#10B981' },

  // ==========================================
  // TIER 3: PRESENTES ESPECIAIS (100 - 499 Moedas)
  // ==========================================
  { id: 'heart', name: 'Heart', namePt: 'Coração Brilhante', coins: 100, valueBrl: 5.00, icon: '💖', tier: 'special', color: '#EC4899' },
  { id: 'bear', name: 'Bear Love', namePt: 'Urso do Amor', coins: 100, valueBrl: 5.00, icon: '🧸', tier: 'special', color: '#B45309' },
  { id: 'sunglasses', name: 'Sunglasses', namePt: 'Óculos Estilosos', coins: 199, valueBrl: 9.95, icon: '🕶️', tier: 'special', color: '#1E293B' },
  { id: 'love_balloon', name: 'Love Balloon', namePt: 'Balão de Coração', coins: 200, valueBrl: 10.00, icon: '🎈', tier: 'special', color: '#EF4444' },
  { id: 'goggles', name: 'Goggles', namePt: 'Óculos de Mergulho', coins: 299, valueBrl: 14.95, icon: '🥽', tier: 'special', color: '#06B6D4' },
  { id: 'corgi', name: 'Corgi', namePt: 'Cachorrinho Corgi', coins: 299, valueBrl: 14.95, icon: '🐶', tier: 'special', color: '#F59E0B' },
  { id: 'boxing_gloves', name: 'Boxing Gloves', namePt: 'Luvas de Boxe', coins: 299, valueBrl: 14.95, icon: '🥊', tier: 'special', color: '#DC2626' },
  { id: 'butterfly', name: 'Butterfly', namePt: 'Borboleta Azul', coins: 169, valueBrl: 8.45, icon: '🦋', tier: 'special', color: '#3B82F6' },

  // ==========================================
  // TIER 4: PRESENTES ÉPICOS (500 - 1.999 Moedas)
  // ==========================================
  { id: 'money_gun', name: 'Money Gun', namePt: 'Pistola de Dinheiro', coins: 500, valueBrl: 25.00, icon: '💸', tier: 'epic', color: '#10B981' },
  { id: 'vr_goggles', name: 'VR Goggles', namePt: 'Óculos Realidade Virtual', coins: 500, valueBrl: 25.00, icon: '🥽', tier: 'epic', color: '#6366F1' },
  { id: 'swan', name: 'Swan', namePt: 'Cisne Majestoso', coins: 500, valueBrl: 25.00, icon: '🦢', tier: 'epic', color: '#E2E8F0' },
  { id: 'coral', name: 'Coral', namePt: 'Recife de Coral', coins: 499, valueBrl: 24.95, icon: '🪸', tier: 'epic', color: '#FB7185' },
  { id: 'galaxy', name: 'Galaxy', namePt: 'Galáxia', coins: 1000, valueBrl: 50.00, icon: '🌌', tier: 'epic', color: '#8B5CF6' },
  { id: 'fireworks', name: 'Fireworks', namePt: 'Fogos de Artifício', coins: 1088, valueBrl: 54.40, icon: '🎆', tier: 'epic', color: '#F59E0B' },
  { id: 'magic_mirror', name: 'Magic Mirror', namePt: 'Espelho Mágico', coins: 1000, valueBrl: 50.00, icon: '🪞', tier: 'epic', color: '#C084FC' },
  { id: 'disco_ball', name: 'Disco Ball', namePt: 'Globo de Discoteca', coins: 1000, valueBrl: 50.00, icon: '🪩', tier: 'epic', color: '#CBD5E1' },
  { id: 'whale_diving', name: 'Whale Diving', namePt: 'Baleia Mergulhando', coins: 2150, valueBrl: 107.50, icon: '🐋', tier: 'epic', color: '#0EA5E9' },

  // ==========================================
  // TIER 5: PRESENTES LENDÁRIOS / LUXO (2.000+ Moedas)
  // ==========================================
  { id: 'ferris_wheel', name: 'Ferris Wheel', namePt: 'Roda Gigante', coins: 3000, valueBrl: 150.00, icon: '🎡', tier: 'legendary', color: '#EC4899' },
  { id: 'motorcycle', name: 'Motorcycle', namePt: 'Super Motocicleta', coins: 2988, valueBrl: 149.40, icon: '🏍️', tier: 'legendary', color: '#EF4444' },
  { id: 'flying_jet', name: 'Flying Jet', namePt: 'Jato Particular', coins: 4888, valueBrl: 244.40, icon: '✈️', tier: 'legendary', color: '#38BDF8' },
  { id: 'shooting_star', name: 'Shooting Star', namePt: 'Chuva de Estrelas', coins: 5000, valueBrl: 250.00, icon: '🌠', tier: 'legendary', color: '#FBBF24' },
  { id: 'falcon', name: 'Falcon', namePt: 'Falcão Dourado', coins: 10999, valueBrl: 549.95, icon: '🦅', tier: 'legendary', color: '#D97706' },
  { id: 'interstellar', name: 'Interstellar', namePt: 'Interestelar', coins: 10000, valueBrl: 500.00, icon: '🚀', tier: 'legendary', color: '#6366F1' },
  { id: 'planet', name: 'Planet', namePt: 'Planeta Cósmico', coins: 15000, valueBrl: 750.00, icon: '🪐', tier: 'legendary', color: '#A855F7' },
  { id: 'castle', name: 'Castle', namePt: 'Castelo de Fantasia', coins: 20000, valueBrl: 1000.00, icon: '🏰', tier: 'legendary', color: '#EAB308' },
  { id: 'phoenix', name: 'Phoenix', namePt: 'Fênix de Fogo', coins: 25999, valueBrl: 1299.95, icon: '🔥', tier: 'legendary', color: '#EA580C' },
  { id: 'lion', name: 'Lion', namePt: 'Leão Lendário', coins: 29999, valueBrl: 1499.95, icon: '🦁', tier: 'legendary', color: '#F59E0B' },
  { id: 'tiktok_shuttle', name: 'TikTok Shuttle', namePt: 'Ônibus Espacial TikTok', coins: 34999, valueBrl: 1749.95, icon: '🛸', tier: 'legendary', color: '#06B6D4' },
  { id: 'tiktok_universe', name: 'TikTok Universe', namePt: 'Universo TikTok', coins: 44999, valueBrl: 2249.95, icon: '✨', tier: 'legendary', color: '#EC4899' }
];

export const GIFT_TIERS = {
  common: { label: 'Comuns (1-9 💎)', color: '#38BDF8', range: '1 - 9 moedas' },
  medium: { label: 'Médios (10-99 💎)', color: '#A855F7', range: '10 - 99 moedas' },
  special: { label: 'Especiais (100-499 💎)', color: '#EC4899', range: '100 - 499 moedas' },
  epic: { label: 'Épicos (500-1.999 💎)', color: '#10B981', range: '500 - 1.999 moedas' },
  legendary: { label: 'Lendários (2.000+ 💎)', color: '#F59E0B', range: '2.000+ moedas' }
};

// Mapa rápido por id, nome em inglês ou nome em português (em caixa baixa)
const giftsMap = new Map();
TIKTOK_GIFTS.forEach(g => {
  giftsMap.set(g.id.toLowerCase(), g);
  giftsMap.set(g.name.toLowerCase(), g);
  giftsMap.set(g.namePt.toLowerCase(), g);
});

// Casos especiais conhecidos do TikTok Live Connector
giftsMap.set('rosa', giftsMap.get('rose'));
giftsMap.set('rosas', giftsMap.get('rose'));
giftsMap.set('leao', giftsMap.get('lion'));
giftsMap.set('leão', giftsMap.get('lion'));
giftsMap.set('coracao', giftsMap.get('heart'));
giftsMap.set('coração', giftsMap.get('heart'));
giftsMap.set('universo', giftsMap.get('tiktok_universe'));
giftsMap.set('universo tiktok', giftsMap.get('tiktok_universe'));
giftsMap.set('galaxia', giftsMap.get('galaxy'));
giftsMap.set('galáxia', giftsMap.get('galaxy'));
giftsMap.set('foguete', giftsMap.get('interstellar'));

/**
 * Busca presente pelo nome ou ID
 */
export function findGift(nameOrId) {
  if (!nameOrId) return null;
  const key = String(nameOrId).trim().toLowerCase();
  return giftsMap.get(key) || null;
}

/**
 * Calcula o valor exato em R$ e moedas para um determinado presente
 */
export function getGiftValue(giftName, quantity = 1, diamondCount = 0) {
  const q = Math.max(1, Number(quantity) || 1);
  const found = findGift(giftName);

  if (found) {
    return {
      gift: found,
      coins: found.coins * q,
      valueBrl: Number((found.valueBrl * q).toFixed(2)),
      icon: found.icon,
      formattedName: found.namePt
    };
  }

  // Fallback baseado em diamantes ou valor padrão (1 diamante = R$ 0.05)
  const coins = Number(diamondCount) > 0 ? Number(diamondCount) : 1;
  const valueBrl = Number((coins * q * 0.05).toFixed(2));

  return {
    gift: null,
    coins: coins * q,
    valueBrl: valueBrl,
    icon: '🎁',
    formattedName: giftName || 'Presente'
  };
}
