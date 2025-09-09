import React from 'react';
import { SocketProvider } from './contexts/SocketContext';
import Navbar from './components/Navbar';
import ChatFeed from './components/ChatFeed';
import BannedWords from './components/BannedWords';
import Logs from './components/Logs';

function App() {
  return (
    <SocketProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chat Feed - Takes up 2/3 of the width on large screens */}
            <div className="lg:col-span-2">
              <ChatFeed />
            </div>
            
            {/* Sidebar - Takes up 1/3 of the width on large screens */}
            <div className="lg:col-span-1 space-y-6">
              <BannedWords />
              <Logs />
            </div>
          </div>
        </div>
      </div>
    </SocketProvider>
  );
}

export default App;