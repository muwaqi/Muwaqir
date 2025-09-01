
import React, { useState, useRef, useEffect } from 'react';
import { SendIcon } from './icons/SendIcon';
import { PaperclipIcon } from './icons/PaperclipIcon';
import { XCircleIcon } from './icons/XCircleIcon';
import { FileIcon } from './icons/FileIcon';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
  onRemoveFile: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({ 
  onSendMessage, 
  isLoading,
  onFileSelect,
  selectedFile,
  onRemoveFile
}) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      const maxHeight = 192; // 48 * 4 lines = 12rem
      textareaRef.current.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
    }
  }, [input]);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((input.trim() || selectedFile) && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
    if(fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const placeholderText = selectedFile 
    ? "Describe what to do with the file..." 
    : "Ask anything...";

  return (
    <div>
        {selectedFile && (
             <div className="bg-black/30 backdrop-blur-md border border-white/10 rounded-lg p-2 mb-2 flex items-center justify-between animate-fade-in-up">
                <div className="flex items-center gap-2 min-w-0">
                    <FileIcon className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-300 text-sm truncate">{selectedFile.name}</span>
                </div>
                <button
                    onClick={onRemoveFile}
                    className="p-1 rounded-full hover:bg-white/10 transition-colors"
                    aria-label="Remove file"
                >
                    <XCircleIcon className="w-5 h-5 text-gray-500" />
                </button>
            </div>
        )}
        <form onSubmit={handleSubmit} className="relative">
            <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                placeholder={placeholderText}
                className="w-full bg-black/30 backdrop-blur-md border border-white/10 rounded-2xl py-3 pl-12 pr-14 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/70 transition-all resize-none"
                disabled={isLoading}
            />
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf, .txt, .md, text/plain, image/jpeg, image/png"
                disabled={isLoading}
            />
            <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="absolute left-3 bottom-2.5 p-2 rounded-full text-gray-400 disabled:text-gray-600 disabled:cursor-not-allowed hover:text-gray-200 hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
                aria-label="Attach file"
            >
                <PaperclipIcon className="w-5 h-5" />
            </button>
            <button
                type="submit"
                disabled={isLoading || (!input.trim() && !selectedFile)}
                className="absolute right-3 bottom-2.5 p-2 rounded-full bg-blue-600 text-white disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed hover:bg-blue-500 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
                aria-label="Send message"
            >
                <SendIcon className="w-5 h-5" />
            </button>
        </form>
    </div>
  );
};
