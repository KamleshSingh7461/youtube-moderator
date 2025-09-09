import React from 'react';
import { ActionLog } from '../types';

interface LogItemProps {
  log: ActionLog;
}

const LogItem: React.FC<LogItemProps> = ({ log }) => {
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'delete':
        return <span className="badge badge-danger">Delete</span>;
      case 'timeout':
        return <span className="badge badge-warning">Timeout</span>;
      case 'ban':
        return <span className="badge badge-danger">Ban</span>;
      default:
        return <span className="badge badge-primary">{action}</span>;
    }
  };

  const getDurationText = (action: string, duration?: number) => {
    if (action === 'timeout' && duration) {
      const minutes = Math.floor(duration / 60);
      const seconds = duration % 60;
      return `${minutes}m ${seconds}s`;
    }
    return null;
  };

  return (
    <div className="p-3 bg-white border border-gray-200 rounded-lg">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            <span className="font-medium text-gray-900 truncate">
              {log.user_display_name}
            </span>
            {getActionBadge(log.action)}
            {getDurationText(log.action, log.duration) && (
              <span className="text-xs text-gray-500">
                ({getDurationText(log.action, log.duration)})
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600 mb-1">
            {log.reason}
          </p>
          {log.message_text && (
            <p className="text-xs text-gray-500 italic truncate">
              "{log.message_text}"
            </p>
          )}
          <p className="text-xs text-gray-400 mt-1">
            {formatTime(log.createdAt)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LogItem;
