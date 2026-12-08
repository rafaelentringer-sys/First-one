const { app, BrowserWindow } = require('electron');
const path = require('path');

app.whenReady().then(() => {
  const win = new BrowserWindow({
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'electron/preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  win.webContents.on('console-message', (e, level, msg, line, sourceId) => {
    console.log('[RENDERER CONSOLE]', msg, 'at line', line, 'source:', sourceId);
  });

  win.webContents.on('did-fail-load', (e, code, desc, url) => {
    console.log('[DID FAIL LOAD]', code, desc, url);
  });

  win.webContents.on('did-finish-load', () => {
    console.log('[DID FINISH LOAD]');
    setTimeout(async () => {
      try {
        const rootHtml = await win.webContents.executeJavaScript('document.getElementById("root") ? document.getElementById("root").innerHTML : "NO ROOT"');
        console.log('[ROOT INNER HTML LENGTH]:', rootHtml.length);
        console.log('[ROOT PREVIEW]:', rootHtml.substring(0, 300));
      } catch (err) {
        console.error('[EXEC JS ERR]:', err);
      }
      app.quit();
    }, 1500);
  });

  win.loadFile(path.join(__dirname, 'dist/index.html'));
});
