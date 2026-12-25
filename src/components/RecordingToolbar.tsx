import React, { useEffect, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { useRecordingStore } from '../stores/recordingStore';

const formatElapsed = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

interface RecordingToolbarProps {
  onStart: () => void;
  onStop: () => void;
}

export const RecordingToolbar: React.FC<RecordingToolbarProps> = ({ onStart, onStop }) => {
  const { isListening, isRestarting } = useRecordingStore();
  const isActive = isListening || isRestarting;

  // Elapsed time of the current recording. Browser recognition restarts itself
  // (isRestarting) without ending the session, so only a full stop resets it.
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!isActive) {
      setElapsed(0);
      return;
    }
    const startedAt = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [isActive]);

  const handleToggleRecording = () => {
    if (isActive) {
      onStop();
    } else {
      onStart();
    }
  };

  return (
    <div className="flex-shrink-0 flex items-center gap-4 py-4 border-t border-border">
      <button
        onClick={handleToggleRecording}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
          isActive ? 'bg-danger text-on-danger hover:bg-danger/90' : 'bg-accent text-on-accent hover:bg-accent/90'
        }`}
      >
        {isActive ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        {isActive ? 'Stop' : 'Record'}
      </button>

      {isActive && (
        <p className="flex items-center gap-2 text-sm text-muted">
          <span
            className={`w-2 h-2 rounded-full ${isRestarting ? 'bg-muted' : 'bg-danger'}`}
            aria-hidden="true"
          />
          <span>{isRestarting ? 'Restarting' : 'Recording'}</span>
          <span className="font-mono tabular-nums">{formatElapsed(elapsed)}</span>
        </p>
      )}
    </div>
  );
};
