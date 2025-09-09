import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { SocketEvents, AuthStatus, UserInfo, Message, ActionLog } from '../types';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  authStatus: AuthStatus;
  messages: Message[];
  logs: ActionLog[];
  userInfo: UserInfo | null;
  pollingStatus: any;
  systemStatus: any;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

interface SocketProviderProps {
  children: ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [authStatus, setAuthStatus] = useState<AuthStatus>({ authenticated: false });
  const [messages, setMessages] = useState<Message[]>([]);
  const [logs, setLogs] = useState<ActionLog[]>([]);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [pollingStatus, setPollingStatus] = useState<any>(null);
  const [systemStatus, setSystemStatus] = useState<any>(null);

  useEffect(() => {
    const socketUrl = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';
    const newSocket = io(socketUrl);

    newSocket.on('connect', () => {
      console.log('🔌 Connected to server');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('🔌 Disconnected from server');
      setIsConnected(false);
    });

    newSocket.on('connection:status', (data) => {
      console.log('📡 Connection status:', data);
    });

    newSocket.on('auth:status', (data) => {
      console.log('🔐 Auth status:', data);
      setAuthStatus({
        authenticated: data.authenticated,
        error: data.error,
      });
    });

    newSocket.on('user:info', (data) => {
      console.log('👤 User info:', data);
      setUserInfo(data);
      setAuthStatus(prev => ({ ...prev, userInfo: data }));
    });

    newSocket.on('user:error', (data) => {
      console.error('❌ User error:', data);
      setAuthStatus(prev => ({ ...prev, error: data.error }));
    });

    newSocket.on('message:new', (message: Message) => {
      console.log('💬 New message:', message);
      setMessages(prev => [message, ...prev].slice(0, 100)); // Keep last 100 messages
    });

    newSocket.on('message:updated', (message: Message) => {
      console.log('🔄 Message updated:', message);
      setMessages(prev => 
        prev.map(msg => msg._id === message._id ? message : msg)
      );
    });

    newSocket.on('action:log', (log: ActionLog) => {
      console.log('📝 Action log:', log);
      setLogs(prev => [log, ...prev].slice(0, 100)); // Keep last 100 logs
    });

    newSocket.on('polling:status', (status) => {
      console.log('📊 Polling status:', status);
      setPollingStatus(status);
    });

    newSocket.on('system:status', (status) => {
      console.log('⚙️ System status:', status);
      setSystemStatus(status);
    });

    newSocket.on('moderate:result', (result) => {
      console.log('✅ Moderation result:', result);
    });

    newSocket.on('moderate:error', (error) => {
      console.error('❌ Moderation error:', error);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const value: SocketContextType = {
    socket,
    isConnected,
    authStatus,
    messages,
    logs,
    userInfo,
    pollingStatus,
    systemStatus,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = (): SocketContextType => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
