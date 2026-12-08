import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import { useRealtimeData } from '../hooks/useRealtimeData';

const initialState = {
  lives: [],
  currentLive: null,
  games: [],
  gifts: [],
  goals: [],
  stats: { totalViews: 0, totalGifts: 0, totalDonors: 0 },
  history: [],
  notifications: [],
  isLoading: true,
  sidebarCollapsed: false,
  gameReactions: [] // Ações disparadas para jogos pelas lives
};

const actionTypes = {
  SET_LIVES: 'SET_LIVES',
  SET_CURRENT_LIVE: 'SET_CURRENT_LIVE',
  SET_GAMES: 'SET_GAMES',
  SET_GIFTS: 'SET_GIFTS',
  SET_GOALS: 'SET_GOALS',
  SET_STATS: 'SET_STATS',
  SET_HISTORY: 'SET_HISTORY',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  SET_LOADING: 'SET_LOADING',
  TOGGLE_SIDEBAR: 'TOGGLE_SIDEBAR',
  ADD_GAME_REACTION: 'ADD_GAME_REACTION'
};

function appReducer(state, action) {
  switch (action.type) {
    case actionTypes.SET_LIVES:
      return { ...state, lives: action.payload };
    case actionTypes.SET_CURRENT_LIVE:
      return { ...state, currentLive: action.payload };
    case actionTypes.SET_GAMES:
      return { ...state, games: action.payload };
    case actionTypes.SET_GIFTS:
      return { ...state, gifts: action.payload };
    case actionTypes.SET_GOALS:
      return { ...state, goals: action.payload };
    case actionTypes.SET_STATS:
      return { ...state, stats: action.payload };
    case actionTypes.SET_HISTORY:
      return { ...state, history: action.payload };
    case actionTypes.ADD_NOTIFICATION:
      return { ...state, notifications: [...state.notifications, action.payload] };
    case actionTypes.REMOVE_NOTIFICATION:
      return { ...state, notifications: state.notifications.filter(n => n.id !== action.payload) };
    case actionTypes.SET_LOADING:
      return { ...state, isLoading: action.payload };
    case actionTypes.TOGGLE_SIDEBAR:
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };
    case actionTypes.ADD_GAME_REACTION:
      return { ...state, gameReactions: [action.payload, ...state.gameReactions].slice(0, 50) };
    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const realtime = useRealtimeData();
  const notifiedGoalsRef = useRef(new Set());
  const lastProcessedGiftIdRef = useRef(null);

  const addNotification = useCallback((type, message) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 6);
    dispatch({ type: actionTypes.ADD_NOTIFICATION, payload: { id, type, message } });
    setTimeout(() => {
      dispatch({ type: actionTypes.REMOVE_NOTIFICATION, payload: id });
    }, 5000);
  }, []);

  const loadAllData = useCallback(async () => {
    try {
      dispatch({ type: actionTypes.SET_LOADING, payload: true });
      if (window.electronAPI) {
        const [lives, games, goals, stats, history] = await Promise.all([
          window.electronAPI.getLives(),
          window.electronAPI.getGames(),
          window.electronAPI.getGoals(),
          window.electronAPI.getStats(),
          window.electronAPI.getHistory()
        ]);
        
        dispatch({ type: actionTypes.SET_LIVES, payload: lives });
        dispatch({ type: actionTypes.SET_GAMES, payload: games });
        dispatch({ type: actionTypes.SET_GOALS, payload: goals });
        dispatch({ type: actionTypes.SET_STATS, payload: stats });
        dispatch({ type: actionTypes.SET_HISTORY, payload: history });
        
        const activeLive = lives.find(l => l.status === 'active');
        if (activeLive) {
          dispatch({ type: actionTypes.SET_CURRENT_LIVE, payload: activeLive });
        }
      }
    } catch (error) {
      console.error("Failed to load data", error);
      addNotification('error', 'Falha ao carregar dados. Verifique a conexão.');
    } finally {
      dispatch({ type: actionTypes.SET_LOADING, payload: false });
    }
  }, [addNotification]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Sincronizar active live com o username conectado no TikTok
  useEffect(() => {
    if (realtime.isConnected && realtime.realtimeData?.username) {
      const activeLive = (state.lives || []).find(l => l.status === 'active');
      if (activeLive && !state.currentLive) {
        dispatch({ type: actionTypes.SET_CURRENT_LIVE, payload: activeLive });
      }
    }
  }, [realtime.isConnected, realtime.realtimeData?.username, state.lives, state.currentLive]);

  // Monitorar metas concluídas em tempo real
  useEffect(() => {
    if (!realtime.isConnected || !state.goals || state.goals.length === 0) return;

    state.goals.forEach(goal => {
      if (goal.is_active !== 1) return;

      let current = Number(goal.current_value || 0);
      if (goal.goal_type === 'gifts') {
        current += Number(realtime.realtimeData.totalGifts || 0);
      } else if (goal.goal_type === 'views') {
        current = Math.max(current, Number(realtime.realtimeData.peakViewers || realtime.realtimeData.viewers || 0));
      } else if (goal.goal_type === 'donors') {
        current += Object.keys(realtime.realtimeData.topDonors || {}).length;
      }

      const isCompleted = current >= Number(goal.target_value);
      if (isCompleted && !notifiedGoalsRef.current.has(goal.id)) {
        notifiedGoalsRef.current.add(goal.id);
        addNotification('success', `🎉 Meta alcançada ao vivo: "${goal.title}"! (${current}/${goal.target_value})`);
      }
    });
  }, [realtime.realtimeData, realtime.isConnected, state.goals, addNotification]);

  // Reagir a presentes gerando eventos para jogos interativos (Roblox / Jamal Dance)
  useEffect(() => {
    const latestGift = (realtime.realtimeData?.gifts || [])[0];
    if (latestGift && latestGift.id !== lastProcessedGiftIdRef.current) {
      lastProcessedGiftIdRef.current = latestGift.id;

      // Definir animação ou ação de jogo baseada no valor ou nome do presente
      let gameAction = 'Dança Básica';
      if (latestGift.value >= 50) {
        gameAction = 'MEGA CELEBRAÇÃO / DANÇA ESPECIAL';
      } else if (latestGift.value >= 10) {
        gameAction = 'Super Salto & Dança Rápida';
      } else if (latestGift.value >= 2) {
        gameAction = 'Giro 360º & Dança';
      }

      const reaction = {
        id: latestGift.id,
        timestamp: latestGift.timestamp || Date.now(),
        donor: latestGift.username,
        giftName: latestGift.giftName,
        quantity: latestGift.quantity,
        value: latestGift.value,
        gameAction: gameAction
      };

      dispatch({ type: actionTypes.ADD_GAME_REACTION, payload: reaction });
    }
  }, [realtime.realtimeData?.gifts]);

  const value = {
    state,
    dispatch,
    actions: actionTypes,
    loadAllData,
    addNotification,
    // Realtime exposto globalmente para todas as abas
    realtimeData: realtime.realtimeData,
    connectionStatus: realtime.connectionStatus,
    isConnected: realtime.isConnected,
    connect: realtime.connect,
    disconnect: realtime.disconnect,
    syncToDb: realtime.syncToDb
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
