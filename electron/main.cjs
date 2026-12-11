const { app, BrowserWindow, ipcMain, globalShortcut } = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');

let mainWindow = null;

function getDraftsDir() {
  return path.join(app.getPath('userData'), 'drafts');
}
function getDraftBackupFile() {
  return path.join(getDraftsDir(), 'autosave-draft.json');
}
function ensureDraftsDir() {
  const dir = getDraftsDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    title: 'Независимый писатель',
    width: 1200,
    height: 800,
    icon: path.join(__dirname, '../build/icon.png'),
    autoHideMenuBar: true,
    fullscreenable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  if (app.isPackaged) {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  } else {
    mainWindow.loadURL('http://localhost:3000');
  }

  mainWindow.on('focus', () => {
    globalShortcut.register('F11', () => {
      if (mainWindow) {
        mainWindow.setFullScreen(!mainWindow.isFullScreen());
      }
    });
  });

  mainWindow.on('blur', () => {
    globalShortcut.unregister('F11');
  });

  mainWindow.on('enter-full-screen', () => {
    if (mainWindow) {
      mainWindow.webContents.send('fullscreen-changed', true);
    }
  });

  mainWindow.on('leave-full-screen', () => {
    if (mainWindow) {
      mainWindow.webContents.send('fullscreen-changed', false);
    }
  });

  mainWindow.on('closed', () => {
    globalShortcut.unregister('F11');
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  if (app.isPackaged) {
    try {
      autoUpdater.checkForUpdatesAndNotify();
    } catch (e) {
      console.warn('Auto-updater check failed', e);
    }
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

ipcMain.on('toggle-fullscreen', () => {
  if (mainWindow) {
    mainWindow.setFullScreen(!mainWindow.isFullScreen());
  }
});

ipcMain.handle('save-draft-backup', (_, content, title) => {
  try {
    ensureDraftsDir();
    const payload = { content, title, savedAt: Date.now() };
    fs.writeFileSync(getDraftBackupFile(), JSON.stringify(payload, null, 2), 'utf8');
    return { ok: true };
  } catch (e) {
    console.warn('Failed to save draft backup', e);
    return { ok: false };
  }
});

ipcMain.handle('load-draft-backup', () => {
  try {
    const file = getDraftBackupFile();
    if (!fs.existsSync(file)) return null;
    const raw = fs.readFileSync(file, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
