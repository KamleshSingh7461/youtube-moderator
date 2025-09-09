import React, { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { logsAPI } from '../services/api';
import { ActionLog } from '../types';
import LogItem from './LogItem';

const Logs: React.FC = () => {
  const { logs: realtimeLogs } = useSocket();
  const [allLogs, setAllLogs] = useState<ActionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    loadLogs();
    loadStats();
  }, []);

  useEffect(() => {
    setAllLogs(prev => [...realtimeLogs, ...prev.filter(log => 
      !realtimeLogs.some(newLog => newLog._id === log._id)
    )].slice(0, 100)); // Keep last 100 logs
  }, [realtimeLogs]);

  const loadLogs = async () => {
    try {
      const response = await logsAPI.getRecent();
      setAllLogs(response.data.logs);
    } catch (error) {
      console.error('Error loading logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await logsAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await logsAPI.exportCSV();
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `moderation_logs_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Error exporting CSV file.');
    }
  };

  const filteredLogs = filter === 'all' 
    ? allLogs 
    : allLogs.filter(log => log.action === filter);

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
        <h2 className="text-lg font-semibold text-gray-900">Action Logs</h2>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">{filteredLogs.length} logs</span>
          <button
            onClick={handleExportCSV}
            className="btn btn-sm btn-primary"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">Total Actions</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{stats.today}</div>
            <div className="text-sm text-gray-600">Today</div>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="mb-4">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="input w-full"
        >
          <option value="all">All Actions</option>
          <option value="delete">Delete</option>
          <option value="timeout">Timeout</option>
          <option value="ban">Ban</option>
        </select>
      </div>

      {/* Logs List */}
      <div className="max-h-64 overflow-y-auto space-y-2">
        {filteredLogs.length === 0 ? (
          <div className="text-center text-gray-500 py-4">
            No action logs yet.
          </div>
        ) : (
          filteredLogs.map((log) => (
            <LogItem key={log._id} log={log} />
          ))
        )}
      </div>
    </div>
  );
};

export default Logs;
