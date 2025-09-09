import React from 'react';
import { Message } from '../types';

interface ChatMessageProps {
  message: Message;
  isSelected: boolean;
  onSelect: () => void;
  onModerate: (messageId: string, action: 'delete' | 'timeout' | 'ban') => void;
  canModerate: boolean;
}

const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  isSelected,
  onSelect,
  onModerate,
  canModerate,
}) => {
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString();
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'deleted':
        return <span className="badge badge-danger">Deleted</span>;
      case 'timeout':
        return <span className="badge badge-warning">Timeout</span>;
      case 'ban':
        return <span className="badge badge-danger">Banned</span>;
      default:
        return null;
    }
  };

  const getAuthorBadges = () => {
    const badges = [];
    if (message.author.is_owner) {
      badges.push(<span key="owner" className="badge badge-primary">Owner</span>);
    }
    if (message.author.is_moderator) {
      badges.push(<span key="mod" className="badge badge-success">Mod</span>);
    }
    if (message.author.is_sponsor) {
      badges.push(<span key="sponsor" className="badge badge-warning">Sponsor</span>);
    }
    return badges;
  };

  return (
    <div
      className={`p-3 rounded-lg border transition-colors duration-200 ${
        isSelected
          ? 'bg-primary-50 border-primary-300'
          : 'bg-white border-gray-200 hover:bg-gray-50'
      } ${message.action_taken !== 'none' ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onSelect}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="font-medium text-gray-900 truncate">
              {message.author.display_name}
            </span>
            <div className="flex space-x-1">
              {getAuthorBadges()}
            </div>
            <span className="text-xs text-gray-500">
              {formatTime(message.published_at)}
            </span>
          </div>
          <p className="text-gray-800 text-sm break-words">
            {message.message_text}
          </p>
          {message.action_taken !== 'none' && (
            <div className="mt-2">
              {getActionBadge(message.action_taken)}
            </div>
          )}
        </div>
        
        {canModerate && message.action_taken === 'none' && (
          <div className="flex items-center space-x-1 ml-2">
            <button
              onClick={() => onModerate(message._id, 'delete')}
              className="btn btn-sm btn-danger"
              title="Delete message"
            >
              🗑️
            </button>
            <button
              onClick={() => onModerate(message._id, 'timeout')}
              className="btn btn-sm btn-warning"
              title="Timeout user (5 min)"
            >
              ⏱️
            </button>
            <button
              onClick={() => onModerate(message._id, 'ban')}
              className="btn btn-sm btn-danger"
              title="Ban user"
            >
              🚫
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
