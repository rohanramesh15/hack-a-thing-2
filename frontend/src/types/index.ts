// Type definitions for the application

export interface User {
  id: string;
  email: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  translation?: string; // English translation for assistant messages
  created_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
  messages?: Message[];
}

export interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

export interface AudioChunk {
  type: 'audio';
  audio: string;
}
