import { useState, useEffect, useCallback, useRef } from 'react';
import { getGiftValue } from '../utils/tiktokGifts';

const INITIAL_REALTIME_DATA = {
  viewers: 0,
  likes: 0,
  totalGifts: 0,
  totalGiftValue: 0,
  peakViewers: 0,
  gifts: [],
  comments: [],
  topDonors: {},
  username: ''
};

export function useRealtimeData() {
  const [connectionStatus, setConnectionStatus] = useState('disconnected'); // 'disconnected' | 'connecting' | 'connected'
  const [realtimeData, setRealtimeData] = useState(INITIAL_REALTIME_DATA);
  const [connectedUser, setConnectedUser] = useState('');
  const mockTimerRef = useRef(null);

  // Manipulador principal de eventos recebidos do TikTok
  const handleEvent = useCallback((eventOrType, payload, extraData) => {
    let type = '';
    let data = null;

    if (typeof eventOrType === 'string') {
      type = eventOrType;
      data = payload;
    } else if (eventOrType && typeof eventOrType === 'object') {
      if (eventOrType.type) {
        type = eventOrType.type;
        data = eventOrType.data !== undefined ? eventOrType.data : eventOrType;
      } else if (typeof payload === 'string') {
        type = payload;
        data = extraData;
      } else if (payload && typeof payload === 'object' && payload.type) {
        type = payload.type;
        data = payload.data !== undefined ? payload.data : payload;
      }
    }

    if (!type && typeof eventOrType === 'string') {
      type = eventOrType;
    }

    if (!type) return;

    const normalizedType = type.toLowerCase();

    switch (normalizedType) {
      case 'viewers':
      case 'viewer':
      case 'roomuser':
      case 'member': {
        const count = typeof data === 'number'
          ? data
          : Number(data?.viewerCount ?? data?.viewers ?? data?.count ?? 0);

        setRealtimeData(prev => ({
          ...prev,
          viewers: count,
          peakViewers: Math.max(prev.peakViewers || 0, count)
        }));
        break;
      }

      case 'gift': {
        if (!data) return;
        const donorName = data.nickname || data.uniqueId || data.username || data.donor_name || 'Anônimo';
        const giftName = data.giftName || data.gift_name || data.name || 'Presente';
        const quantity = Number(data.repeatCount || data.quantity || data.count || 1);

        // Cálculo de valor em R$ com precisão oficial do Catálogo TikTok
        let value = 0;
        const catalogInfo = getGiftValue(giftName, quantity, data.diamondCount || data.coins || 0);

        if (typeof data.value === 'number') {
          value = data.value;
        } else if (typeof data.gift_value === 'number') {
          value = data.gift_value;
        } else if (typeof data.giftValue === 'number') {
          value = data.giftValue;
        } else {
          value = catalogInfo.valueBrl;
        }

        const newGift = {
          id: data.id || data.msgId || `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          username: donorName,
          giftName: giftName,
          quantity: quantity,
          value: value,
          giftPictureUrl: data.giftPictureUrl || data.gift_picture_url || null,
          timestamp: Date.now()
        };

        setRealtimeData(prev => {
          const currentDonors = { ...(prev.topDonors || {}) };
          const existingDonor = currentDonors[donorName] || {
            username: donorName,
            totalValue: 0,
            totalGifts: 0
          };

          const updatedDonor = {
            username: donorName,
            totalValue: Number(((existingDonor.totalValue || 0) + value).toFixed(2)),
            totalGifts: (existingDonor.totalGifts || 0) + quantity
          };

          currentDonors[donorName] = updatedDonor;

          return {
            ...prev,
            totalGifts: (prev.totalGifts || 0) + quantity,
            totalGiftValue: Number(((prev.totalGiftValue || 0) + value).toFixed(2)),
            gifts: [newGift, ...(prev.gifts || [])].slice(0, 20),
            topDonors: currentDonors
          };
        });
        break;
      }

      case 'like': {
        const total = data?.totalLikes ?? data?.totalLikeCount;
        const count = typeof data === 'number'
          ? data
          : Number(data?.likeCount ?? data?.likes ?? data?.count ?? 1);

        setRealtimeData(prev => ({
          ...prev,
          likes: total !== undefined ? Number(total) : ((prev.likes || 0) + count)
        }));
        break;
      }

      case 'chat':
      case 'comment': {
        if (!data) return;
        const newComment = {
          id: data.id || data.msgId || `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          username: data.nickname || data.uniqueId || data.username || 'Anônimo',
          comment: data.comment || data.message || data.text || '',
          timestamp: Date.now()
        };

        setRealtimeData(prev => ({
          ...prev,
          comments: [...(prev.comments || []), newComment].slice(-30)
        }));
        break;
      }

      case 'connected': {
        setConnectionStatus('connected');
        if (data?.username) {
          setConnectedUser(data.username);
        }
        break;
      }

      case 'disconnected': {
        setConnectionStatus('disconnected');
        break;
      }

      default:
        break;
    }
  }, []);

  // Escuta de eventos do Electron com limpeza ao desmontar
  useEffect(() => {
    if (window.electronAPI && typeof window.electronAPI.onTiktokEvent === 'function') {
      const cleanup = window.electronAPI.onTiktokEvent(handleEvent);
      return () => {
        if (typeof cleanup === 'function') {
          cleanup();
        }
      };
    }
  }, [handleEvent]);

  // Modo navegador: simulação de dados caso não esteja executando no Electron
  useEffect(() => {
    const isBrowserWithoutElectron = !window.electronAPI || typeof window.electronAPI.onTiktokEvent !== 'function';
    if (connectionStatus === 'connected' && isBrowserWithoutElectron) {
      const mockGifts = [
        { name: 'Rosa', value: 0.50, donor: 'Ana_Clara' },
        { name: 'Coração', value: 2.00, donor: 'Lucas_Gamer' },
        { name: 'Foguete', value: 25.00, donor: 'Pedro_123' },
        { name: 'Leão', value: 100.00, donor: 'Super_Donator' },
        { name: 'Café', value: 1.50, donor: 'Mariana_Silva' }
      ];

      const mockComments = [
        'Boa live! 🔥',
        'Salve streamer!',
        'Jogando muito bem hoje!',
        'Qual o próximo jogo da live?',
        'Bora bater a meta de presentes! 🚀',
        'Like like like ❤️',
        'Top demais!'
      ];

      mockTimerRef.current = setInterval(() => {
        const rand = Math.random();
        if (rand < 0.35) {
          handleEvent('viewers', Math.floor(120 + Math.random() * 50));
        } else if (rand < 0.65) {
          handleEvent('like', Math.floor(5 + Math.random() * 15));
        } else if (rand < 0.85) {
          const comment = mockComments[Math.floor(Math.random() * mockComments.length)];
          const user = `user_${Math.floor(Math.random() * 899 + 100)}`;
          handleEvent('chat', { nickname: user, comment });
        } else {
          const gift = mockGifts[Math.floor(Math.random() * mockGifts.length)];
          handleEvent('gift', {
            donor_name: gift.donor,
            gift_name: gift.name,
            quantity: 1,
            value: gift.value
          });
        }
      }, 3000);

      return () => {
        if (mockTimerRef.current) clearInterval(mockTimerRef.current);
      };
    } else {
      if (mockTimerRef.current) clearInterval(mockTimerRef.current);
    }
  }, [connectionStatus, handleEvent]);

  // Conectar ao TikTok
  const connect = useCallback(async (username) => {
    if (!username || !username.trim()) {
      return { success: false, error: 'O nome de usuário é obrigatório.' };
    }

    const cleanUsername = username.trim().replace(/^@/, '');
    setConnectionStatus('connecting');
    setConnectedUser(cleanUsername);

    try {
      if (window.electronAPI && typeof window.electronAPI.tiktokConnect === 'function') {
        const response = await window.electronAPI.tiktokConnect(cleanUsername);
        if (response && response.success === false) {
          setConnectionStatus('disconnected');
          return response;
        }
        setConnectionStatus('connected');
        setRealtimeData(prev => ({ ...prev, username: cleanUsername }));
        return response || { success: true };
      } else {
        // Fallback em modo navegador
        console.info('[useRealtimeData] Simulação ativada para @' + cleanUsername);
        setConnectionStatus('connected');
        setRealtimeData(prev => ({
          ...INITIAL_REALTIME_DATA,
          viewers: 120,
          peakViewers: 120,
          username: cleanUsername
        }));
        return { success: true, simulated: true };
      }
    } catch (err) {
      console.error('[useRealtimeData] Erro ao conectar:', err);
      setConnectionStatus('disconnected');
      return { success: false, error: err.message || 'Erro ao conectar à live.' };
    }
  }, []);

  // Desconectar do TikTok
  const disconnect = useCallback(async () => {
    setConnectionStatus('disconnected');
    if (mockTimerRef.current) clearInterval(mockTimerRef.current);

    try {
      if (window.electronAPI && typeof window.electronAPI.tiktokDisconnect === 'function') {
        return await window.electronAPI.tiktokDisconnect();
      }
    } catch (err) {
      console.error('[useRealtimeData] Erro ao desconectar:', err);
    }
  }, []);

  // Sincronizar dados em tempo real no banco de dados
  const syncToDb = useCallback(async (liveId) => {
    try {
      if (window.electronAPI && typeof window.electronAPI.tiktokSyncToDb === 'function') {
        return await window.electronAPI.tiktokSyncToDb(liveId);
      } else {
        console.warn('[useRealtimeData] tiktokSyncToDb não implementado ou não disponível neste ambiente.');
        return { success: false, error: 'Função de sincronização não disponível' };
      }
    } catch (err) {
      console.error('[useRealtimeData] Erro ao sincronizar dados:', err);
      return { success: false, error: err.message };
    }
  }, []);

  const isConnected = connectionStatus === 'connected';

  const completeRealtimeData = {
    ...realtimeData,
    username: connectedUser || realtimeData.username || ''
  };

  return {
    realtimeData: completeRealtimeData,
    connectionStatus,
    connect,
    disconnect,
    syncToDb,
    isConnected
  };
}
