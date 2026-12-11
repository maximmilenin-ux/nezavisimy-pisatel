const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  toggleFullscreen: () => {
    ipcRenderer.send('toggle-fullscreen');
  },
  onFullscreenChange: (callback) => {
    const handler = (_event, isFullscreen: boolean) => {
      callback(isFullscreen);
    };
    ipcRenderer.on('fullscreen-changed', handler);
    return () => {
      ipcRenderer.removeListener('fullscreen-changed', handler);
    };
  },
  saveDraftBackup: (content, title) => {
    return ipcRenderer.invoke('save-draft-backup', content, title);
  },
  loadDraftBackup: () => {
    return ipcRenderer.invoke('load-draft-backup');
  },
});
