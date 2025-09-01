

import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Chat, Part } from '@google/genai';
import { Sidebar } from './components/Sidebar';
import { ChatMessage } from './components/ChatMessage';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ChatInput } from './components/ChatInput';
import type { ChatMessage as ChatMessageType, AllChats } from './types';
import { startChat, generateTitle, generateImage } from './services/geminiService';
import { v4 as uuidv4 } from 'uuid'; // Simple unique ID generator

// Helper function to convert file to base64
const fileToGenerativePart = async (file: File): Promise<Part> => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const App: React.FC = () => {
  const [allChats, setAllChats] = useState<AllChats>({});
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const chatRef = useRef<Chat | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const handleNewChat = useCallback(() => {
    const newId = uuidv4();
    const newChat = { 
        id: newId, 
        title: "New Chat", 
        messages: [],
        createdAt: Date.now(),
    };
    setAllChats(prev => ({...prev, [newId]: newChat}));
    setCurrentChatId(newId);
  }, []);

  // Load chats from localStorage on initial render
  useEffect(() => {
    try {
        const savedChats = localStorage.getItem('allChats');
        const savedChatId = localStorage.getItem('currentChatId');
        // FIX: Add type `AllChats` to the object loaded from localStorage to resolve type errors.
        const loadedChats: AllChats = savedChats ? JSON.parse(savedChats) : {};
        
        setAllChats(loadedChats);

        if (savedChatId && loadedChats[savedChatId]) {
            setCurrentChatId(savedChatId);
        } else if (Object.keys(loadedChats).length > 0) {
            const sortedChats = Object.values(loadedChats).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            setCurrentChatId(sortedChats[0].id);
        } else {
            handleNewChat();
        }
    } catch (e) {
        console.error("Failed to load from local storage", e);
        handleNewChat(); // Start fresh if storage is corrupt
    }
  }, [handleNewChat]);

  // Save chats to localStorage whenever they change
  useEffect(() => {
    if (Object.keys(allChats).length > 0) {
        localStorage.setItem('allChats', JSON.stringify(allChats));
    } else {
        localStorage.removeItem('allChats');
    }
    if (currentChatId) {
        localStorage.setItem('currentChatId', currentChatId);
    } else {
        localStorage.removeItem('currentChatId');
    }
  }, [allChats, currentChatId]);

  // Scroll to bottom of chat on new message
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [allChats, currentChatId]);

  // Initialize or re-initialize chat session when chat ID changes
  useEffect(() => {
    if (currentChatId) {
        try {
            chatRef.current = startChat();
            // TODO: We could rehydrate history here if needed, but for now, we start fresh for each session load
        } catch (e) {
            console.error(e);
            setError("Failed to initialize AI. Please check your API key.");
        }
    }
  }, [currentChatId]);
  
  // FIX: This new useEffect robustly handles selecting a new chat if the active one is deleted.
  useEffect(() => {
      // If the current chat ID is no longer in allChats, find a new one.
      if (currentChatId && !allChats[currentChatId]) {
          const sortedChats = Object.values(allChats).sort((a, b) => {
              const lastMessageA = a.messages[a.messages.length - 1];
              const lastMessageB = b.messages[b.messages.length - 1];
              const timestampA = lastMessageA?.timestamp ?? a.createdAt;
              const timestampB = lastMessageB?.timestamp ?? b.createdAt;
              return (timestampB || 0) - (timestampA || 0);
          });

          if (sortedChats.length > 0) {
              setCurrentChatId(sortedChats[0].id);
          } else {
              // If no chats are left, create a new one.
              handleNewChat();
          }
      }
  }, [allChats, currentChatId, handleNewChat]);

  const handleSelectChat = (id: string) => {
    setCurrentChatId(id);
  };
  
  // FIX: Simplified delete handler to only remove the chat. The new useEffect handles re-selection.
  const handleDeleteChat = (id: string) => {
    setAllChats(prev => {
      const newChats = { ...prev };
      delete newChats[id];
      return newChats;
    });
  };
  
  const handleRenameChat = (id: string, newTitle: string) => {
    if (allChats[id]) {
      setAllChats(prev => ({
        ...prev,
        [id]: { ...prev[id], title: newTitle }
      }));
    }
  };

  const handleFileSelect = (selectedFile: File | null) => {
    if (selectedFile) {
        if (selectedFile.size > 20 * 1024 * 1024) { // Increased to 20MB
            setError("File size cannot exceed 20MB.");
            return;
        }
        setError(null);
        setFile(selectedFile);
    }
  };

  const updateMessages = (chatId: string, updater: (messages: ChatMessageType[]) => ChatMessageType[]) => {
    setAllChats(prev => {
        if (!prev[chatId]) return prev;
        const updatedChat = {
            ...prev[chatId],
            messages: updater(prev[chatId].messages),
        };
        return {...prev, [chatId]: updatedChat};
    });
  };

  const handleSendMessage = async (input: string) => {
    if (isLoading || (!input.trim() && !file) || !currentChatId) return;

    setIsLoading(true);
    setError(null);
    
    const userMessage: ChatMessageType = { 
        role: 'user', 
        content: input,
        fileName: file?.name,
        timestamp: Date.now(),
    };
    updateMessages(currentChatId, messages => [...messages, userMessage]);

    // Auto-title chat if it's the first message
    if (allChats[currentChatId]?.messages.length === 1) {
        generateTitle(input).then(title => {
            setAllChats(prev => ({
                ...prev,
                [currentChatId]: {...prev[currentChatId], title}
            }));
        });
    }

    // Add model placeholder
    const modelPlaceholder: ChatMessageType = { role: 'model', content: '', timestamp: Date.now() };
    updateMessages(currentChatId, messages => [...messages, modelPlaceholder]);

    if (!chatRef.current) {
        setError("Chat session not initialized.");
        setIsLoading(false);
        return;
    }

    try {
        const imageKeywords = ['generate an image', 'create an image', 'draw a picture', 'show me an image'];
        const isImageRequest = imageKeywords.some(kw => input.toLowerCase().startsWith(kw));

        if (isImageRequest && !file) {
            const imageDataUrl = await generateImage(input);
            updateMessages(currentChatId, messages => {
                const newMessages = [...messages];
                newMessages[newMessages.length - 1].content = imageDataUrl;
                return newMessages;
            });
        } else {
            const parts: Part[] = [{ text: input }];
            if (file) {
                const filePart = await fileToGenerativePart(file);
                parts.unshift(filePart);
            }
          
            // FIX: The argument to sendMessageStream must be an object with a 'message' property containing the parts array.
            const stream = await chatRef.current.sendMessageStream({ message: parts });
    
            for await (const chunk of stream) {
                const chunkText = chunk.text;
                updateMessages(currentChatId, messages => {
                    const newMessages = [...messages];
                    newMessages[newMessages.length - 1].content += chunkText;
                    return newMessages;
                });
            }
        }
    } catch (e) {
        console.error(e);
        setError('An error occurred. Please try again.');
        // Remove user message and model placeholder on error
        updateMessages(currentChatId, messages => messages.slice(0, -2));
    } finally {
        setIsLoading(false);
        setFile(null);
    }
  };
  
  const currentMessages = allChats[currentChatId || '']?.messages || [];

  return (
    <div className="flex h-screen w-full bg-transparent text-gray-200">
      <Sidebar 
        chats={Object.values(allChats)}
        activeChatId={currentChatId}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        onRenameChat={handleRenameChat}
      />
      <main className="flex flex-col flex-1 h-screen relative bg-[#0d1117]/80 backdrop-blur-sm">
        <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 pb-28 md:pb-36">
          {currentMessages.length === 0 ? (
            <WelcomeScreen onPromptClick={handleSendMessage} />
          ) : (
            <div className="max-w-3xl mx-auto space-y-6">
              {currentMessages.map((msg, index) => (
                <ChatMessage key={index} message={msg} />
              ))}
            </div>
          )}
        </div>
        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-[#0d1117] via-[#0d1117]/90 to-transparent">
          <div className="max-w-3xl mx-auto p-4 md:p-6">
             {error && (
                <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-md mb-4 text-center">
                    {error}
                </div>
            )}
            <ChatInput 
                onSendMessage={handleSendMessage} 
                isLoading={isLoading}
                onFileSelect={handleFileSelect}
                selectedFile={file}
                onRemoveFile={() => setFile(null)}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;