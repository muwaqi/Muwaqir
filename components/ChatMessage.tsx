import React from 'react';
import { UserIcon } from './icons/UserIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { FileIcon } from './icons/FileIcon';
import type { ChatMessage as ChatMessageType } from '../types';

interface ChatMessageProps {
  message: ChatMessageType;
}

// A more robust markdown-like renderer
const SimpleMarkdown: React.FC<{ text: string }> = ({ text }) => {
  const processText = (line: string) => {
    line = line.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-gray-100">$1</strong>');
    line = line.replace(/\*(.*?)\*/g, '<em>$1</em>');
    return line;
  };

  const blocks = text.split(/(\n```[\s\S]*?```\n)|(\n)/).filter(Boolean);
  
  return (
    <>
      {blocks.map((block, i) => {
        if (block.startsWith('\n```') && block.endsWith('```\n')) {
          const code = block.replace(/(^(\n```|```\n)|(```\n|```$))/g, '');
          const lang = block.match(/^```(\w+)/)?.[1] || '';
          return (
            <pre key={i} className="bg-black/40 p-3 my-2 rounded-lg border border-white/10 overflow-x-auto text-sm">
                <code className={`language-${lang} text-gray-300`}>{code.trim()}</code>
            </pre>
          );
        }
        
        if (block === '\n') return <br key={i} />;

        if (/^\s*(\*|-)\s/.test(block)) {
          return (
            <ul key={i} className="list-disc list-inside space-y-1 my-2 pl-2">
              {block.split('\n').filter(l => l.trim()).map((item, j) => (
                <li key={j} dangerouslySetInnerHTML={{ __html: processText(item.replace(/^\s*(\*|-)\s/, '')) }} />
              ))}
            </ul>
          );
        }

        if (/^\s*\d+\.\s/.test(block)) {
          return (
            <ol key={i} className="list-decimal list-inside space-y-1 my-2 pl-2">
              {block.split('\n').filter(l => l.trim()).map((item, j) => (
                <li key={j} dangerouslySetInnerHTML={{ __html: processText(item.replace(/^\s*\d+\.\s/, '')) }} />
              ))}
            </ol>
          );
        }

        return <p key={i} dangerouslySetInnerHTML={{ __html: processText(block) }} />;
      })}
    </>
  );
};

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const isLoading = message.role === 'model' && message.content === '';
  const isImage = message.role === 'model' && message.content.startsWith('data:image/');

  const icon = isUser ? (
    <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0">
      <UserIcon className="w-5 h-5 text-gray-300" />
    </div>
  ) : (
    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/30">
      <SparklesIcon className="w-5 h-5 text-white" />
    </div>
  );

  const renderContent = () => {
    if (isLoading) {
        return (
            <div className="space-y-3">
                <div className="h-4 bg-white/10 rounded w-full animate-pulse"></div>
                <div className="h-4 bg-white/10 rounded w-5/6 animate-pulse" style={{ animationDelay: '0.1s' }}></div>
                <div className="h-4 bg-white/10 rounded w-3/4 animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            </div>
        );
    }
    if (isImage) {
        return <img src={message.content} alt="Generated content" className="rounded-lg max-w-sm border-2 border-white/10" />;
    }
    return <SimpleMarkdown text={message.content} />;
  };

  return (
    <div className="flex items-start gap-4 animate-fade-in-up">
      <div className="mt-1">{icon}</div>
      <div className={`flex-1 rounded-lg p-4 ${isUser ? '' : 'bg-black/20'}`}>
        <p className="font-semibold text-gray-200 mb-2">{isUser ? 'You' : 'NEET.AI'}</p>
        
        {isUser && message.fileName && (
            <div className="mb-2 bg-black/30 border border-white/10 rounded-lg p-2 flex items-center gap-2 max-w-xs">
                <FileIcon className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <span className="text-gray-300 text-sm truncate">{message.fileName}</span>
            </div>
        )}

        <div className="text-gray-300 space-y-2 prose-invert">
            {renderContent()}
        </div>
      </div>
    </div>
  );
};