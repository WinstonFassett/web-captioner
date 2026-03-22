import { useEffect, useRef } from 'react';
import { createClient } from 'deepgram';
import { useCaptionStore } from '../stores/captionStore';
import { useRecordingStore } from '../stores/recordingStore';
import { useSettingsStore } from '../stores/settingsStore';

export const useDeepgramRecognition = () => {
  const deepgramRef = useRef<any>(null);
  const connectionRef = useRef<any>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const hasUserInitiatedRef = useRef(false);

  const { addCaption, setCurrentCaption } = useCaptionStore();
  const { 
    isListening, 
    hasUserInitiatedRecording, 
    setListening, 
    setRestarting, 
    setUserInitiated, 
    setError, 
    setSupported 
  } = useRecordingStore();
  const { language, deepgramApiKey } = useSettingsStore();

  useEffect(() => {
    hasUserInitiatedRef.current = hasUserInitiatedRecording;
  }, [hasUserInitiatedRecording]);

  useEffect(() => {
    if (!deepgramApiKey) {
      setSupported(false);
      setError('Deepgram API key required');
      return;
    }

    try {
      const deepgram = createClient(deepgramApiKey);
      deepgramRef.current = deepgram;
      setSupported(true);
      setError(null);
    } catch (error) {
      console.error('Failed to initialize Deepgram:', error);
      setSupported(false);
      setError('Failed to initialize Deepgram');
    }
  }, [deepgramApiKey, setSupported, setError]);

  const startListening = async () => {
    if (!deepgramRef.current || isListening) return;

    try {
      console.log('Starting Deepgram recording');
      setUserInitiated(true);
      hasUserInitiatedRef.current = true;
      setError(null);

      // Get microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      // Create Deepgram connection
      const connection = deepgramRef.current.listen.live({
        model: 'nova-2',
        language: language.replace('-', '_'),
        smart_format: true,
        interim_results: true,
      });

      connectionRef.current = connection;

      connection.on('open', () => {
        console.log('Deepgram connection opened');
        setListening(true);
        setRestarting(false);
        
        // Send audio data
        connection.send(stream);
      });

      connection.on('transcriptReceived', (transcript: any) => {
        try {
          const result = JSON.parse(transcript);
          const alternatives = result.channel?.alternatives?.[0];
          
          if (alternatives) {
            if (result.is_final) {
              addCaption(alternatives.transcript);
            } else {
              setCurrentCaption(alternatives.transcript);
            }
          }
        } catch (error) {
          console.error('Error parsing transcript:', error);
        }
      });

      connection.on('error', (error: any) => {
        console.error('Deepgram connection error:', error);
        setError(`Deepgram error: ${error.message || 'Unknown error'}`);
        stopListening();
      });

      connection.on('close', () => {
        console.log('Deepgram connection closed');
        setListening(false);
        setRestarting(false);
        
        // Auto-restart if user initiated
        if (hasUserInitiatedRef.current) {
          console.log('Attempting to restart Deepgram connection...');
          setRestarting(true);
          setTimeout(() => {
            startListening();
          }, 1000);
        }
      });

    } catch (error) {
      console.error('Failed to start Deepgram recording:', error);
      setError('Failed to start Deepgram recording');
      setUserInitiated(false);
      hasUserInitiatedRef.current = false;
    }
  };

  const stopListening = () => {
    console.log('Stopping Deepgram recording');
    
    setUserInitiated(false);
    hasUserInitiatedRef.current = false;
    setRestarting(false);
    
    // Close connection
    if (connectionRef.current) {
      connectionRef.current.finish();
      connectionRef.current = null;
    }
    
    // Stop media stream
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    
    setListening(false);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, []);

  return {
    startListening,
    stopListening
  };
};
