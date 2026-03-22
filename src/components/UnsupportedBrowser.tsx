import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useRecordingStore } from '../stores/recordingStore';

export const UnsupportedBrowser: React.FC = () => {
  const { isSupported, error } = useRecordingStore();
  
  return (
    <div className="h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 max-w-md text-center">
        <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Browser Not Supported</h2>
        <p className="text-white/80 mb-4">
          This browser doesn't support speech recognition. Please use Chrome, Edge, or Safari.
        </p>
        
        {/* Debug Info */}
        <div className="bg-black/20 rounded p-4 text-left text-xs text-white/90 font-mono">
          <div className="mb-2">DEBUG INFO:</div>
          <div>isSupported: {isSupported ? '✅' : '❌'}</div>
          <div>Error: {error || 'None'}</div>
          <div className="mt-2">
            <div className="text-yellow-300">Check browser console (F12) for detailed logs</div>
          </div>
        </div>
      </div>
    </div>
  );
};