import { useCallback } from 'react';
import { useApp } from '../context/AppContext';

export function useLiveData() {
  const { state, dispatch, actions, loadAllData, addNotification } = useApp();

  const refreshLives = useCallback(async () => {
    if (window.electronAPI) {
      const lives = await window.electronAPI.getLives();
      dispatch({ type: actions.SET_LIVES, payload: lives });
    }
  }, [dispatch, actions]);

  const refreshGames = useCallback(async () => {
    if (window.electronAPI) {
      const games = await window.electronAPI.getGames();
      dispatch({ type: actions.SET_GAMES, payload: games });
    }
  }, [dispatch, actions]);

  const refreshGoals = useCallback(async () => {
    if (window.electronAPI) {
      const goals = await window.electronAPI.getGoals();
      dispatch({ type: actions.SET_GOALS, payload: goals });
    }
  }, [dispatch, actions]);

  const refreshStats = useCallback(async () => {
    if (window.electronAPI) {
      const stats = await window.electronAPI.getStats();
      dispatch({ type: actions.SET_STATS, payload: stats });
    }
  }, [dispatch, actions]);

  // CRUD Operations
  const createLive = async (liveData) => {
    if (window.electronAPI) {
      await window.electronAPI.addLive(liveData);
      await refreshLives();
      addNotification('success', 'Live criada com sucesso!');
    }
  };

  const updateLive = async (id, liveData) => {
    if (window.electronAPI) {
      await window.electronAPI.updateLive(id, liveData);
      await refreshLives();
      addNotification('success', 'Live atualizada com sucesso!');
    }
  };

  const deleteLive = async (id) => {
    if (window.electronAPI) {
      await window.electronAPI.deleteLive(id);
      await refreshLives();
      addNotification('success', 'Live removida.');
    }
  };

  const createGame = async (gameData) => {
    if (window.electronAPI) {
      await window.electronAPI.addGame(gameData);
      await refreshGames();
      addNotification('success', 'Jogo adicionado com sucesso!');
    }
  };

  const updateGame = async (id, gameData) => {
    if (window.electronAPI) {
      await window.electronAPI.updateGame(id, gameData);
      await refreshGames();
      addNotification('success', 'Jogo atualizado com sucesso!');
    }
  };

  const deleteGame = async (id) => {
    if (window.electronAPI) {
      await window.electronAPI.deleteGame(id);
      await refreshGames();
      addNotification('success', 'Jogo removido.');
    }
  };

  const linkGame = async (liveId, gameId) => {
    if (window.electronAPI) {
      await window.electronAPI.linkGameToLive(liveId, gameId);
      addNotification('success', 'Jogo vinculado à live.');
    }
  };

  const unlinkGame = async (liveId, gameId) => {
    if (window.electronAPI) {
      await window.electronAPI.unlinkGameFromLive(liveId, gameId);
      addNotification('info', 'Jogo desvinculado.');
    }
  };

  return {
    lives: state.lives,
    currentLive: state.currentLive,
    games: state.games,
    goals: state.goals,
    stats: state.stats,
    history: state.history,
    isLoading: state.isLoading,
    refreshLives,
    refreshGames,
    refreshGoals,
    refreshStats,
    createLive,
    updateLive,
    deleteLive,
    createGame,
    updateGame,
    deleteGame,
    linkGame,
    unlinkGame
  };
}
