'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Socket } from 'socket.io-client';
import { connectSocket, disconnectSocket, getSocket } from '@/lib/socket';
import { showXPGain, showBadgeUnlock, showLevelUp, showSuccess } from '@/lib/gamification-toast';

type SocketContextType = {
  socket: Socket | null;
  isConnected: boolean;
  joinProject: (projectId: string) => void;
  leaveProject: (projectId: string) => void;
};

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  joinProject: () => {},
  leaveProject: () => {},
});

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (session?.user?.id) {
      const socketInstance = connectSocket(session.user.id);
      setSocket(socketInstance);

      socketInstance.on('connect', () => {
        console.log('Socket connected');
        setIsConnected(true);
      });

      socketInstance.on('disconnect', () => {
        console.log('Socket disconnected');
        setIsConnected(false);
      });

      // Listen for gamification events
      socketInstance.on('user:xp-gained', (data) => {
        if (data.userId === session.user.id) {
          showXPGain(data.amount, data.reason);
        }
      });

      socketInstance.on('user:level-up', (data) => {
        if (data.userId === session.user.id) {
          showLevelUp(data.newLevel);
        }
      });

      socketInstance.on('user:badge-unlocked', (data) => {
        if (data.userId === session.user.id) {
          showBadgeUnlock(data.badge.name, data.badge.xpBonus);
        }
      });

      socketInstance.on('notification:new', (data) => {
        showSuccess(data.title, data.message);
      });

      return () => {
        disconnectSocket();
        setSocket(null);
        setIsConnected(false);
      };
    }
  }, [session?.user?.id]);

  const joinProject = (projectId: string) => {
    if (socket && isConnected) {
      socket.emit('project:join', projectId);
    }
  };

  const leaveProject = (projectId: string) => {
    if (socket && isConnected) {
      socket.emit('project:leave', projectId);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, isConnected, joinProject, leaveProject }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
