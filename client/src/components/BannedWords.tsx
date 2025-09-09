import React, { useState, useEffect } from 'react';
import { bannedWordsAPI } from '../services/api';
import { BannedWord } from '../types';
import BannedWordItem from './BannedWordItem';

const BannedWords: React.FC = () => {
  const [words, setWords] = useState<BannedWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [newWord, setNewWord] = useState('');
  const [newSeverity, setNewSeverity] = useState<'delete' | 'timeout' | 'ban'>('delete');
  const [newCaseSensitive, setNewCaseSensitive] = useState(false);
  const [bulkWords, setBulkWords] = useState('');
  const [showBulkForm, setShowBulkForm] = useState(false);

  useEffect(() => {
    loadWords();
  }, []);

  const loadWords = async () => {
    try {
      const response = await bannedWordsAPI.getWords();
      setWords(response.data.words);
    } catch (error) {
      console.error('Error loading banned words:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim()) return;

    try {
      await bannedWordsAPI.addWord(newWord.trim(), newSeverity, newCaseSensitive);
      setNewWord('');
      setNewSeverity('delete');
      setNewCaseSensitive(false);
      loadWords();
    } catch (error) {
      console.error('Error adding word:', error);
      alert('Error adding word. It may already exist.');
    }
  };

  const handleBulkAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkWords.trim()) return;

    const wordList = bulkWords
      .split('\n')
      .map(word => word.trim())
      .filter(word => word.length > 0);

    if (wordList.length === 0) return;

    try {
      await bannedWordsAPI.bulkAdd(wordList);
      setBulkWords('');
      setShowBulkForm(false);
      loadWords();
    } catch (error) {
      console.error('Error bulk adding words:', error);
      alert('Error adding words.');
    }
  };

  const handleDeleteWord = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this word?')) return;

    try {
      await bannedWordsAPI.deleteWord(id);
      loadWords();
    } catch (error) {
      console.error('Error deleting word:', error);
      alert('Error deleting word.');
    }
  };

  const handleUpdateWord = async (id: string, word: string, severity: 'delete' | 'timeout' | 'ban', case_sensitive: boolean) => {
    try {
      await bannedWordsAPI.updateWord(id, word, severity, case_sensitive);
      loadWords();
    } catch (error) {
      console.error('Error updating word:', error);
      alert('Error updating word.');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Are you sure you want to delete ALL banned words? This action cannot be undone.')) return;

    try {
      await bannedWordsAPI.clearAll();
      loadWords();
    } catch (error) {
      console.error('Error clearing words:', error);
      alert('Error clearing words.');
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Banned Words</h2>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">{words.length} words</span>
          {words.length > 0 && (
            <button
              onClick={handleClearAll}
              className="btn btn-sm btn-danger"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Add Word Form */}
      <form onSubmit={handleAddWord} className="mb-4 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-2 mb-2">
          <input
            type="text"
            value={newWord}
            onChange={(e) => setNewWord(e.target.value)}
            placeholder="Enter banned word..."
            className="input flex-1"
            required
          />
          <select
            value={newSeverity}
            onChange={(e) => setNewSeverity(e.target.value as 'delete' | 'timeout' | 'ban')}
            className="input w-24"
          >
            <option value="delete">Delete</option>
            <option value="timeout">Timeout</option>
            <option value="ban">Ban</option>
          </select>
          <label className="flex items-center space-x-1">
            <input
              type="checkbox"
              checked={newCaseSensitive}
              onChange={(e) => setNewCaseSensitive(e.target.checked)}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="text-xs text-gray-600">Case sensitive</span>
          </label>
          <button type="submit" className="btn btn-sm btn-primary">
            Add
          </button>
        </div>
        <button
          type="button"
          onClick={() => setShowBulkForm(!showBulkForm)}
          className="text-xs text-primary-600 hover:text-primary-800"
        >
          {showBulkForm ? 'Hide' : 'Show'} bulk add form
        </button>
      </form>

      {/* Bulk Add Form */}
      {showBulkForm && (
        <form onSubmit={handleBulkAdd} className="mb-4 p-4 bg-gray-50 rounded-lg">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Add multiple words (one per line):
          </label>
          <textarea
            value={bulkWords}
            onChange={(e) => setBulkWords(e.target.value)}
            placeholder="word1&#10;word2&#10;word3"
            className="input w-full h-24"
          />
          <div className="flex justify-end space-x-2 mt-2">
            <button
              type="button"
              onClick={() => setShowBulkForm(false)}
              className="btn btn-sm btn-warning"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-sm btn-primary">
              Add All
            </button>
          </div>
        </form>
      )}

      {/* Words List */}
      <div className="max-h-64 overflow-y-auto space-y-2">
        {words.length === 0 ? (
          <div className="text-center text-gray-500 py-4">
            No banned words yet. Add some words to start moderating.
          </div>
        ) : (
          words.map((word) => (
            <BannedWordItem
              key={word._id}
              word={word}
              onUpdate={handleUpdateWord}
              onDelete={handleDeleteWord}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default BannedWords;
