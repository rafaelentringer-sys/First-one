export const PLATFORMS = {
  tiktok: { name: 'TikTok', color: '#FF0050', icon: 'Music' },
  youtube: { name: 'YouTube', color: '#FF0000', icon: 'Youtube' }
};

export const GAME_TYPES = {
  interactive: { name: 'Jogos Interativos', color: '#F59E0B', icon: 'Flame', label: 'Jogos Interativos' },
  roblox: { name: 'Roblox', color: '#00B06F', icon: 'Gamepad2', label: 'Roblox' },
  web: { name: 'Browser Game', color: '#3B82F6', icon: 'Globe', label: 'Web' },
  desktop: { name: 'Desktop Game', color: '#8B5CF6', icon: 'Monitor', label: 'Desktop' },
  link: { name: 'External Link', color: '#94A3B8', icon: 'ExternalLink', label: 'Link' }
};

export const LIVE_STATUS = {
  scheduled: { id: 'scheduled', label: 'Agendada', color: '#F59E0B' },
  active: { id: 'active', label: 'Ao Vivo', color: '#10B981' },
  ended: { id: 'ended', label: 'Encerrada', color: '#64748B' }
};

export const GOAL_TYPES = {
  gifts: { id: 'gifts', label: 'Presentes', icon: 'Gift' },
  views: { id: 'views', label: 'Espectadores', icon: 'Users' },
  donors: { id: 'donors', label: 'Doadores', icon: 'Heart' }
};

export const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: 'LayoutDashboard' },
  { path: '/lives', label: 'Lives', icon: 'Radio' },
  { path: '/history', label: 'Histórico', icon: 'History' },
  { path: '/games', label: 'Jogos', icon: 'Gamepad2' },
  { path: '/goals', label: 'Metas', icon: 'Target' },
  { path: '/settings', label: 'Configurações', icon: 'Settings' }
];
