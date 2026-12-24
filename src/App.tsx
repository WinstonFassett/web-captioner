import React, { useState, useEffect } from 'react';
import { useRecordingStore } from './stores/recordingStore';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { AppHeader } from './components/AppHeader';
import { CaptionDisplay } from './components/CaptionDisplay';
import { RecordingToolbar } from './components/RecordingToolbar';
import { SettingsModal } from './components/SettingsModal';
import { CopyFeedback } from './components/CopyFeedback';
import { UnsupportedBrowser } from './components/UnsupportedBrowser';

function App() {
  const [showSettings, setShowSettings] = useState(false);
  const { isSupported, hasUserInitiatedRecording } = useRecordingStore();
  
  // Initialize speech recognition
  const { startListening } = useSpeechRecognition();

  // Auto-start recording if user had it enabled previously
  useEffect(() => {
    if (isSupported && hasUserInitiatedRecording) {
      // Small delay to ensure everything is initialized
      const timer = setTimeout(() => {
        startListening();
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [isSupported, hasUserInitiatedRecording, startListening]);

  if (!isSupported) {
    return <UnsupportedBrowser />;
  }

  return (
    <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden">
      <CopyFeedback />
      
      <AppHeader onSettingsClick={() => setShowSettings(true)} />
      <main className="flex-1 min-h-0 w-full max-w-6xl mx-auto px-4 flex flex-col">
        <CaptionDisplay />
        <RecordingToolbar />
      </main>

      <SettingsModal 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)} 
      />
    </div>
  );
}

export default App;
