// Fallback para quando o aplicativo for aberto no navegador diretamente (sem Electron)
if (typeof window !== 'undefined' && !window.electronAPI) {
  console.log('[LiveStreamHub] Modo Navegador detectado. Ativando armazenamento local (localStorage).');

  const STORAGE_KEYS = {
    LIVES: 'lsh_lives',
    GIFTS: 'lsh_gifts',
    GAMES: 'lsh_games',
    GOALS: 'lsh_goals'
  };

  const getStored = (key, defaultVal) => {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultVal;
    } catch {
      return defaultVal;
    }
  };

  const setStored = (key, val) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.error(e);
    }
  };

  // Inicializar com dados de exemplo se estiver vazio
  if (!localStorage.getItem(STORAGE_KEYS.GAMES)) {
    setStored(STORAGE_KEYS.GAMES, [
      {
        id: 1,
        name: 'Jamal Dance Live',
        description: 'Jogo interativo no Roblox com reações a presentes da live do TikTok/YouTube',
        thumbnail: '',
        game_type: 'roblox',
        url_or_path: 'https://www.roblox.com/games/jamal-dance-live',
        notes: 'Executar junto à live do TikTok/YouTube',
        is_active: 1,
        created_at: new Date().toISOString()
      }
    ]);
  }

  if (!localStorage.getItem(STORAGE_KEYS.LIVES)) {
    setStored(STORAGE_KEYS.LIVES, [
      {
        id: 1,
        platform: 'tiktok',
        title: 'Live Interativa TikTok - Jogando Roblox',
        url: 'https://www.tiktok.com',
        status: 'active',
        started_at: new Date().toISOString(),
        views: 1250,
        peak_viewers: 430,
        total_gifts: 84,
        gift_value: 320.50,
        created_at: new Date().toISOString()
      }
    ]);
  }

  if (!localStorage.getItem(STORAGE_KEYS.GIFTS)) {
    setStored(STORAGE_KEYS.GIFTS, [
      { id: 1, live_id: 1, donor_name: 'Lucas_Gamer', gift_name: 'Rosa', gift_value: 5.0, quantity: 20 },
      { id: 2, live_id: 1, donor_name: 'Ana_Clara', gift_name: 'Leão', gift_value: 100.0, quantity: 1 },
      { id: 3, live_id: 1, donor_name: 'Pedro_123', gift_name: 'Coração', gift_value: 15.0, quantity: 3 }
    ]);
  }

  if (!localStorage.getItem(STORAGE_KEYS.GOALS)) {
    setStored(STORAGE_KEYS.GOALS, [
      { id: 1, title: 'Meta de Presentes da Live', target_value: 200, current_value: 84, goal_type: 'gifts', is_active: 1 }
    ]);
  }

  window.electronAPI = {
    getLives: async (filters = {}) => {
      let lives = getStored(STORAGE_KEYS.LIVES, []);
      if (filters.status) lives = lives.filter(l => l.status === filters.status);
      if (filters.platform) lives = lives.filter(l => l.platform === filters.platform);
      return lives;
    },
    addLive: async (data) => {
      const lives = getStored(STORAGE_KEYS.LIVES, []);
      const newLive = {
        id: Date.now(),
        views: 0,
        peak_viewers: 0,
        total_gifts: 0,
        gift_value: 0,
        created_at: new Date().toISOString(),
        started_at: data.status === 'active' ? new Date().toISOString() : null,
        ...data
      };
      lives.unshift(newLive);
      setStored(STORAGE_KEYS.LIVES, lives);
      return newLive;
    },
    updateLive: async (id, data) => {
      const lives = getStored(STORAGE_KEYS.LIVES, []);
      const idx = lives.findIndex(l => l.id === id);
      if (idx !== -1) {
        lives[idx] = { ...lives[idx], ...data };
        setStored(STORAGE_KEYS.LIVES, lives);
        return true;
      }
      return false;
    },
    deleteLive: async (id) => {
      const lives = getStored(STORAGE_KEYS.LIVES, []);
      setStored(STORAGE_KEYS.LIVES, lives.filter(l => l.id !== id));
      return true;
    },
    getGifts: async (liveId) => {
      const gifts = getStored(STORAGE_KEYS.GIFTS, []);
      return gifts.filter(g => g.live_id === liveId);
    },
    addGift: async (data) => {
      const gifts = getStored(STORAGE_KEYS.GIFTS, []);
      const newGift = { id: Date.now(), created_at: new Date().toISOString(), ...data };
      gifts.push(newGift);
      setStored(STORAGE_KEYS.GIFTS, gifts);

      // Atualizar live
      const lives = getStored(STORAGE_KEYS.LIVES, []);
      const live = lives.find(l => l.id === data.live_id);
      if (live) {
        live.total_gifts = (live.total_gifts || 0) + (data.quantity || 1);
        live.gift_value = (live.gift_value || 0) + ((data.gift_value || 0) * (data.quantity || 1));
        setStored(STORAGE_KEYS.LIVES, lives);
      }
      return newGift.id;
    },
    getTopDonors: async (liveId, limit = 10) => {
      let gifts = getStored(STORAGE_KEYS.GIFTS, []);
      if (liveId) gifts = gifts.filter(g => g.live_id === liveId);
      const donorMap = {};
      gifts.forEach(g => {
        const name = g.donor_name || 'Anônimo';
        if (!donorMap[name]) donorMap[name] = { donor_name: name, total_value: 0, total_gifts: 0 };
        donorMap[name].total_value += (g.gift_value || 0) * (g.quantity || 1);
        donorMap[name].total_gifts += (g.quantity || 1);
      });
      return Object.values(donorMap).sort((a, b) => b.total_value - a.total_value).slice(0, limit);
    },
    getGames: async () => {
      return getStored(STORAGE_KEYS.GAMES, []);
    },
    addGame: async (data) => {
      const games = getStored(STORAGE_KEYS.GAMES, []);
      const newGame = { id: Date.now(), is_active: 1, created_at: new Date().toISOString(), ...data };
      games.unshift(newGame);
      setStored(STORAGE_KEYS.GAMES, games);
      return newGame;
    },
    updateGame: async (id, data) => {
      const games = getStored(STORAGE_KEYS.GAMES, []);
      const idx = games.findIndex(g => g.id === id);
      if (idx !== -1) {
        games[idx] = { ...games[idx], ...data };
        setStored(STORAGE_KEYS.GAMES, games);
        return true;
      }
      return false;
    },
    deleteGame: async (id) => {
      const games = getStored(STORAGE_KEYS.GAMES, []);
      setStored(STORAGE_KEYS.GAMES, games.filter(g => g.id !== id));
      return true;
    },
    getLiveGames: async () => [],
    linkGameToLive: async () => ({}),
    unlinkGameFromLive: async () => true,
    getGoals: async () => {
      return getStored(STORAGE_KEYS.GOALS, []);
    },
    addGoal: async (data) => {
      const goals = getStored(STORAGE_KEYS.GOALS, []);
      const newGoal = { id: Date.now(), is_active: 1, created_at: new Date().toISOString(), ...data };
      goals.push(newGoal);
      setStored(STORAGE_KEYS.GOALS, goals);
      return newGoal;
    },
    updateGoal: async (id, data) => {
      const goals = getStored(STORAGE_KEYS.GOALS, []);
      const idx = goals.findIndex(g => g.id === id);
      if (idx !== -1) {
        goals[idx] = { ...goals[idx], ...data };
        setStored(STORAGE_KEYS.GOALS, goals);
        return true;
      }
      return false;
    },
    deleteGoal: async (id) => {
      const goals = getStored(STORAGE_KEYS.GOALS, []);
      setStored(STORAGE_KEYS.GOALS, goals.filter(g => g.id !== id));
      return true;
    },
    getStats: async () => {
      const lives = getStored(STORAGE_KEYS.LIVES, []);
      const totalViews = lives.reduce((acc, l) => acc + (l.views || 0), 0);
      const totalGifts = lives.reduce((acc, l) => acc + (l.total_gifts || 0), 0);
      const totalGiftValue = lives.reduce((acc, l) => acc + (l.gift_value || 0), 0);
      return {
        totalLives: lives.length,
        totalViews,
        totalGifts,
        totalGiftValue,
        avgViewers: lives.length > 0 ? Math.round(totalViews / lives.length) : 0,
        avgDuration: 45
      };
    },
    getHistory: async (limit = 10) => {
      const lives = getStored(STORAGE_KEYS.LIVES, []);
      return lives.slice(0, limit);
    },
    launchGame: async (urlOrPath) => {
      if (urlOrPath) {
        window.open(urlOrPath, '_blank');
      }
      return { success: true };
    },
    tiktokConnect: async (username) => {
      console.log('[BrowserMock] tiktokConnect -> @' + username);
      return { success: true, username };
    },
    tiktokDisconnect: async () => {
      console.log('[BrowserMock] tiktokDisconnect');
      return { success: true };
    },
    tiktokGetStatus: async () => ({ connected: false }),
    tiktokGetRealtimeData: async () => ({}),
    tiktokSyncToDb: async (liveId) => {
      console.log('[BrowserMock] tiktokSyncToDb -> live ' + liveId);
      return { success: true };
    },
    onTiktokEvent: (callback) => {
      // Retorna função de cleanup vazia
      return () => {};
    }
  };
}
