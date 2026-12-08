const { WebcastPushConnection } = require('tiktok-live-connector');

let connection = null;
let onEventCallback = null;

// Estado em tempo real
const state = {
  connected: false,
  username: '',
  viewers: 0,
  likes: 0,
  gifts: [],
  totalGifts: 0,
  totalGiftValue: 0, // em R$
  totalDiamonds: 0,
  comments: [],
  topDonors: {},
  peakViewers: 0,
  startedAt: null,
  retryCount: 0
};

const DIAMOND_TO_BRL = 0.05; // 1 diamante ≈ R$0.05
const MAX_RETRIES = 3;
const RETRY_DELAY = 5000;

function resetState() {
  state.connected = false;
  state.viewers = 0;
  state.likes = 0;
  state.gifts = [];
  state.totalGifts = 0;
  state.totalGiftValue = 0;
  state.totalDiamonds = 0;
  state.comments = [];
  state.topDonors = {};
  state.peakViewers = 0;
  state.startedAt = null;
  state.retryCount = 0;
}

function emit(eventType, data) {
  if (onEventCallback) {
    try {
      onEventCallback(eventType, data);
    } catch (err) {
      console.error('[TikTok] Error in event callback:', err);
    }
  }
}

async function connectWithRetry(username) {
  while (state.retryCount < MAX_RETRIES) {
    try {
      console.log(`[TikTok] Tentativa ${state.retryCount + 1}/${MAX_RETRIES} de conectar a @${username}...`);
      
      connection = new WebcastPushConnection(username, {
        processInitialData: true,
        enableExtendedGiftInfo: true,
        enableWebsocketUpgrade: true,
        requestPollingIntervalMs: 2000,
      });

      const roomState = await connection.connect();
      console.log(`[TikTok] Conectado! Room ID: ${roomState.roomId}`);
      
      state.connected = true;
      state.username = username;
      state.startedAt = new Date().toISOString();
      state.retryCount = 0;

      emit('connected', { username, roomId: roomState.roomId });
      return true;

    } catch (err) {
      state.retryCount++;
      console.error(`[TikTok] Falha na conexão (tentativa ${state.retryCount}):`, err.message);
      
      if (state.retryCount >= MAX_RETRIES) {
        console.error('[TikTok] Máximo de tentativas atingido.');
        emit('error', { message: `Falha ao conectar após ${MAX_RETRIES} tentativas: ${err.message}` });
        return false;
      }

      emit('error', { message: `Tentativa ${state.retryCount} falhou, tentando novamente em ${RETRY_DELAY/1000}s...` });
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
    }
  }
  return false;
}

function setupEventListeners() {
  if (!connection) return;

  // Contagem de espectadores
  connection.on('roomUser', (data) => {
    state.viewers = data.viewerCount || 0;
    if (state.viewers > state.peakViewers) {
      state.peakViewers = state.viewers;
    }
    emit('viewers', { viewers: state.viewers, peakViewers: state.peakViewers });
  });

const TIKTOK_GIFT_COINS = {
  'rose': 1, 'rosa': 1, 'tiktok': 1, 'ice cream cone': 1, 'casquinha de sorvete': 1,
  'mini speaker': 1, 'gg': 1, 'tennis': 1, 'football': 1, 'weights': 1,
  'finger heart': 5, 'coração de dedo': 5, 'panda': 5, 'mic': 5, 'microfone': 5,
  'hand wave': 9, 'tchauzinho': 9, 'lollipop': 10, 'pirulito': 10, 'gamepad': 10,
  'capybara': 10, 'capivara': 10, 'golden rose': 10, 'rosa de ouro': 10,
  'perfume': 20, 'doughnut': 30, 'donut': 30, 'rosquinha': 30, 'mirror': 30,
  'little crown': 99, 'coroazinha': 99, 'paper crane': 99, 'cap': 99, 'boné': 99,
  'confetti': 100, 'heart': 100, 'coração': 100, 'bear love': 100, 'sunglasses': 199,
  'love balloon': 200, 'goggles': 299, 'corgi': 299, 'boxing gloves': 299,
  'money gun': 500, 'vr goggles': 500, 'swan': 500, 'coral': 499,
  'galaxy': 1000, 'galáxia': 1000, 'fireworks': 1088, 'magic mirror': 1000,
  'disco ball': 1000, 'whale diving': 2150, 'ferris wheel': 3000, 'roda gigante': 3000,
  'motorcycle': 2988, 'motocicleta': 2988, 'flying jet': 4888, 'shooting star': 5000,
  'falcon': 10999, 'falcão': 10999, 'interstellar': 10000, 'planet': 15000,
  'castle': 20000, 'castelo': 20000, 'phoenix': 25999, 'fênix': 25999,
  'lion': 29999, 'leão': 29999, 'tiktok shuttle': 34999, 'tiktok universe': 44999, 'universo tiktok': 44999
};

  // Presentes
  connection.on('gift', (data) => {
    const nameClean = (data.giftName || '').toLowerCase().trim();
    const fallbackCoins = TIKTOK_GIFT_COINS[nameClean] || 1;
    const diamonds = (data.diamondCount && Number(data.diamondCount) > 0) ? Number(data.diamondCount) : fallbackCoins;
    const repeatCount = Number(data.repeatCount || 1);

    const gift = {
      id: Date.now() + Math.random(),
      username: data.uniqueId || 'Anônimo',
      nickname: data.nickname || data.uniqueId || 'Anônimo',
      giftName: data.giftName || 'Presente',
      giftId: data.giftId,
      diamondCount: diamonds,
      repeatCount: repeatCount,
      value: Number((diamonds * DIAMOND_TO_BRL * repeatCount).toFixed(2)),
      timestamp: Date.now(),
      profilePictureUrl: data.profilePictureUrl || ''
    };

    // Só contabilizar gifts "finalizados" (repeatEnd) ou gifts não-repetíveis
    if (data.giftType === 1 && !data.repeatEnd) {
      // Gift repetível ainda em andamento, atualizar o último gift
      const existingIdx = state.gifts.findIndex(g => 
        g.username === gift.username && g.giftId === gift.giftId && (Date.now() - g.timestamp) < 10000
      );
      if (existingIdx >= 0) {
        state.gifts[existingIdx].repeatCount = gift.repeatCount;
        state.gifts[existingIdx].value = gift.diamondCount * DIAMOND_TO_BRL * gift.repeatCount;
      }
      return; // Não contabilizar ainda
    }

    state.gifts.unshift(gift);
    if (state.gifts.length > 50) state.gifts = state.gifts.slice(0, 50);

    state.totalGifts += gift.repeatCount;
    state.totalDiamonds += gift.diamondCount * gift.repeatCount;
    state.totalGiftValue = state.totalDiamonds * DIAMOND_TO_BRL;

    // Atualizar top donors
    const donorKey = gift.username;
    if (!state.topDonors[donorKey]) {
      state.topDonors[donorKey] = {
        username: gift.username,
        nickname: gift.nickname,
        totalDiamonds: 0,
        totalValue: 0,
        totalGifts: 0,
        profilePictureUrl: gift.profilePictureUrl
      };
    }
    state.topDonors[donorKey].totalDiamonds += gift.diamondCount * gift.repeatCount;
    state.topDonors[donorKey].totalValue = state.topDonors[donorKey].totalDiamonds * DIAMOND_TO_BRL;
    state.topDonors[donorKey].totalGifts += gift.repeatCount;

    console.log(`[TikTok] 🎁 ${gift.nickname} enviou ${gift.repeatCount}x ${gift.giftName} (${gift.diamondCount} 💎)`);
    emit('gift', gift);
  });

  // Curtidas
  connection.on('like', (data) => {
    state.likes += data.likeCount || 1;
    emit('like', { likes: state.likes, username: data.uniqueId });
  });

  // Chat
  connection.on('chat', (data) => {
    const comment = {
      username: data.uniqueId || 'Anônimo',
      nickname: data.nickname || data.uniqueId || 'Anônimo',
      message: data.comment || '',
      timestamp: Date.now(),
      profilePictureUrl: data.profilePictureUrl || ''
    };

    state.comments.unshift(comment);
    if (state.comments.length > 50) state.comments = state.comments.slice(0, 50);

    emit('chat', comment);
  });

  // Share
  connection.on('share', (data) => {
    console.log(`[TikTok] 📤 ${data.uniqueId} compartilhou a live!`);
  });

  // Follow
  connection.on('follow', (data) => {
    console.log(`[TikTok] ➕ ${data.uniqueId} seguiu!`);
  });

  // Desconexão
  connection.on('disconnected', () => {
    console.log('[TikTok] Desconectado da live.');
    state.connected = false;
    emit('disconnected', { username: state.username });
  });

  // Stream end
  connection.on('streamEnd', (actionId) => {
    console.log(`[TikTok] Live encerrada pelo streamer. (actionId: ${actionId})`);
    state.connected = false;
    emit('streamEnd', { username: state.username, actionId });
    emit('disconnected', { username: state.username, reason: 'stream_ended' });
  });

  // Erro
  connection.on('error', (err) => {
    console.error('[TikTok] Erro:', err);
    emit('error', { message: err.message || String(err) });
  });
}

module.exports = {
  connect: async (username, eventCallback) => {
    if (state.connected) {
      console.log('[TikTok] Já conectado. Desconecte primeiro.');
      return { success: false, error: 'Já conectado' };
    }

    // Limpar username ou extrair de URL de live
    username = (username || '').trim();
    const urlMatch = username.match(/tiktok\.com\/@([a-zA-Z0-9_.-]+)/i);
    if (urlMatch) {
      username = urlMatch[1];
    } else {
      username = username.replace(/^@/, '').replace(/\/.*$/, '').trim();
    }
    if (!username) {
      return { success: false, error: 'Username ou link de live inválido' };
    }

    resetState();
    state.username = username;
    onEventCallback = eventCallback || null;

    const success = await connectWithRetry(username);
    
    if (success) {
      setupEventListeners();
      return { success: true, username };
    }

    return { success: false, error: `Não foi possível conectar a @${username}` };
  },

  disconnect: () => {
    if (connection) {
      try {
        connection.disconnect();
      } catch (err) {
        console.error('[TikTok] Erro ao desconectar:', err);
      }
      connection = null;
    }
    state.connected = false;
    console.log('[TikTok] Desconectado manualmente.');
    return { success: true };
  },

  getStatus: () => ({
    connected: state.connected,
    username: state.username,
    viewers: state.viewers,
    likes: state.likes,
    totalGifts: state.totalGifts,
    totalGiftValue: state.totalGiftValue,
    totalDiamonds: state.totalDiamonds,
    peakViewers: state.peakViewers,
    startedAt: state.startedAt
  }),

  getRealtimeData: () => ({
    connected: state.connected,
    username: state.username,
    viewers: state.viewers,
    likes: state.likes,
    gifts: state.gifts.slice(0, 20),
    totalGifts: state.totalGifts,
    totalGiftValue: state.totalGiftValue,
    totalDiamonds: state.totalDiamonds,
    comments: state.comments.slice(0, 30),
    topDonors: state.topDonors,
    peakViewers: state.peakViewers,
    startedAt: state.startedAt
  }),

  // Retorna dados para salvar no DB
  getDataForSync: () => ({
    views: state.peakViewers,
    peak_viewers: state.peakViewers,
    total_gifts: state.totalGifts,
    gift_value: state.totalGiftValue,
    gifts: Object.values(state.topDonors).map(d => ({
      donor_name: d.nickname || d.username,
      gift_name: 'TikTok Gifts',
      gift_value: d.totalValue,
      quantity: d.totalGifts
    }))
  })
};
