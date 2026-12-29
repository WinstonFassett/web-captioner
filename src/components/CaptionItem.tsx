import React, { useRef, useEffect } from 'react';
import { Copy, Edit3, Check, X, ArrowDown, Trash2 } from 'lucide-react';
import { Caption, useCaptionStore } from '../stores/captionStore';
import { useSettingsStore } from '../stores/settingsStore';
import { copyToClipboard } from '../utils/textUtils';

interface CaptionItemProps {
  caption: Caption;
  index: number;
  totalCaptions: number;
}

export const CaptionItem: React.FC<CaptionItemProps> = ({ caption, index, totalCaptions }) => {
  const editInputRef = useRef<HTMLTextAreaElement>(null);
  
  const { 
    editingId, 
    editText, 
    startEditing, 
    saveEdit, 
    cancelEdit, 
    deleteCaption, 
    squashWithNext, 
    setCopyFeedback 
  } = useCaptionStore();
  
  const { fontSize, showTimestamps } = useSettingsStore();

  const isEditing = editingId === caption.id;

  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [isEditing]);

  const handleCopy = async () => {
    const success = await copyToClipboard(caption.text);
    if (success) {
      setCopyFeedback('Text copied!');
    } else {
      setCopyFeedback('Failed to copy text');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      saveEdit();
    } else if (e.key === 'Escape') {
      cancelEdit();
    }
  };

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'small': return 'text-xl md:text-2xl lg:text-3xl';
      case 'medium': return 'text-2xl md:text-3xl lg:text-4xl';
      case 'large': return 'text-3xl md:text-4xl lg:text-5xl';
      default: return 'text-3xl md:text-4xl lg:text-5xl';
    }
  };

  const actionButton =
    'p-2 rounded-md border border-transparent text-muted transition-colors hover:text-foreground hover:bg-surface hover:border-border';

  return (
    <div
      className="group py-4 border-b border-border last:border-b-0"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          {showTimestamps && (
            <span className="text-sm text-accent font-mono">
              {caption.timestamp.toLocaleTimeString()}
            </span>
          )}
        </div>
        
        {/* Action buttons */}
        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
          <button
            onClick={handleCopy}
            className={`${actionButton}`}
            title="Copy text"
          >
            <Copy className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => startEditing(caption)}
            className={`${actionButton}`}
            title="Edit text"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          
          {index < totalCaptions - 1 && (
            <button
              onClick={() => squashWithNext(index)}
              className={`${actionButton}`}
              title="Merge with next"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
          )}
          
          <button
            onClick={() => deleteCaption(caption.id)}
            className={`${actionButton} hover:!text-danger`}
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      {isEditing ? (
        <div className="space-y-3">
          <textarea
            ref={editInputRef}
            value={editText}
            onChange={(e) => useCaptionStore.setState({ editText: e.target.value })}
            onKeyDown={handleKeyDown}
            className={`w-full bg-surface border border-border-strong rounded-md p-3 text-foreground ${getFontSizeClass()} font-light leading-relaxed tracking-wide resize-none focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors`}
            rows={Math.max(2, Math.ceil(editText.length / 50))}
          />
          <div className="flex items-center space-x-2">
            <button
              onClick={saveEdit}
              className="flex items-center space-x-1 px-3 py-1.5 bg-accent text-on-accent hover:bg-accent/90 rounded-md transition-colors"
            >
              <Check className="w-4 h-4" />
              <span className="text-sm">Save</span>
            </button>
            <button
              onClick={cancelEdit}
              className="flex items-center space-x-1 px-3 py-1.5 border border-border-strong text-muted hover:text-foreground hover:bg-surface rounded-md transition-colors"
            >
              <X className="w-4 h-4" />
              <span className="text-sm">Cancel</span>
            </button>
          </div>
        </div>
      ) : (
        <p 
          className={`text-foreground ${getFontSizeClass()} font-light leading-relaxed tracking-wide cursor-pointer`}
          onClick={() => startEditing(caption)}
        >
          {caption.text}
        </p>
      )}
    </div>
  );
};