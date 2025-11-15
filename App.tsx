
import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ChatView from './components/ChatView';
import { useChat } from './hooks/useChat';
import { MenuIcon, XIcon } from './components/icons/Icons';

const App: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { sessions, startNewChat, isLoading: isChatHookLoading } = useChat();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="flex h-screen w-screen text-light-primary dark:text-dark-primary overflow-hidden">
      <Sidebar 
        isOpen={isSidebarOpen} 
        sessions={sessions}
        startNewChat={startNewChat}
        isChatHookLoading={isChatHookLoading}
        onClose={() => setIsSidebarOpen(false)} 
      />
      <main className="flex-1 flex flex-col transition-all duration-300 h-full">
        <div className="md:hidden p-2 flex items-center bg-light-foreground dark:bg-dark-foreground border-b border-gray-200 dark:border-gray-700">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700">
            {isSidebarOpen ? <XIcon /> : <MenuIcon />}
          </button>
        </div>
        <Routes>
          <Route path="/" element={<ChatView key="new-chat" />} />
          <Route path="/chat/:sessionId" element={<ChatView />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
};

export default App;
