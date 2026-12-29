import React from 'react';
import { useCaptionStore } from '../stores/captionStore';

export const CopyFeedback: React.FC = () => {
  const { copyFeedback } = useCaptionStore();

  if (!copyFeedback) return null;

  return (
    <div className="fixed top-4 right-4 z-50 bg-surface border border-border text-foreground text-sm px-4 py-2 rounded-md">
      {copyFeedback}
    </div>
  );
};
