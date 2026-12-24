import React, { useState } from 'react';
import { BrowserSttProvider } from './hooks/providers/BrowserSttProvider';

export default function TestSTT() {
  const [logs, setLogs] = useState<string[]>([]);
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testBrowserProvider = () => {
    addLog('Creating BrowserSttProvider...');
    
    const provider = new BrowserSttProvider();
    
    // Set up callbacks
    provider.onSupportChange = (supported) => {
      addLog(`Support changed: ${supported}`);
      setIsSupported(supported);
    };
    
    provider.onError = (error) => {
      addLog(`Error: ${error}`);
    };
    
    provider.onStatusChange = (listening, restarting) => {
      addLog(`Status: listening=${listening}, restarting=${restarting}`);
      setIsListening(listening);
    };
    
    provider.onTranscript = (text, isFinal) => {
      addLog(`Transcript (${isFinal ? 'final' : 'interim'}): ${text}`);
    };
    
    // Initialize
    addLog('Initializing provider...');
    provider.initialize();
    
    // Test start/stop
    setTimeout(() => {
      if (provider.isSupported) {
        addLog('Starting listening...');
        provider.startListening();
        
        // Auto stop after 10 seconds
        setTimeout(() => {
          addLog('Stopping listening...');
          provider.stopListening();
        }, 10000);
      }
    }, 1000);
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h2>STT Provider Test</h2>
      <button onClick={testBrowserProvider}>
        Test Browser Provider
      </button>
      
      <div style={{ marginTop: '20px' }}>
        <p>Supported: {isSupported ? '✅' : '❌'}</p>
        <p>Listening: {isListening ? '🎤' : '⏹️'}</p>
      </div>
      
      <div style={{ 
        marginTop: '20px', 
        padding: '10px', 
        backgroundColor: 'rgb(var(--surface))', 
        maxHeight: '300px', 
        overflow: 'auto' 
      }}>
        <h3>Logs:</h3>
        {logs.map((log, i) => (
          <div key={i} style={{ fontSize: '12px' }}>{log}</div>
        ))}
      </div>
    </div>
  );
}
