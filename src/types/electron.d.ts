export {};

interface ElectronAPI {
  toggleFullscreen: () => Promise<boolean>;
  onFullscreenChange: (callback: (isFullscreen: boolean) => void) => () => void;
  saveDraftBackup: (content: string, title: string) => Promise<{ ok: boolean }>;
  loadDraftBackup: () => Promise<{ content: string; title: string; savedAt: number } | null>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
