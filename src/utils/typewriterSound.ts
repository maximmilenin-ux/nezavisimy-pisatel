const SOUND_KEY = 'nezavisimy-pisatel-sound';

const VOLUME_LEVELS = {
  key: 0.65,    // обычная клавиша
  space: 0.55,  // пробел и Backspace (чуть тише, чтобы не бубнил)
  return: 0.50, // звонок возврата каретки на Enter (чтобы колокольчик звучал мягко и не бил по ушам)
};

interface AudioPool {
  audios: HTMLAudioElement[];
  index: number;
}

class TypewriterSound {
  private enabled = false;
  private pools: Record<string, AudioPool> = {};

  constructor() {
    try {
      this.enabled = localStorage.getItem(SOUND_KEY) === 'true';
    } catch {
      this.enabled = false;
    }
    this.initPools();
  }

  private initPools() {
    this.pools = {
      key: this.createPool('./sounds/key.wav', 5),
      space: this.createPool('./sounds/space.wav', 3),
      return: this.createPool('./sounds/return.wav', 2),
    };
  }

  private createPool(src: string, count: number): AudioPool {
    const audios: HTMLAudioElement[] = [];
    for (let i = 0; i < count; i++) {
      const audio = new Audio(src);
      audio.preload = 'auto';
      audios.push(audio);
    }
    return { audios, index: 0 };
  }

  private getNext(poolName: string): HTMLAudioElement | null {
    const pool = this.pools[poolName];
    if (!pool) return null;
    const audio = pool.audios[pool.index];
    pool.index = (pool.index + 1) % pool.audios.length;
    return audio;
  }

  private playAudio(audio: HTMLAudioElement, volume: number, varyRate: boolean = false) {
    if (!this.enabled || !audio) return;
    try {
      audio.currentTime = 0;
      if (varyRate) {
        audio.playbackRate = 0.96 + Math.random() * 0.08;
      } else {
        audio.playbackRate = 1;
      }
      audio.volume = Math.max(0, Math.min(1, volume));
      audio.play().catch((err) => console.error('Ошибка звука:', err));
    } catch {
      // ignore
    }
  }

  playKey() {
    if (!this.enabled) return;
    const audio = this.getNext('key');
    if (audio) {
      const volume = Math.max(0, Math.min(1, VOLUME_LEVELS.key + (Math.random() - 0.5) * 0.06));
      this.playAudio(audio, volume, true);
    }
  }

  playSpace() {
    if (!this.enabled) return;
    const audio = this.getNext('space');
    if (audio) this.playAudio(audio, VOLUME_LEVELS.space);
  }

  playEnter() {
    if (!this.enabled) return;
    const audio = this.getNext('return');
    if (audio) this.playAudio(audio, VOLUME_LEVELS.return);
  }

  init(): Promise<void> {
    return Promise.resolve();
  }

  setEnabled(val: boolean) {
    this.enabled = val;
    try {
      localStorage.setItem(SOUND_KEY, val ? 'true' : 'false');
    } catch {}
  }

  isEnabled() {
    return this.enabled;
  }

  isLoaded() {
    return true;
  }
}

export const typewriterSound = new TypewriterSound();
