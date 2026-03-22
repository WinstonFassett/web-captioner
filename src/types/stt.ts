export interface SttProvider {
  name: string;
  isSupported: boolean;
  error: string | null;
  isListening: boolean;
  isRestarting: boolean;
  
  // Lifecycle methods
  initialize: () => Promise<void> | void;
  startListening: () => Promise<void> | void;
  stopListening: () => Promise<void> | void;
  cleanup: () => Promise<void> | void;
  
  // Event callbacks (set by the hook)
  onTranscript?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
  onStatusChange?: (isListening: boolean, isRestarting: boolean) => void;
  onSupportChange?: (isSupported: boolean) => void;
}

export interface SttProviderConfig {
  language: string;
  apiKey?: string;
  [key: string]: any;
}
