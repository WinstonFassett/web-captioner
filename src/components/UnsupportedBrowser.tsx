import React from 'react';
import { useRecordingStore } from '../stores/recordingStore';

export const UnsupportedBrowser: React.FC = () => {
  const { error } = useRecordingStore();
  
  return (
    <div className="h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md border border-border rounded-md p-8">
        <h2 className="text-xl font-semibold text-foreground mb-2">Browser not supported</h2>
        <p className="text-muted">
          This browser doesn't support speech recognition. Please use Chrome, Edge, or Safari.
        </p>
        {error && <p className="text-sm text-muted font-mono mt-4">{error}</p>}
      </div>
    </div>
  );
};
