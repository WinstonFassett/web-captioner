import { useEffect } from 'react';
import { useCaptionStore } from '../stores/captionStore';
import { useRecordingStore } from '../stores/recordingStore';
import { useSettingsStore } from '../stores/settingsStore';
import { useStt } from './useStt';

export const useSpeechRecognition = () => {
  const { addCaption, setCurrentCaption } = useCaptionStore();
  const { 
    setListening, 
    setRestarting, 
    setUserInitiated, 
    setError, 
    setSupported 
  } = useRecordingStore();
  const { sttProvider, language, deepgramApiKey } = useSettingsStore();

  // Handle transcript callbacks
  const handleTranscript = (transcript: string, isFinal: boolean) => {
    if (isFinal) {
      addCaption(transcript);
    } else {
      setCurrentCaption(transcript);
    }
  };

  const {
    isSupported,
    error,
    isListening,
    isRestarting,
    startListening,
    stopListening
  } = useStt(
    sttProvider,
    { language, apiKey: deepgramApiKey },
    handleTranscript
  );

  // Update recording store state when provider state changes
  useEffect(() => {
    setError(error);
  }, [error, setError]);

  useEffect(() => {
    setSupported(isSupported);
  }, [isSupported, setSupported]);

  useEffect(() => {
    setListening(isListening);
  }, [isListening, setListening]);

  useEffect(() => {
    setRestarting(isRestarting);
  }, [isRestarting, setRestarting]);

  const startListeningWithState = async () => {
    setUserInitiated(true);
    await startListening();
  };

  const stopListeningWithState = async () => {
    setUserInitiated(false);
    await stopListening();
  };

  return {
    startListening: startListeningWithState,
    stopListening: stopListeningWithState
  };
};