import React, { useState, useMemo, useRef, useEffect } from 'react';
import { NeetAILogo } from '../assets/NeetAILogo';
import { WaniSoftTecLogo } from '../assets/WaniSoftTecLogo';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';
import { SearchIcon } from './icons/SearchIcon';
import { EditIcon } from './icons/EditIcon';
import type { ChatSession } from '../types';

interface SidebarProps {
    chats: ChatSession[];
    activeChatId: string | null;
    onNewChat: () => void;
    onSelectChat: (id: string) => void;
    onDeleteChat: (id: string) => void;
    onRenameChat: (id: string, newTitle: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ chats, activeChatId, onNewChat, onSelectChat, onDeleteChat, onRenameChat }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [editingChatId, setEditingChatId] = useState<string | null>(null);
    const [editingTitle, setEditingTitle] = useState('');
    const renameInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (editingChatId && renameInputRef.current) {
            renameInputRef.current.focus();
        }
    }, [editingChatId]);

    const filteredChats = useMemo(() => {
        return chats
            .filter(chat => {
                const query = searchQuery.toLowerCase();
                const titleMatch = chat.title.toLowerCase().includes(query);
                if (titleMatch) return true;
                const messageMatch = chat.messages.some(msg => msg.content.toLowerCase().includes(query));
                return messageMatch;
            })
            .sort((a, b) => {
                const lastMessageA = a.messages[a.messages.length - 1];
                const lastMessageB = b.messages[b.messages.length - 1];
                const timestampA = lastMessageA?.timestamp ?? a.createdAt;
                const timestampB = lastMessageB?.timestamp ?? b.createdAt;
                return (timestampB || 0) - (timestampA || 0);
            });
    }, [chats, searchQuery]);

    const handleDelete = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this chat?")) {
            onDeleteChat(id);
        }
    };
    
    const handleRenameStart = (e: React.MouseEvent, chat: ChatSession) => {
        e.stopPropagation();
        setEditingChatId(chat.id);
        setEditingTitle(chat.title);
    };

    const handleRenameSave = () => {
        if (editingChatId && editingTitle.trim()) {
            onRenameChat(editingChatId, editingTitle.trim());
        }
        setEditingChatId(null);
    };

    const handleRenameKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleRenameSave();
        } else if (e.key === 'Escape') {
            setEditingChatId(null);
        }
    };
  
    return (
    <div className="hidden md:flex flex-col justify-between w-72 bg-black/30 backdrop-blur-lg p-2 border-r border-white/10">
        <div className="flex flex-col gap-2">
            <div className="p-2 mb-4 flex items-center justify-between">
                <NeetAILogo className="w-32"/>
                <button 
                    onClick={onNewChat} 
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                    aria-label="New Chat"
                >
                    <PlusIcon className="w-5 h-5" />
                </button>
            </div>

            <div className="relative px-2 mb-2">
                <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                <input 
                    type="text"
                    placeholder="Search history..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
            </div>
            
            <nav className="flex-1 overflow-y-auto px-2 space-y-1" aria-label="Chat History">
                {filteredChats.map(chat => (
                    <div
                        key={chat.id}
                        onClick={() => !editingChatId && onSelectChat(chat.id)}
                        className={`w-full group text-left px-3 py-2 text-sm rounded-md transition-all duration-200 flex items-center justify-between cursor-pointer
                            ${activeChatId === chat.id ? 'bg-blue-600/40 text-white shadow-lg' : 'hover:bg-white/10'}`}
                    >
                       {editingChatId === chat.id ? (
                           <input
                                ref={renameInputRef}
                                type="text"
                                value={editingTitle}
                                onChange={(e) => setEditingTitle(e.target.value)}
                                onBlur={handleRenameSave}
                                onKeyDown={handleRenameKeyDown}
                                className="w-full bg-transparent border-b border-blue-400 focus:outline-none"
                                onClick={(e) => e.stopPropagation()}
                           />
                       ) : (
                           <>
                            <span className="truncate">{chat.title}</span>
                            <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={(e) => handleRenameStart(e, chat)}
                                    className="p-1 rounded-full hover:bg-white/20"
                                    aria-label="Rename chat"
                                >
                                    <EditIcon className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={(e) => handleDelete(e, chat.id)}
                                    className="p-1 rounded-full hover:bg-red-500/50"
                                    aria-label="Delete chat"
                                >
                                    <TrashIcon className="w-4 h-4" />
                                </button>
                            </div>
                           </>
                       )}
                    </div>
                ))}
            </nav>
        </div>
        <div className="p-2 border-t border-white/10 pt-4">
            <WaniSoftTecLogo />
        </div>
    </div>
  );
};