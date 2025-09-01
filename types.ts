
export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  fileName?: string;
  // FIX: Add optional timestamp to sort messages and chats.
  timestamp?: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  // FIX: Add optional creation timestamp to sort new/empty chats.
  createdAt?: number;
}

export interface AllChats {
  [key: string]: ChatSession;
}
