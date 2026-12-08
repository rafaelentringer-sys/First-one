const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Lives
  getLives: (filters) => ipcRenderer.invoke('db:getLives', filters),
  addLive: (data) => ipcRenderer.invoke('db:addLive', data),
  updateLive: (id, data) => ipcRenderer.invoke('db:updateLive', id, data),
  deleteLive: (id) => ipcRenderer.invoke('db:deleteLive', id),

  // Gifts
  getGifts: (liveId) => ipcRenderer.invoke('db:getGifts', liveId),
  addGift: (data) => ipcRenderer.invoke('db:addGift', data),
  getTopDonors: (liveId, limit) => ipcRenderer.invoke('db:getTopDonors', liveId, limit),

  // Games
  getGames: () => ipcRenderer.invoke('db:getGames'),
  addGame: (data) => ipcRenderer.invoke('db:addGame', data),
  updateGame: (id, data) => ipcRenderer.invoke('db:updateGame', id, data),
  deleteGame: (id) => ipcRenderer.invoke('db:deleteGame', id),

  // Live Games
  getLiveGames: (liveId) => ipcRenderer.invoke('db:getLiveGames', liveId),
  linkGameToLive: (liveId, gameId) => ipcRenderer.invoke('db:linkGameToLive', liveId, gameId),
  unlinkGameFromLive: (id) => ipcRenderer.invoke('db:unlinkGameFromLive', id),

  // Goals
  getGoals: () => ipcRenderer.invoke('db:getGoals'),
  addGoal: (data) => ipcRenderer.invoke('db:addGoal', data),
  updateGoal: (id, data) => ipcRenderer.invoke('db:updateGoal', id, data),
  deleteGoal: (id) => ipcRenderer.invoke('db:deleteGoal', id),

  // Stats & History
  getStats: () => ipcRenderer.invoke('db:getStats'),
  getHistory: (limit) => ipcRenderer.invoke('db:getHistory', limit),

  // Utilities
  launchGame: (urlOrPath) => ipcRenderer.invoke('app:launchGame', urlOrPath),

  // === REAL-TIME TIKTOK ===
  tiktokConnect: (username) => ipcRenderer.invoke('tiktok:connect', username),
  tiktokDisconnect: () => ipcRenderer.invoke('tiktok:disconnect'),
  tiktokGetStatus: () => ipcRenderer.invoke('tiktok:getStatus'),
  tiktokGetRealtimeData: () => ipcRenderer.invoke('tiktok:getRealtimeData'),
  tiktokSyncToDb: (liveId) => ipcRenderer.invoke('tiktok:syncToDb', liveId),

  // Listen for real-time push events from main process
  onTiktokEvent: (callback) => {
    const handler = (_, eventType, data) => callback(eventType, data);
    ipcRenderer.on('tiktok:event', handler);
    return () => ipcRenderer.removeListener('tiktok:event', handler);
  }
});
