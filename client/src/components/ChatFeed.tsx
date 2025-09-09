import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { messagesAPI, moderationAPI } from '../services/api';
import { Message } from '../types';
import ChatMessage from './ChatMessage';

const ChatFeed: React.FC = () => {
  const { socket, messages, authStatus } = useSocket();
  const [allMessages, setAllMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessages, setSelectedMessages] = useState<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadMessages = async () => {
      try {
        const response = await messagesAPI.getRecent();
        setAllMessages(response.data.messages);
      } catch (error) {
        console.error('Error loading messages:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMessages();
  }, []);

  useEffect(() => {
    setAllMessages(prev => [...messages, ...prev.filter(msg => 
      !messages.some(newMsg => newMsg._id === msg._id)
    )].slice(0, 200)); // Keep last 200 messages
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [allMessages]);

  const handleModeration = async (messageId: string, action: 'delete' | 'timeout' | 'ban') => {
    if (!socket || !authStatus.authenticated) return;

    try {
      socket.emit('moderate:manual', { messageId, action });
    } catch (error) {
      console.error('Error moderating message:', error);
    }
  };

  const handleBulkModeration = async (action: 'delete' | 'timeout' | 'ban') => {
    if (!socket || !authStatus.authenticated || selectedMessages.size === 0) return;

    try {
      const messageIds = Array.from(selectedMessages);
      await moderationAPI.bulkModerate(messageIds, action);
      setSelectedMessages(new Set());
    } catch (error) {
      console.error('Error bulk moderating:', error);
    }
  };

  const toggleMessageSelection = (messageId: string) => {
    setSelectedMessages(prev => {
      const newSet = new Set(prev);
      if (newSet.has(messageId)) {
        newSet.delete(messageId);
      } else {
        newSet.add(messageId);
      }
      return newSet;
    });
  };

  const selectAllMessages = () => {
    setSelectedMessages(new Set(allMessages.map(msg => msg._id)));
  };

  const clearSelection = () => {
    setSelectedMessages(new Set());
  };

  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Live Chat Feed</h2>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">
            {allMessages.length} messages
          </span>
          {authStatus.authenticated && (
            <div className="flex items-center space-x-2">
              <button
                onClick={selectAllMessages}
                className="btn btn-sm btn-primary"
              >
                Select All
              </button>
              <button
                onClick={clearSelection}
                className="btn btn-sm btn-warning"
              >
                Clear
              </button>
              {selectedMessages.size > 0 && (
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleBulkModeration('delete')}
                    className="btn btn-sm btn-danger"
                  >
                    Delete ({selectedMessages.size})
                  </button>
                  <button
                    onClick={() => handleBulkModeration('timeout')}
                    className="btn btn-sm btn-warning"
                  >
                    Timeout ({selectedMessages.size})
                  </button>
                  <button
                    onClick={() => handleBulkModeration('ban')}
                    className="btn btn-sm btn-danger"
                  >
                    Ban ({selectedMessages.size})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="h-96 overflow-y-auto space-y-2 border border-gray-200 rounded-lg p-4">
        {allMessages.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            No messages yet. Start a live stream to see chat messages here.
          </div>
        ) : (
          allMessages.map((message) => (
            <ChatMessage
              key={message._id}
              message={message}
              isSelected={selectedMessages.has(message._id)}
              onSelect={() => toggleMessageSelection(message._id)}
              onModerate={handleModeration}
              canModerate={authStatus.authenticated}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

export default ChatFeed;
