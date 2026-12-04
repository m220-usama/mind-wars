const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let autoUpdater = null;
try { autoUpdater = require('electron-updater').autoUpdater; } catch (e) { autoUpdater = null; }
let win = null;
// the update is only downloaded after the player agrees, never on its own
if (autoUpdater) {
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = false;
  autoUpdater.logger = null;
  // development runs only: a local test feed, never honoured in the packaged app
  if (!app.isPackaged && process.env.WY_UPDATE_TEST_URL) {
    autoUpdater.forceDevUpdateConfig = true;
    autoUpdater.setFeedURL({ provider: 'generic', url: process.env.WY_UPDATE_TEST_URL });
  }
}
const live = () => !!autoUpdater && (app.isPackaged || !!process.env.WY_UPDATE_TEST_URL);

ipcMain.handle('wy-update-check', async () => {
  if (!live()) return { available: false };
  try {
    const r = await autoUpdater.checkForUpdates();
    const info = r && r.updateInfo;
    const available = !!(r && r.isUpdateAvailable);
    return { available, version: info ? info.version : null };
  } catch (e) { return { available: false, error: String(e && e.message || e) }; }
});
ipcMain.handle('wy-update-download', async () => {
  if (!live()) return { ok: false };
  try {
    autoUpdater.removeAllListeners('download-progress');
    autoUpdater.on('download-progress', p => {
      if (win && !win.isDestroyed()) win.webContents.send('wy-update-progress', Math.round(p.percent || 0));
    });
    await autoUpdater.downloadUpdate();
    return { ok: true };
  } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
});
ipcMain.handle('wy-update-install', () => {
  if (!live()) return false;
  // closes the app, runs the installer and starts the new version
  autoUpdater.quitAndInstall(false, true);
  return true;
});

function createWindow() {
  win = new BrowserWindow({
    width: 1100,
    height: 800,
    title: "Waay War",
    autoHideMenuBar: true,
    backgroundColor: '#1b2a49',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  win.loadFile(path.join(__dirname, 'game', 'index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
