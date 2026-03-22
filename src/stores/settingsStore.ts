import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  language: string;
  fontSize: 'small' | 'medium' | 'large';
  autoScroll: boolean;
  showTimestamps: boolean;
  sttProvider: 'browser' | 'deepgram';
  deepgramApiKey: string;
  
  // Actions
  setLanguage: (language: string) => void;
  setFontSize: (size: 'small' | 'medium' | 'large') => void;
  setAutoScroll: (autoScroll: boolean) => void;
  setShowTimestamps: (show: boolean) => void;
  setSttProvider: (provider: 'browser' | 'deepgram') => void;
  setDeepgramApiKey: (apiKey: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'en-US',
      fontSize: 'large',
      autoScroll: true,
      showTimestamps: true,
      sttProvider: 'browser',
      deepgramApiKey: '',

      setLanguage: (language: string) => set({ language }),
      setFontSize: (size: 'small' | 'medium' | 'large') => set({ fontSize: size }),
      setAutoScroll: (autoScroll: boolean) => set({ autoScroll }),
      setShowTimestamps: (show: boolean) => set({ showTimestamps: show }),
      setSttProvider: (provider: 'browser' | 'deepgram') => set({ sttProvider: provider }),
      setDeepgramApiKey: (apiKey: string) => set({ deepgramApiKey: apiKey })
    }),
    {
      name: 'settings-store'
    }
  )
);