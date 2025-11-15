
import React from 'react';
import { Message as MessageType, AIMessageContent } from '../types';
import TableView from './TableView';
import { UserIcon, SparklesIcon, ThumbsUpIcon, ThumbsDownIcon } from './icons/Icons';

interface MessageProps {
  message: MessageType;
  onFeedback: (messageId: string, feedback: 'like' | 'dislike') => void;
}

const Message: React.FC<MessageProps> = ({ message, onFeedback }) => {
  const isUser = message.sender === 'user';
  const content = message.content as AIMessageContent;

  return (
    <div className={`flex items-start gap-4 p-4 my-4 rounded-lg ${isUser ? 'bg-blue-50 dark:bg-blue-900/20' : 'bg-light-foreground dark:bg-dark-foreground'}`}>
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${isUser ? 'bg-gray-300 dark:bg-gray-600' : 'bg-light-accent'}`}>
        {isUser ? <UserIcon className="text-gray-600 dark:text-gray-300" /> : <SparklesIcon className="text-white" />}
      </div>
      <div className="flex-1 pt-1">
        <div className="prose prose-sm dark:prose-invert max-w-none">
          {isUser ? (
            <p className="font-semibold">{message.content as string}</p>
          ) : (
            <>
              <p>{content.description}</p>
              {content.table && <TableView data={content.table} />}
              <div className="flex items-center gap-2 mt-2">
                <button
                  onClick={() => onFeedback(message.id, 'like')}
                  className={`p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 ${message.feedback === 'like' ? 'text-green-500' : 'text-gray-500'}`}
                >
                  <ThumbsUpIcon />
                </button>
                <button
                  onClick={() => onFeedback(message.id, 'dislike')}
                  className={`p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 ${message.feedback === 'dislike' ? 'text-red-500' : 'text-gray-500'}`}
                >
                  <ThumbsDownIcon />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Message;
