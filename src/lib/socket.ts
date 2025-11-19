'use client';

import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001', {
      autoConnect: false,
      transports: ['websocket', 'polling'],
    });
  }
  return socket;
};

export const connectSocket = (userId: string): Socket => {
  const socket = getSocket();

  if (!socket.connected) {
    socket.auth = { userId };
    socket.connect();
  }

  return socket;
};

export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
  }
};

// Event types for type safety
export type SocketEvents = {
  // Task events
  'task:created': { task: any; projectId: string };
  'task:updated': { task: any; projectId: string };
  'task:deleted': { taskId: string; projectId: string };
  'task:status-changed': {
    taskId: string;
    projectId: string;
    newStatus: string;
    userId: string;
    gamification?: {
      xpAwarded: number;
      badgesUnlocked: any[];
      levelUp: boolean;
      newLevel: number;
    };
  };

  // Project events
  'project:created': { project: any };
  'project:updated': { project: any };
  'project:member-added': { projectId: string; member: any };
  'project:member-removed': { projectId: string; userId: string };

  // User events
  'user:xp-gained': { userId: string; amount: number; reason: string };
  'user:level-up': { userId: string; newLevel: number };
  'user:badge-unlocked': { userId: string; badge: any };

  // Notification events
  'notification:new': {
    type: string;
    title: string;
    message: string;
    data?: any;
  };
};
