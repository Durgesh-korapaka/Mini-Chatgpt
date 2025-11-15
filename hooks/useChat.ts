
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Session, Message } from '../types';
import { generateChatResponse, generateSessionTitle } from '../services/geminiService';

const SESSIONS_KEY = 'chat_sessions';
const MESSAGES_KEY_PREFIX = 'chat_messages_';

export const useChat = (sessionId?: string) => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const fetchSessions = useCallback(() => {
    const storedSessions = JSON.parse(localStorage.getItem(SESSIONS_KEY) || '[]');
    setSessions(storedSessions.sort((a: Session, b: Session) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }, []);
  
  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const loadSessionMessages = useCallback((id: string) => {
    const storedMessages = JSON.parse(localStorage.getItem(`${MESSAGES_KEY_PREFIX}${id}`) || '[]');
    setMessages(storedMessages);
  }, []);

  useEffect(() => {
    if (sessionId) {
      loadSessionMessages(sessionId);
    } else {
      setMessages([]);
    }
  }, [sessionId, loadSessionMessages]);
  
  const startNewChat = useCallback(async () => {
    // This is called from the sidebar, so it won't have a message yet.
    // It just creates an empty session and navigates.
    // The title will be generated after the first message is sent.
     const newSession: Session = {
        id: `session_${Date.now()}`,
        title: 'New Chat',
        createdAt: new Date().toISOString(),
      };
      const updatedSessions = [newSession, ...sessions];
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(updatedSessions));
      setSessions(updatedSessions);
      navigate(`/chat/${newSession.id}`);
  }, [sessions, navigate]);

  const sendMessage = async (message: string, currentSessionId: string | null) => {
    setIsLoading(true);
    let activeSessionId = currentSessionId;

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      content: message,
    };
    
    // Create new session if one doesn't exist
    if (!activeSessionId) {
        const newSession: Session = {
            id: `session_${Date.now()}`,
            title: '...', // Placeholder title
            createdAt: new Date().toISOString(),
        };
        const updatedSessions = [newSession, ...sessions];
        localStorage.setItem(SESSIONS_KEY, JSON.stringify(updatedSessions));
        setSessions(updatedSessions);
        activeSessionId = newSession.id;
        
        // Immediately navigate to the new session URL
        navigate(`/chat/${activeSessionId}`, { replace: true });
        
        // Generate title async
        generateSessionTitle(message).then(title => {
           const finalSessions = updatedSessions.map(s => s.id === activeSessionId ? {...s, title} : s);
           localStorage.setItem(SESSIONS_KEY, JSON.stringify(finalSessions));
           setSessions(finalSessions);
        });
    }

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);

    try {
      const aiContent = await generateChatResponse(message);
      const aiMessage: Message = {
        id: `msg_${Date.now() + 1}`,
        sender: 'ai',
        content: aiContent,
        feedback: null
      };
      const finalMessages = [...updatedMessages, aiMessage];
      setMessages(finalMessages);
      localStorage.setItem(`${MESSAGES_KEY_PREFIX}${activeSessionId}`, JSON.stringify(finalMessages));
    } catch (error) {
      console.error("Failed to get AI response:", error);
      const errorMessage: Message = {
        id: `msg_error_${Date.now()}`,
        sender: 'ai',
        content: { description: 'Sorry, something went wrong. Please try again.' },
        feedback: null
      };
      const finalMessages = [...updatedMessages, errorMessage];
      setMessages(finalMessages);
      localStorage.setItem(`${MESSAGES_KEY_PREFIX}${activeSessionId}`, JSON.stringify(finalMessages));
    } finally {
      setIsLoading(false);
    }
  };
  
  const updateMessageFeedback = (messageId: string, feedback: 'like' | 'dislike') => {
      const updated = messages.map(msg => {
          if (msg.id === messageId) {
              return { ...msg, feedback: msg.feedback === feedback ? null : feedback };
          }
          return msg;
      });
      setMessages(updated);
      if (sessionId) {
        localStorage.setItem(`${MESSAGES_KEY_PREFIX}${sessionId}`, JSON.stringify(updated));
      }
  };

  return { sessions, messages, isLoading, startNewChat, sendMessage, updateMessageFeedback };
};
