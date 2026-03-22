import { DeepgramClient } from '@deepgram/sdk';
import { SttProvider } from '../../types/stt';

export class DeepgramSttProvider implements SttProvider {
  name = 'Deepgram';
  isSupported = false;
  error: string | null = null;
  isListening = false;
  isRestarting = false;

  private deepgram: any = null;
  private connection: any = null;
  private mediaStream: MediaStream | null = null;
  private hasUserInitiatedRef = false;
  private language = 'en-US';
  private apiKey = '';

  initialize() {
    if (!this.apiKey) {
      this.isSupported = false;
      this.error = 'Deepgram API key required';
      this.onSupportChange?.(false);
      this.onError?.(this.error);
      return;
    }

    try {
      this.deepgram = new DeepgramClient(this.apiKey);
      this.isSupported = true;
      this.error = null;
      this.onSupportChange?.(true);
    } catch (error) {
      console.error('Failed to initialize Deepgram:', error);
      this.isSupported = false;
      this.error = 'Failed to initialize Deepgram';
      this.onSupportChange?.(false);
      this.onError?.(this.error);
    }
  }

  async startListening() {
    if (!this.deepgram || this.isListening) {
      return;
    }

    try {
      console.log('Starting Deepgram recording');
      this.hasUserInitiatedRef = true;
      this.error = null;

      // Get microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaStream = stream;

      // Create Deepgram connection using v5 API
      this.connection = await this.deepgram.listen.v2.connect({
        model: 'nova-2',
        language: this.language.replace('-', '_'),
        smart_format: true,
        Authorization: `Token ${this.apiKey}`,
        reconnectAttempts: 30,
        connectionTimeoutInSeconds: 10,
      });

      this.setupConnectionHandlers();

      // Send audio stream to Deepgram
      this.connection.send(stream);

    } catch (error) {
      console.error('Failed to start Deepgram recording:', error);
      this.error = 'Failed to start Deepgram recording';
      this.hasUserInitiatedRef = false;
      this.onError?.(this.error);
    }
  }

  private setupConnectionHandlers() {
    if (!this.connection) return;

    // Deepgram v5 uses standard WebSocket events
    this.connection.onopen = () => {
      console.log('Deepgram connection opened');
      this.isListening = true;
      this.isRestarting = false;
      this.onStatusChange?.(true, false);
    };

    this.connection.onmessage = (event: MessageEvent) => {
      try {
        const result = JSON.parse(event.data);
        const alternatives = result.channel?.alternatives?.[0];
        
        if (alternatives) {
          if (result.is_final) {
            this.onTranscript?.(alternatives.transcript, true);
          } else {
            this.onTranscript?.(alternatives.transcript, false);
          }
        }
      } catch (error) {
        console.error('Error parsing transcript:', error);
      }
    };

    this.connection.onerror = (error: Event) => {
      console.error('Deepgram connection error:', error);
      this.error = 'Deepgram connection error';
      this.onError?.(this.error);
      this.stopListening();
    };

    this.connection.onclose = () => {
      console.log('Deepgram connection closed');
      this.isListening = false;
      this.isRestarting = false;
      this.onStatusChange?.(false, false);
      
      // Auto-restart if user initiated
      if (this.hasUserInitiatedRef) {
        console.log('Attempting to restart Deepgram connection...');
        this.isRestarting = true;
        this.onStatusChange?.(false, true);
        setTimeout(() => {
          this.startListening();
        }, 1000);
      }
    };
  }

  async stopListening() {
    console.log('Stopping Deepgram recording');
    
    this.hasUserInitiatedRef = false;
    this.isRestarting = false;
    
    // Close WebSocket connection
    if (this.connection && this.connection.readyState === WebSocket.OPEN) {
      this.connection.close();
      this.connection = null;
    }
    
    // Stop media stream
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => {
        track.stop();
      });
      this.mediaStream = null;
    }
    
    this.isListening = false;
    this.onStatusChange?.(false, false);
  }

  async cleanup() {
    await this.stopListening();
  }

  setApiKey(apiKey: string) {
    this.apiKey = apiKey;
    // Reinitialize if already initialized
    if (this.deepgram || !this.isSupported) {
      this.initialize();
    }
  }

  setLanguage(language: string) {
    this.language = language;
  }

  // Event callbacks (will be set by useStt hook)
  onTranscript?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
  onStatusChange?: (isListening: boolean, isRestarting: boolean) => void;
  onSupportChange?: (isSupported: boolean) => void;
}
