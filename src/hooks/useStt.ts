import { useEffect, useRef, useState } from 'react';
import { SttProvider, SttProviderConfig } from '../types/stt';
import { BrowserSttProvider } from './providers/BrowserSttProvider';
import { DeepgramSttProvider } from './providers/DeepgramSttProvider';

export const useStt = (
  providerType: 'browser' | 'deepgram', 
  config: SttProviderConfig,
  onTranscript: (transcript: string, isFinal: boolean) => void
) => {
  const providerRef = useRef<SttProvider | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  // Start true: provider.initialize() reports false when unsupported. Starting false
  // made every hook instance push false into the store on mount, which swapped App to
  // the unsupported screen and left it stuck there.
  const [isSupported, setIsSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);

  // Update callback ref when onTranscript changes
  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  // Initialize provider
  useEffect(() => {
    console.log('useStt: Initializing provider...', providerType);
    
    const createProvider = (): SttProvider | null => {
      switch (providerType) {
        case 'browser':
          console.log('useStt: Creating BrowserSttProvider');
          return new BrowserSttProvider();
        case 'deepgram':
          console.log('useStt: Creating DeepgramSttProvider');
          return new DeepgramSttProvider();
        default:
          console.log('useStt: Unknown provider type', providerType);
          return null;
      }
    };

    const provider = createProvider();
    if (!provider) {
      console.log('useStt: No provider created');
      setIsSupported(false);
      setError('Unknown provider type');
      return;
    }

    console.log('useStt: Provider created, setting up callbacks');
    
    // Set up event callbacks using ref
    provider.onTranscript = (transcript: string, isFinal: boolean) => {
      onTranscriptRef.current(transcript, isFinal);
    };
    provider.onError = (error: string) => {
      console.log('useStt: Provider error:', error);
      setError(error);
    };
    provider.onStatusChange = (listening: boolean, restarting: boolean) => {
      console.log('useStt: Status change:', { listening, restarting });
      setIsListening(listening);
      setIsRestarting(restarting);
    };
    provider.onSupportChange = (supported: boolean) => {
      console.log('useStt: Support change:', supported);
      setIsSupported(supported);
    };

    // Configure provider
    if (providerType === 'deepgram' && config.apiKey) {
      console.log('useStt: Setting Deepgram API key');
      (provider as DeepgramSttProvider).setApiKey(config.apiKey);
    }
    if (config.language) {
      console.log('useStt: Setting language:', config.language);
      provider.setLanguage(config.language);
    }

    console.log('useStt: Initializing provider...');
    try {
      provider.initialize();
    } catch (initError) {
      console.error('Failed to initialize provider:', initError);
      setError(`Failed to initialize ${provider.name}`);
      setIsSupported(false);
    }

    providerRef.current = provider;

    return () => {
      console.log('useStt: Cleanup - stopping provider');
      providerRef.current?.cleanup();
    };
  }, [providerType, config.apiKey, config.language]); // No onTranscript dependency

  const startListening = async () => {
    if (!providerRef.current) {
      setError('No provider available');
      return;
    }

    try {
      await providerRef.current.startListening();
    } catch (error) {
      console.error('Failed to start listening:', error);
      setError(`Failed to start ${providerRef.current.name}`);
    }
  };

  const stopListening = async () => {
    if (!providerRef.current) return;

    try {
      await providerRef.current.stopListening();
    } catch (error) {
      console.error('Failed to stop listening:', error);
      setError(`Failed to stop ${providerRef.current.name}`);
    }
  };

  return {
    provider: providerRef.current,
    isSupported,
    error,
    isListening,
    isRestarting,
    startListening,
    stopListening
  };
};
