import { SttProvider } from '../../types/stt';

export class BrowserSttProvider implements SttProvider {
  name = 'Browser Speech Recognition';
  isSupported = false;
  error: string | null = null;
  isListening = false;
  isRestarting = false;

  private recognition: SpeechRecognition | null = null;
  private restartTimeoutRef: NodeJS.Timeout | null = null;
  private hasUserInitiatedRef = false;
  private language = 'en-US';

  initialize() {
    console.log('BrowserSttProvider: Checking speech recognition support...');
    
    // Check browser support with better detection
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognitionAPI) {
      console.log('BrowserSttProvider: No Speech Recognition API found');
      this.isSupported = false;
      this.error = 'Speech recognition not supported in this browser';
      this.onSupportChange?.(false);
      this.onError?.(this.error);
      return;
    }

    console.log('BrowserSttProvider: Speech Recognition API found, initializing...');
    
    try {
      this.recognition = new SpeechRecognitionAPI();
      
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = this.language;
      
      this.setupEventHandlers();
      this.isSupported = true;
      this.error = null;
      console.log('BrowserSttProvider: Successfully initialized');
      this.onSupportChange?.(true);
    } catch (error) {
      console.error('BrowserSttProvider: Failed to initialize:', error);
      this.isSupported = false;
      this.error = 'Failed to initialize speech recognition';
      this.onSupportChange?.(false);
      this.onError?.(this.error);
    }
  }

  private setupEventHandlers() {
    if (!this.recognition) return;

    this.recognition.onstart = () => {
      console.log('Browser recognition started');
      this.isListening = true;
      this.isRestarting = false;
      this.error = null;
      this.onStatusChange?.(true, false);
    };
    
    this.recognition.onend = () => {
      console.log('Browser recognition ended. hasUserInitiated:', this.hasUserInitiatedRef, 'isRestarting:', this.isRestarting);
      this.isListening = false;
      this.isRestarting = false;
      this.onStatusChange?.(false, false);
      
      // If user initiated recording and we should be listening, restart
      if (this.hasUserInitiatedRef) {
        console.log('Attempting to restart browser recording...');
        this.isRestarting = true;
        this.onStatusChange?.(false, true);
        
        // Clear any existing restart timeout
        if (this.restartTimeoutRef) {
          clearTimeout(this.restartTimeoutRef);
        }
        
        // Attempt restart after brief delay
        this.restartTimeoutRef = setTimeout(() => {
          console.log('Executing restart...');
          try {
            if (this.recognition) {
              this.recognition.start();
            }
          } catch (error) {
            console.error('Restart failed:', error);
            this.isRestarting = false;
            this.onStatusChange?.(false, false);
            this.error = 'Failed to restart recording';
            this.onError?.(this.error);
          }
        }, 500);
      }
    };
    
    this.recognition.onerror = (event: any) => {
      console.log('Browser recognition error:', event.error);
      if (event.error === 'no-speech') {
        // Let onend handle the restart for no-speech errors
        return;
      } else if (event.error === 'aborted') {
        // User manually stopped, don't restart
        this.isRestarting = false;
        this.onStatusChange?.(false, false);
        return;
      } else if (event.error === 'not-allowed') {
        this.error = 'Microphone access denied';
        this.hasUserInitiatedRef = false;
        this.isRestarting = false;
        this.onStatusChange?.(false, false);
        this.onError?.(this.error);
      } else {
        this.error = `Speech recognition error: ${event.error}`;
        this.isRestarting = false;
        this.onStatusChange?.(false, false);
        this.onError?.(this.error);
      }
    };
    
    this.recognition.onresult = (event: any) => {
      console.log('Browser recognition result received');
      let interimTranscript = '';
      let finalTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }
      
      if (finalTranscript) {
        this.onTranscript?.(finalTranscript, true);
      } else if (interimTranscript) {
        this.onTranscript?.(interimTranscript, false);
      }
    };
  }

  async startListening() {
    if (!this.recognition || this.isListening) {
      return;
    }

    console.log('Starting browser recording');
    this.hasUserInitiatedRef = true;
    this.isRestarting = false;
    this.error = null;
    
    try {
      this.recognition.start();
    } catch (error) {
      this.error = 'Failed to start speech recognition';
      this.onError?.(this.error);
    }
  }

  async stopListening() {
    console.log('Stopping browser recording');
    
    this.hasUserInitiatedRef = false;
    this.isRestarting = false;
    
    if (this.restartTimeoutRef) {
      clearTimeout(this.restartTimeoutRef);
      this.restartTimeoutRef = null;
    }
    
    try {
      if (this.recognition) {
        this.recognition.stop();
      }
    } catch (error) {
      console.error('Error stopping recognition:', error);
    }
  }

  async cleanup() {
    if (this.restartTimeoutRef) {
      clearTimeout(this.restartTimeoutRef);
    }
    
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (error) {
        console.error('Error stopping recognition during cleanup:', error);
      }
    }
  }

  setLanguage(language: string) {
    this.language = language;
    if (this.recognition) {
      this.recognition.lang = language;
    }
  }

  // Event callbacks (will be set by useStt hook)
  onTranscript?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
  onStatusChange?: (isListening: boolean, isRestarting: boolean) => void;
  onSupportChange?: (isSupported: boolean) => void;
}
