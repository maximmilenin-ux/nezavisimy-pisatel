export type Theme = 'light' | 'paper' | 'dark';
export type ParagraphSpacing = 'tight' | 'normal' | 'airy';

export interface EditorState {
  content: string;
  theme: Theme;
  paragraphSpacing: ParagraphSpacing;
  focusMode: boolean;
  typewriterMode: boolean;
  wordCount: number;
  charCount: number;
  charCountNoSpaces: number;
}

export interface AppThemeColors {
  bg: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  toolbarBg: string;
  editorBg: string;
  counterBg: string;
}

export const THEMES: Record<Theme, AppThemeColors> = {
  light: {
    bg: '#ffffff',
    text: '#1a1a1a',
    muted: '#6b7280',
    border: '#e5e7eb',
    accent: '#2563eb',
    toolbarBg: 'rgba(255, 255, 255, 0.8)',
    editorBg: '#ffffff',
    counterBg: 'rgba(255, 255, 255, 0.6)',
  },
  paper: {
    bg: '#fbf9f4',
    text: '#2d2b25',
    muted: '#6e6b63',
    border: '#e8e4d9',
    accent: '#8a6d3b',
    toolbarBg: 'rgba(251, 249, 244, 0.8)',
    editorBg: '#fdfcf7',
    counterBg: 'rgba(251, 249, 244, 0.6)',
  },
  dark: {
    bg: '#0f172a',
    text: '#f8fafc',
    muted: '#94a3b8',
    border: '#334155',
    accent: '#3b82f6',
    toolbarBg: 'rgba(15, 23, 42, 0.8)',
    editorBg: '#0f172a',
    counterBg: 'rgba(15, 23, 42, 0.6)',
  },
};

export const STORAGE_KEY = 'nezavisimy-pisatel-content';

export const DEFAULT_STATE: EditorState = {
  content: '',
  theme: 'light',
  paragraphSpacing: 'normal',
  focusMode: false,
  typewriterMode: true,
  wordCount: 0,
  charCount: 0,
  charCountNoSpaces: 0,
};