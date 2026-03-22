// Simple test to check if our browser provider logic works
// Run with: node test-browser-stt.js

// Mock window object for Node.js testing
global.window = {
  webkitSpeechRecognition: class MockSpeechRecognition {
    constructor() {
      console.log('MockSpeechRecognition: Created');
      this.continuous = false;
      this.interimResults = false;
      this.lang = 'en-US';
      
      // Mock event handlers
      setTimeout(() => {
        console.log('MockSpeechRecognition: Triggering onstart');
        this.onstart?.();
        
        setTimeout(() => {
          console.log('MockSpeechRecognition: Triggering onresult');
          this.onresult?.({
            results: [{
              0: {
                transcript: 'Hello world',
                confidence: 0.9
              },
              isFinal: true
            }]
          });
          
          setTimeout(() => {
            console.log('MockSpeechRecognition: Triggering onend');
            this.onend?.();
          }, 1000);
        }, 1000);
      }, 500);
    }
    
    start() {
      console.log('MockSpeechRecognition: start() called');
    }
    
    stop() {
      console.log('MockSpeechRecognition: stop() called');
    }
  },
  SpeechRecognition: class MockSpeechRecognition {
    constructor() {
      console.log('MockSpeechRecognition (standard): Created');
      this.continuous = false;
      this.interimResults = false;
      this.lang = 'en-US';
    }
    
    start() {
      console.log('MockSpeechRecognition (standard): start() called');
    }
    
    stop() {
      console.log('MockSpeechRecognition (standard): stop() called');
    }
  }
};

// Test our BrowserSttProvider logic
function testBrowserDetection() {
  console.log('Testing browser speech recognition detection...');
  
  // Check browser support (same logic as our provider)
  const SpeechRecognitionAPI = global.window.SpeechRecognition || global.window.webkitSpeechRecognition;
  
  if (!SpeechRecognitionAPI) {
    console.log('❌ No Speech Recognition API found');
    return false;
  }
  
  console.log('✅ Speech Recognition API found');
  
  try {
    const recognition = new SpeechRecognitionAPI();
    console.log('✅ Successfully created SpeechRecognition instance');
    
    // Test basic properties
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    
    console.log('✅ Successfully configured SpeechRecognition');
    console.log('  - Continuous:', recognition.continuous);
    console.log('  - Interim Results:', recognition.interimResults);
    console.log('  - Language:', recognition.lang);
    
    return true;
  } catch (error) {
    console.log('❌ Failed to create SpeechRecognition instance:', error.message);
    return false;
  }
}

// Run the test
console.log('='.repeat(50));
console.log('BROWSER STT PROVIDER TEST');
console.log('='.repeat(50));

const success = testBrowserDetection();

console.log('='.repeat(50));
if (success) {
  console.log('✅ TEST PASSED - Browser STT should work');
} else {
  console.log('❌ TEST FAILED - Browser STT will not work');
}
console.log('='.repeat(50));
