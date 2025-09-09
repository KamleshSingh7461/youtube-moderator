import React, { useState } from 'react';
import { BannedWord } from '../types';

interface BannedWordItemProps {
  word: BannedWord;
  onUpdate: (id: string, word: string, severity: 'delete' | 'timeout' | 'ban', case_sensitive: boolean) => void;
  onDelete: (id: string) => void;
}

const BannedWordItem: React.FC<BannedWordItemProps> = ({ word, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editWord, setEditWord] = useState(word.word);
  const [editSeverity, setEditSeverity] = useState(word.severity);
  const [editCaseSensitive, setEditCaseSensitive] = useState(word.case_sensitive);

  const handleSave = () => {
    if (editWord.trim() !== word.word || editSeverity !== word.severity || editCaseSensitive !== word.case_sensitive) {
      onUpdate(word._id, editWord.trim(), editSeverity, editCaseSensitive);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditWord(word.word);
    setEditSeverity(word.severity);
    setEditCaseSensitive(word.case_sensitive);
    setIsEditing(false);
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'delete':
        return <span className="badge badge-danger">Delete</span>;
      case 'timeout':
        return <span className="badge badge-warning">Timeout</span>;
      case 'ban':
        return <span className="badge badge-danger">Ban</span>;
      default:
        return <span className="badge badge-primary">{severity}</span>;
    }
  };

  if (isEditing) {
    return (
      <div className="p-3 bg-white border border-gray-200 rounded-lg">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={editWord}
            onChange={(e) => setEditWord(e.target.value)}
            className="input flex-1"
            autoFocus
          />
          <select
            value={editSeverity}
            onChange={(e) => setEditSeverity(e.target.value as 'delete' | 'timeout' | 'ban')}
            className="input w-24"
          >
            <option value="delete">Delete</option>
            <option value="timeout">Timeout</option>
            <option value="ban">Ban</option>
          </select>
          <label className="flex items-center space-x-1">
            <input
              type="checkbox"
              checked={editCaseSensitive}
              onChange={(e) => setEditCaseSensitive(e.target.checked)}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="text-xs text-gray-600">Case</span>
          </label>
          <button
            onClick={handleSave}
            className="btn btn-sm btn-success"
          >
            Save
          </button>
          <button
            onClick={handleCancel}
            className="btn btn-sm btn-warning"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
      <div className="flex items-center space-x-3">
        <span className="font-mono text-sm font-medium text-gray-900">
          {word.word}
        </span>
        {getSeverityBadge(word.severity)}
        {word.case_sensitive && (
          <span className="badge badge-primary">Case Sensitive</span>
        )}
      </div>
      <div className="flex items-center space-x-1">
        <button
          onClick={() => setIsEditing(true)}
          className="btn btn-sm btn-primary"
          title="Edit word"
        >
          ✏️
        </button>
        <button
          onClick={() => onDelete(word._id)}
          className="btn btn-sm btn-danger"
          title="Delete word"
        >
          🗑️
        </button>
      </div>
    </div>
  );
};

export default BannedWordItem;
