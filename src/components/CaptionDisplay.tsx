import React from 'react';
import { AlertCircle } from 'lucide-react';
import ScrollToBottom from 'react-scroll-to-bottom';
import { useCaptionStore } from '../stores/captionStore';
import { useRecordingStore } from '../stores/recordingStore';
import { useSettingsStore } from '../stores/settingsStore';
import { CaptionItem } from './CaptionItem';

export const CaptionDisplay: React.FC = () => {
  const { captions, currentCaption } = useCaptionStore();
  const { error, hasUserInitiatedRecording } = useRecordingStore();
  const { fontSize, autoScroll } = useSettingsStore();

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'small': return 'text-xl md:text-2xl lg:text-3xl';
      case 'medium': return 'text-2xl md:text-3xl lg:text-4xl';
      case 'large': return 'text-3xl md:text-4xl lg:text-5xl';
      default: return 'text-3xl md:text-4xl lg:text-5xl';
    }
  };

  return (
    <ScrollToBottom 
      className="flex-1 min-h-0 py-4 overflow-x-hidden" 
      followButtonClassName="hidden"
      scrollViewClassName="h-full"
      mode={autoScroll ? "bottom" : "top"}>
      {error && (
        <div className="mb-6 p-4 border border-danger/50 rounded-md text-foreground flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-danger flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      
      {captions.length === 0 && !currentCaption && (
        <p className="py-4 text-2xl font-light text-muted">
          {!hasUserInitiatedRecording 
            ? 'Press record to start captioning' 
            : 'Start speaking to see live captions'
          }
        </p>
      )}

      <div className={getFontSizeClass()}>
        {captions.map((caption, index) => (
          <CaptionItem 
            key={caption.id}
            caption={caption}
            index={index}
            totalCaptions={captions.length}
          />
        ))}
        {currentCaption && (
          <CaptionItem 
            caption={{ 
              id: 'current', 
              text: currentCaption, 
              timestamp: new Date(),
              isFinal: false
            }}
            index={captions.length}
            totalCaptions={captions.length + 1}
          />
        )}
      </div>
    </ScrollToBottom>
  );
};