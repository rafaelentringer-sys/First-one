const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const db = require('./database');
const tiktok = require('./tiktokConnector');

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    title: 'LiveStream Hub',
    backgroundColor: '#0F0F1A',
    show: true,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.setMenuBarVisibility(false);

  const isDev = process.env.NODE_ENV === 'development';
  const distPath = path.join(__dirname, '../dist/index.html');
  const distExists = require('fs').existsSync(distPath);

  if (isDev || !distExists) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(distPath);
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.focus();
  });

  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('Failed to load window:', errorCode, errorDescription);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Enviar evento TikTok para o renderer
function sendToRenderer(eventType, data) {
  if (mainWindow && mainWindow.webContents && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('tiktok:event', eventType, data);
  }
}

process.on('uncaughtException', (err) => {
  console.error('[Main uncaughtException]:', err);
});

process.on('unhandledRejection', (err) => {
  console.error('[Main unhandledRejection]:', err);
});

app.whenReady().then(async () => {
  try {
    console.log('App ready, initializing database...');
    await db.initDatabase();
    console.log('Database initialized successfully');

    createWindow();

    app.on('activate', function () {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  } catch (err) {
    console.error('Error during app initialization:', err);
  }
}).catch(err => {
  console.error('whenReady rejected:', err);
});

app.on('window-all-closed', function () {
  console.log('All windows closed.');
  // Desconectar TikTok ao fechar
  tiktok.disconnect();
  if (process.platform !== 'darwin') app.quit();
});

// ============================================
// IPC Handlers - Banco de Dados
// ============================================

// Lives
ipcMain.handle('db:getLives', (_, filters) => db.getLives(filters));
ipcMain.handle('db:addLive', (_, data) => db.addLive(data));
ipcMain.handle('db:updateLive', (_, id, data) => db.updateLive(id, data));
ipcMain.handle('db:deleteLive', (_, id) => db.deleteLive(id));

// Gifts & Donors
ipcMain.handle('db:getGifts', (_, liveId) => db.getGifts(liveId));
ipcMain.handle('db:addGift', (_, data) => db.addGift(data));
ipcMain.handle('db:getTopDonors', (_, liveId, limit) => db.getTopDonors(liveId, limit));

// Games
ipcMain.handle('db:getGames', () => db.getGames());
ipcMain.handle('db:addGame', (_, data) => db.addGame(data));
ipcMain.handle('db:updateGame', (_, id, data) => db.updateGame(id, data));
ipcMain.handle('db:deleteGame', (_, id) => db.deleteGame(id));

// Live Games
ipcMain.handle('db:getLiveGames', (_, liveId) => db.getLiveGames(liveId));
ipcMain.handle('db:linkGameToLive', (_, liveId, gameId) => db.linkGameToLive(liveId, gameId));
ipcMain.handle('db:unlinkGameFromLive', (_, id) => db.unlinkGameFromLive(id));

// Goals
ipcMain.handle('db:getGoals', () => db.getGoals());
ipcMain.handle('db:addGoal', (_, data) => db.addGoal(data));
ipcMain.handle('db:updateGoal', (_, id, data) => db.updateGoal(id, data));
ipcMain.handle('db:deleteGoal', (_, id) => db.deleteGoal(id));

// Stats & History
ipcMain.handle('db:getStats', () => db.getStats());
ipcMain.handle('db:getHistory', (_, limit) => db.getHistory(limit));

// App Launch Game
ipcMain.handle('app:launchGame', async (_, urlOrPath) => {
  try {
    const target = (urlOrPath || '').trim();
    if (!target) return { success: false, error: 'Caminho vazio' };

    // Se for URL web ou file://
    if (target.startsWith('http://') || target.startsWith('https://') || target.startsWith('file://')) {
      await shell.openExternal(target);
      return { success: true };
    }

    // Se tiver query params (ex: C:\...\overlay.html?modo=demo) ou for arquivo HTML
    if (target.includes('?') || target.toLowerCase().endsWith('.html') || target.toLowerCase().endsWith('.htm')) {
      const [rawPath, queryString] = target.split('?');
      const cleanPath = path.resolve(rawPath);

      if (fs.existsSync(cleanPath)) {
        const fileUrl = pathToFileURL(cleanPath).href;
        const fullUrl = queryString ? `${fileUrl}?${queryString}` : fileUrl;
        console.log(`[Launch] Abrindo arquivo HTML no navegador: ${fullUrl}`);
        await shell.openExternal(fullUrl);
        return { success: true };
      }
    }

    // Se for arquivo ou pasta comum no disco
    const resolved = path.resolve(target);
    if (fs.existsSync(resolved)) {
      console.log(`[Launch] Abrindo caminho local: ${resolved}`);
      const err = await shell.openPath(resolved);
      if (err) {
        console.warn(`[Launch] openPath retornou erro, tentando openExternal:`, err);
        await shell.openExternal(pathToFileURL(resolved).href);
      }
      return { success: true };
    }

    // Fallback: tentar openExternal diretamente
    await shell.openExternal(target);
    return { success: true };
  } catch (error) {
    console.error('Erro ao abrir o jogo:', error);
    return { success: false, error: error.message };
  }
});

// ============================================
// IPC Handlers - TikTok Real-Time
// ============================================

ipcMain.handle('tiktok:connect', async (_, username) => {
  console.log(`[IPC] tiktok:connect -> @${username}`);
  try {
    const result = await tiktok.connect(username, (eventType, data) => {
      // Forward every TikTok event to the renderer
      sendToRenderer(eventType, data);
    });
    return result;
  } catch (err) {
    console.error('[IPC] tiktok:connect error:', err);
    return { success: false, error: err.message };
  }
});

ipcMain.handle('tiktok:disconnect', () => {
  console.log('[IPC] tiktok:disconnect');
  return tiktok.disconnect();
});

ipcMain.handle('tiktok:getStatus', () => {
  return tiktok.getStatus();
});

ipcMain.handle('tiktok:getRealtimeData', () => {
  return tiktok.getRealtimeData();
});

ipcMain.handle('tiktok:syncToDb', async (_, liveId) => {
  console.log(`[IPC] tiktok:syncToDb -> live ${liveId}`);
  try {
    if (!liveId) {
      return { success: false, error: 'Nenhuma live selecionada para sincronizar' };
    }

    const syncData = tiktok.getDataForSync();
    
    // Atualizar métricas da live
    db.updateLive(liveId, {
      views: syncData.views,
      peak_viewers: syncData.peak_viewers,
      total_gifts: syncData.total_gifts,
      gift_value: syncData.gift_value
    });

    // Inserir presentes individuais dos top donors
    if (syncData.gifts && syncData.gifts.length > 0) {
      for (const gift of syncData.gifts) {
        db.addGift({
          live_id: liveId,
          donor_name: gift.donor_name,
          gift_name: gift.gift_name,
          gift_value: gift.gift_value,
          quantity: gift.quantity
        });
      }
    }

    console.log(`[IPC] Dados sincronizados: ${syncData.total_gifts} presentes, R$${syncData.gift_value.toFixed(2)}, pico ${syncData.peak_viewers} viewers`);
    return { success: true, synced: syncData };
  } catch (err) {
    console.error('[IPC] tiktok:syncToDb error:', err);
    return { success: false, error: err.message };
  }
});
