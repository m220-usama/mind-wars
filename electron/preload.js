const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('wyDesktop', {
  check: () => ipcRenderer.invoke('wy-update-check'),
  download: () => ipcRenderer.invoke('wy-update-download'),
  install: () => ipcRenderer.invoke('wy-update-install'),
  onProgress: cb => ipcRenderer.on('wy-update-progress', (e, p) => { try { cb(p); } catch (x) {} })
});
