
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Session } from '../types';
import { useTheme } from '../hooks/useTheme';
import { ChevronLeftIcon, PlusIcon, UserIcon, SunIcon, MoonIcon, ExternalLinkIcon } from './icons/Icons';

interface SidebarProps {
  isOpen: boolean;
  sessions: Session[];
  startNewChat: () => Promise<void>;
  isChatHookLoading: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, sessions, startNewChat, isChatHookLoading, onClose }) => {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleNewChat = async () => {
    if (isChatHookLoading) return;
    await startNewChat();
    if (window.innerWidth < 768) {
        onClose();
    }
  }

  return (
    <aside
      className={`absolute md:relative z-20 flex flex-col h-full bg-light-foreground dark:bg-dark-foreground text-light-primary dark:text-dark-primary border-r border-gray-200 dark:border-gray-700 transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } w-64 md:w-72 flex-shrink-0`}
    >
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-xl font-bold">Gemini Chat</h1>
        <button
          onClick={onClose}
          className="p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 md:hidden"
        >
          <ChevronLeftIcon />
        </button>
      </div>
      
      <div className="p-2">
        <button
          onClick={handleNewChat}
          disabled={isChatHookLoading}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-light-accent text-white hover:bg-blue-600 transition-colors disabled:bg-gray-400 dark:disabled:bg-gray-600"
        >
          <PlusIcon />
          New Chat
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-1">
        <span className="px-2 text-xs font-semibold text-gray-500 uppercase">Recent</span>
        {sessions.map((session) => (
          <NavLink
            key={session.id}
            to={`/chat/${session.id}`}
            onClick={() => {
                if (window.innerWidth < 768) onClose();
            }}
            className={({ isActive }) =>
              `block w-full text-left px-3 py-2 rounded-md text-sm truncate transition-colors ${
                isActive
                  ? 'bg-gray-200 dark:bg-gray-700'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-800'
              }`
            }
          >
            {session.title}
          </NavLink>
        ))}
      </nav>

      <div className="p-2 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between p-2">
           <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                <UserIcon/>
            </div>
            <span className="font-semibold text-sm">User</span>
           </div>
           <button onClick={toggleTheme} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700">
             {theme === 'light' ? <MoonIcon /> : <SunIcon />}
           </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
