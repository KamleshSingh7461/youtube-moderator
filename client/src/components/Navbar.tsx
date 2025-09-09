import React, { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { authAPI } from '../services/api';

const Navbar: React.FC = () => {
  const { isConnected, authStatus, userInfo, systemStatus } = useSocket();
  const [authUrl, setAuthUrl] = useState<string>('');

  useEffect(() => {
    const getAuthUrl = async () => {
      try {
        const response = await authAPI.getAuthUrl();
        setAuthUrl(response.data.authUrl);
      } catch (error) {
        console.error('Error getting auth URL:', error);
      }
    };

    if (!authStatus.authenticated) {
      getAuthUrl();
    }
  }, [authStatus.authenticated]);

  const handleLogin = () => {
    if (authUrl) {
      window.location.href = authUrl;
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      window.location.reload();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Title */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold text-gray-900">
                YouTube Chat Moderation
              </h1>
            </div>
          </div>

          {/* Status and User Info */}
          <div className="flex items-center space-x-4">
            {/* Connection Status */}
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-sm text-gray-600">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>

            {/* System Status */}
            {systemStatus && (
              <div className="text-xs text-gray-500">
                Uptime: {formatUptime(systemStatus.uptime)}
              </div>
            )}

            {/* Auth Section */}
            {authStatus.authenticated ? (
              <div className="flex items-center space-x-3">
                {userInfo && (
                  <div className="flex items-center space-x-2">
                    <img
                      src={userInfo.thumbnails?.default?.url}
                      alt="Profile"
                      className="w-8 h-8 rounded-full"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      {userInfo.title}
                    </span>
                  </div>
                )}
                <button
                  onClick={handleLogout}
                  className="btn btn-sm btn-danger"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="btn btn-primary"
                disabled={!authUrl}
              >
                Login with Google
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
