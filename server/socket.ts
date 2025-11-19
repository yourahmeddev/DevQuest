import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';

let io: SocketIOServer | null = null;

export function initSocketServer(httpServer: HTTPServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket: Socket) => {
    const userId = socket.handshake.auth.userId;
    console.log(`User connected: ${userId} (${socket.id})`);

    // Join user's personal room for direct notifications
    if (userId) {
      socket.join(`user:${userId}`);
    }

    // Project room management
    socket.on('project:join', (projectId: string) => {
      socket.join(`project:${projectId}`);
      console.log(`User ${userId} joined project ${projectId}`);
    });

    socket.on('project:leave', (projectId: string) => {
      socket.leave(`project:${projectId}`);
      console.log(`User ${userId} left project ${projectId}`);
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${userId} (${socket.id})`);
    });
  });

  return io;
}

export function getIO(): SocketIOServer | null {
  return io;
}

// Emit functions for use in API routes
export function emitToProject(projectId: string, event: string, data: any) {
  if (io) {
    io.to(`project:${projectId}`).emit(event, data);
  }
}

export function emitToUser(userId: string, event: string, data: any) {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
}

export function emitToAll(event: string, data: any) {
  if (io) {
    io.emit(event, data);
  }
}

// Specific event emitters
export function emitTaskCreated(projectId: string, task: any) {
  emitToProject(projectId, 'task:created', { task, projectId });
}

export function emitTaskUpdated(projectId: string, task: any) {
  emitToProject(projectId, 'task:updated', { task, projectId });
}

export function emitTaskDeleted(projectId: string, taskId: string) {
  emitToProject(projectId, 'task:deleted', { taskId, projectId });
}

export function emitTaskStatusChanged(
  projectId: string,
  taskId: string,
  newStatus: string,
  userId: string,
  gamification?: any
) {
  emitToProject(projectId, 'task:status-changed', {
    taskId,
    projectId,
    newStatus,
    userId,
    gamification,
  });
}

export function emitXPGained(userId: string, amount: number, reason: string) {
  emitToUser(userId, 'user:xp-gained', { userId, amount, reason });
}

export function emitLevelUp(userId: string, newLevel: number) {
  emitToUser(userId, 'user:level-up', { userId, newLevel });
}

export function emitBadgeUnlocked(userId: string, badge: any) {
  emitToUser(userId, 'user:badge-unlocked', { userId, badge });
}

export function emitNotification(
  userId: string,
  type: string,
  title: string,
  message: string,
  data?: any
) {
  emitToUser(userId, 'notification:new', { type, title, message, data });
}
