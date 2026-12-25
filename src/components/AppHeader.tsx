import React from 'react';
import { Download, Trash2, Clipboard, Settings } from 'lucide-react';
import { useCaptionStore } from '../stores/captionStore';
import { useSettingsStore } from '../stores/settingsStore';
import { exportTranscript, generateFullTranscript, copyToClipboard, generateTranscriptText } from '../utils/textUtils';

interface AppHeaderProps {
  onSettingsClick: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ onSettingsClick }) => {
  const { captions, setCopyFeedback, clearCaptions } = useCaptionStore();
  const { showTimestamps } = useSettingsStore();

  const handleExport = () => {
    exportTranscript(captions, showTimestamps);
  };

  const handleCopyFullTranscript = async () => {
    const fullText = generateTranscriptText(captions, showTimestamps);
    const success = await copyToClipboard(fullText);
    if (success) {
      setCopyFeedback('Full transcript copied!');
    } else {
      setCopyFeedback('Failed to copy transcript');
    }
  };

  const iconButton =
    'p-2 rounded-md border border-transparent text-muted transition-colors hover:text-foreground hover:bg-surface hover:border-border disabled:opacity-40 disabled:pointer-events-none';

  return (
    <header className="flex-shrink-0 bg-background border-b border-border">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <h1 className="text-base font-semibold text-foreground">Live Captioner</h1>
        
        <div className="flex items-center space-x-1">
          <button
            onClick={handleCopyFullTranscript}
            className={iconButton}
            title="Copy full transcript"
            disabled={captions.length === 0}
          >
            <Clipboard className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleExport}
            className={iconButton}
            title="Export captions"
            disabled={captions.length === 0}
          >
            <Download className="w-4 h-4" />
          </button>
          
          <button
            onClick={clearCaptions}
            className={`${iconButton} hover:!text-danger`}
            title="Clear all captions"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <button
            onClick={onSettingsClick}
            className={iconButton}
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
