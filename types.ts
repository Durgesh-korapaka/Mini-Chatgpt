
export interface TableData {
  headers: string[];
  rows: (string | number)[][];
}

export interface AIMessageContent {
  description: string;
  table?: TableData;
}

export interface Message {
  id: string;
  sender: 'user' | 'ai';
  content: string | AIMessageContent;
  feedback?: 'like' | 'dislike' | null;
}

export interface Session {
  id: string;
  title: string;
  createdAt: string;
}
