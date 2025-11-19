'use client';

import { useEffect } from 'react';
import { useSocket } from '@/contexts/SocketContext';

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  xpReward: number;
  assignee: { id: string; name: string; avatar: string | null } | null;
  _count: { comments: number };
};

type UseProjectSocketOptions = {
  projectId: string;
  onTaskCreated?: (task: Task) => void;
  onTaskUpdated?: (task: Task) => void;
  onTaskDeleted?: (taskId: string) => void;
  onTaskStatusChanged?: (taskId: string, newStatus: string, userId: string) => void;
  onMemberAdded?: (member: any) => void;
  onMemberRemoved?: (userId: string) => void;
};

export function useProjectSocket({
  projectId,
  onTaskCreated,
  onTaskUpdated,
  onTaskDeleted,
  onTaskStatusChanged,
  onMemberAdded,
  onMemberRemoved,
}: UseProjectSocketOptions) {
  const { socket, isConnected, joinProject, leaveProject } = useSocket();

  useEffect(() => {
    if (!projectId || !isConnected) return;

    // Join the project room
    joinProject(projectId);

    // Set up event listeners
    if (socket) {
      if (onTaskCreated) {
        socket.on('task:created', (data) => {
          if (data.projectId === projectId) {
            onTaskCreated(data.task);
          }
        });
      }

      if (onTaskUpdated) {
        socket.on('task:updated', (data) => {
          if (data.projectId === projectId) {
            onTaskUpdated(data.task);
          }
        });
      }

      if (onTaskDeleted) {
        socket.on('task:deleted', (data) => {
          if (data.projectId === projectId) {
            onTaskDeleted(data.taskId);
          }
        });
      }

      if (onTaskStatusChanged) {
        socket.on('task:status-changed', (data) => {
          if (data.projectId === projectId) {
            onTaskStatusChanged(data.taskId, data.newStatus, data.userId);
          }
        });
      }

      if (onMemberAdded) {
        socket.on('project:member-added', (data) => {
          if (data.projectId === projectId) {
            onMemberAdded(data.member);
          }
        });
      }

      if (onMemberRemoved) {
        socket.on('project:member-removed', (data) => {
          if (data.projectId === projectId) {
            onMemberRemoved(data.userId);
          }
        });
      }
    }

    // Cleanup
    return () => {
      leaveProject(projectId);
      if (socket) {
        socket.off('task:created');
        socket.off('task:updated');
        socket.off('task:deleted');
        socket.off('task:status-changed');
        socket.off('project:member-added');
        socket.off('project:member-removed');
      }
    };
  }, [projectId, isConnected, socket, joinProject, leaveProject]);

  return { isConnected };
}
