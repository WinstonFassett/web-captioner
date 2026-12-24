import React from 'react';
import { X } from 'lucide-react';
import { useSettingsStore } from '../stores/settingsStore';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { 
    language, 
    fontSize, 
    autoScroll, 
    showTimestamps,
    sttProvider,
    deepgramApiKey,
    setLanguage,
    setFontSize,
    setAutoScroll,
    setShowTimestamps,
    setSttProvider,
    setDeepgramApiKey
  } = useSettingsStore();

  if (!isOpen) return null;

  const languages = [
    { code: 'en-US', name: 'English (US)' },
    { code: 'en-GB', name: 'English (UK)' },
    { code: 'es-ES', name: 'Spanish' },
    { code: 'fr-FR', name: 'French' },
    { code: 'de-DE', name: 'German' },
    { code: 'it-IT', name: 'Italian' },
    { code: 'pt-BR', name: 'Portuguese (Brazil)' },
    { code: 'ja-JP', name: 'Japanese' },
    { code: 'ko-KR', name: 'Korean' },
    { code: 'zh-CN', name: 'Chinese (Simplified)' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80">
      <div className="bg-background rounded-md p-6 max-w-md w-full border border-border">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-foreground">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-md border border-transparent text-muted hover:text-foreground hover:bg-surface hover:border-border transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-6">
          {/* STT Provider Selection */}
          <div>
            <label className="block text-sm font-medium text-muted mb-2">
              Speech Recognition Provider
            </label>
            <div className="flex space-x-2">
              <button
                onClick={() => setSttProvider('browser')}
                className={`flex-1 py-2 px-3 rounded-md border transition-colors ${
                  sttProvider === 'browser'
                    ? 'bg-accent border-accent text-on-accent'
                    : 'border-border-strong text-muted hover:text-foreground hover:bg-surface'
                }`}
              >
                Browser
              </button>
              <button
                onClick={() => setSttProvider('deepgram')}
                className={`flex-1 py-2 px-3 rounded-md border transition-colors ${
                  sttProvider === 'deepgram'
                    ? 'bg-accent border-accent text-on-accent'
                    : 'border-border-strong text-muted hover:text-foreground hover:bg-surface'
                }`}
              >
                Deepgram
              </button>
            </div>
          </div>

          {/* Deepgram API Key (only show when Deepgram is selected) */}
          {sttProvider === 'deepgram' && (
            <div>
              <label className="block text-sm font-medium text-muted mb-2">
                Deepgram API Key
              </label>
              <input
                type="password"
                value={deepgramApiKey}
                onChange={(e) => setDeepgramApiKey(e.target.value)}
                placeholder="Enter your Deepgram API key"
                className="w-full bg-surface border border-border-strong rounded-md p-3 text-foreground placeholder:text-muted focus:outline-none focus:border-foreground transition-colors"
              />
              <p className="text-xs text-muted mt-1">
                Get your API key from{' '}
                <a 
                  href="https://console.deepgram.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-foreground hover:text-muted underline"
                >
                  Deepgram Console
                </a>
              </p>
            </div>
          )}

          {/* Language Selection */}
          <div>
            <label className="block text-sm font-medium text-muted mb-2">
              Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-surface border border-border-strong rounded-md p-3 text-foreground focus:outline-none focus:border-foreground transition-colors"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-surface">
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          {/* Font Size */}
          <div>
            <label className="block text-sm font-medium text-muted mb-2">
              Font Size
            </label>
            <div className="flex space-x-2">
              {(['small', 'medium', 'large'] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => setFontSize(size)}
                  className={`flex-1 py-2 px-3 rounded-md border transition-colors capitalize ${
                    fontSize === size
                      ? 'bg-accent border-accent text-on-accent'
                      : 'border-border-strong text-muted hover:text-foreground hover:bg-surface'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Auto Scroll */}
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-muted">
              Auto Scroll
            </label>
            <button
              onClick={() => setAutoScroll(!autoScroll)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                autoScroll ? 'bg-accent' : 'bg-border-strong'
              }`}
            >
              <div
                className={`absolute top-1 w-4 h-4 rounded-full transition-transform ${
                  autoScroll ? 'bg-on-accent translate-x-7' : 'bg-foreground translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Show Timestamps */}
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-muted">
              Show Timestamps
            </label>
            <button
              onClick={() => setShowTimestamps(!showTimestamps)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                showTimestamps ? 'bg-accent' : 'bg-border-strong'
              }`}
            >
              <div
                className={`absolute top-1 w-4 h-4 rounded-full transition-transform ${
                  showTimestamps ? 'bg-on-accent translate-x-7' : 'bg-foreground translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};