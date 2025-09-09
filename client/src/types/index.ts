export interface Message {
  _id: string;
  live_chat_id: string;
  author: {
    channel_id: string;
    display_name: string;
    is_moderator: boolean;
    is_owner: boolean;
    is_sponsor: boolean;
  };
  message_text: string;
  published_at: string;
  action_taken: 'none' | 'deleted' | 'timeout' | 'ban';
  raw: any;
}

export interface BannedWord {
  _id: string;
  word: string;
  severity: 'delete' | 'timeout' | 'ban';
  case_sensitive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActionLog {
  _id: string;
  user_channel_id: string;
  user_display_name: string;
  action: 'delete' | 'timeout' | 'ban';
  reason: string;
  message_id?: string;
  message_text?: string;
  duration?: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserInfo {
  title: string;
  description: string;
  customUrl: string;
  publishedAt: string;
  thumbnails: {
    default: { url: string; width: number; height: number };
    medium: { url: string; width: number; height: number };
    high: { url: string; width: number; height: number };
  };
}

export interface SocketEvents {
  'connection:status': { status: string; timestamp: string };
  'auth:status': { authenticated: boolean; error?: string; timestamp: string };
  'user:info': UserInfo;
  'user:error': { error: string };
  'message:new': Message;
  'message:updated': Message;
  'action:log': ActionLog;
  'polling:status': { liveChatId: string; messageCount: number; timestamp: string };
  'system:status': { timestamp: string; uptime: number; memory: any };
  'moderate:result': { success: boolean; message: string };
  'moderate:error': { error: string };
}

export interface AuthStatus {
  authenticated: boolean;
  userInfo?: UserInfo;
  error?: string;
}
