
import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useChat } from '../hooks/useChat';
import Message from './Message';
import { SendIcon, SparklesIcon } from './icons/Icons';
import ThemeToggle from './ThemeToggle';

const ChatView: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { messages, isLoading, sendMessage, updateMessageFeedback } = useChat(sessionId);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = () => {
    if (input.trim() && !isLoading) {
      sendMessage(input.trim(), sessionId || null);
      setInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  
  const WelcomeScreen = () => (
    <div className="flex flex-col items-center justify-center h-full text-center p-4">
        <SparklesIcon className="w-16 h-16 mb-4 text-light-accent"/>
        <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-200">Hello, how can I help?</h1>
        <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">Start a new conversation by typing your question below.</p>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-light-background dark:bg-dark-background">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 hidden md:flex justify-end">
        <ThemeToggle />
      </div>
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-3xl mx-auto w-full">
            {messages.length === 0 && !isLoading ? (
                <WelcomeScreen />
            ) : (
                messages.map((msg) => (
                    <Message key={msg.id} message={msg} onFeedback={updateMessageFeedback} />
                ))
            )}
            {isLoading && (
              <div className="flex items-center gap-4 p-4 my-4 rounded-lg bg-light-foreground dark:bg-dark-foreground">
                <div className="w-8 h-8 rounded-full bg-light-accent animate-pulse"></div>
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4 animate-pulse"></div>
                  <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/2 animate-pulse"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
        </div>
      </div>
      <div className="p-4 md:p-6 bg-light-background dark:bg-dark-background">
        <div className="max-w-3xl mx-auto">
          <div className="relative flex items-center">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything..."
              rows={1}
              className="w-full p-3 pr-12 rounded-full border border-gray-300 dark:border-gray-600 bg-light-foreground dark:bg-dark-foreground focus:outline-none focus:ring-2 focus:ring-light-accent dark:focus:ring-dark-accent resize-none overflow-hidden"
              style={{ minHeight: '50px', maxHeight: '200px' }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = `${target.scrollHeight}px`;
              }}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-light-accent text-white disabled:bg-gray-400 dark:disabled:bg-gray-500 hover:bg-blue-600 transition-colors"
            >
              <SendIcon />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatView;
