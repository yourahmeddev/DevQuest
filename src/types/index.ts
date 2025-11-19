import type {
  User,
  Project,
  Task,
  Badge,
  Quest,
  Comment,
  Message,
  ProjectMember,
  UserBadge,
  XPTransaction,
  QuestProgress,
} from '@prisma/client';

// Re-export Prisma types
export type {
  User,
  Project,
  Task,
  Badge,
  Quest,
  Comment,
  Message,
  ProjectMember,
  UserBadge,
  XPTransaction,
  QuestProgress,
};

// Define enum types as string unions (SQLite compatibility)
export type Role = 'CLIENT' | 'PROJECT_MANAGER' | 'DEVELOPER';
export type ProjectStatus = 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
export type ProjectRole = 'OWNER' | 'MANAGER' | 'MEMBER';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type BadgeCategory = 'TASKS' | 'STREAKS' | 'COLLABORATION' | 'SPEED' | 'QUALITY' | 'SPECIAL';
export type XPCategory = 'TASK_COMPLETE' | 'BADGE_EARNED' | 'STREAK_BONUS' | 'QUEST_COMPLETE' | 'REVIEW_APPROVED' | 'EARLY_COMPLETION' | 'COLLABORATION';
export type QuestType = 'DAILY' | 'WEEKLY' | 'SPECIAL';

// Extended types with relations

export type UserWithRelations = User & {
  ownedProjects?: Project[];
  projectMembers?: ProjectMemberWithProject[];
  assignedTasks?: Task[];
  earnedBadges?: UserBadgeWithBadge[];
  xpTransactions?: XPTransaction[];
};

export type ProjectWithRelations = Project & {
  owner: User;
  members: ProjectMemberWithUser[];
  tasks?: TaskWithRelations[];
  _count?: {
    tasks: number;
    members: number;
  };
};

export type ProjectMemberWithUser = ProjectMember & {
  user: User;
};

export type ProjectMemberWithProject = ProjectMember & {
  project: Project;
};

export type TaskWithRelations = Task & {
  project?: Project;
  assignee?: User | null;
  creator: User;
  comments?: CommentWithAuthor[];
  _count?: {
    comments: number;
  };
};

export type CommentWithAuthor = Comment & {
  author: User;
};

export type UserBadgeWithBadge = UserBadge & {
  badge: Badge;
};

export type QuestWithProgress = Quest & {
  progress?: QuestProgress[];
  userProgress?: QuestProgress;
};

export type MessageWithSender = Message & {
  sender: User;
};

// API Response types

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

// Leaderboard types

export type LeaderboardEntry = {
  rank: number;
  userId: string;
  name: string;
  avatar: string | null;
  xp: number;
  level: number;
  tasksCompleted: number;
  streak: number;
};

// Stats types

export type UserStats = {
  totalXP: number;
  level: number;
  xpToNextLevel: number;
  xpProgress: number;
  tasksCompleted: number;
  tasksInProgress: number;
  streak: number;
  badgesEarned: number;
  rank: number;
};

export type ProjectStats = {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  reviewTasks: number;
  todoTasks: number;
  completionRate: number;
  members: number;
};

// Dashboard types

export type DashboardData = {
  stats: UserStats;
  recentTasks: TaskWithRelations[];
  activeQuests: QuestWithProgress[];
  recentBadges: UserBadgeWithBadge[];
  recentActivity: ActivityItem[];
};

export type ActivityItem = {
  id: string;
  type: 'task_completed' | 'badge_earned' | 'level_up' | 'quest_completed' | 'comment';
  description: string;
  xpGained?: number;
  createdAt: Date;
};

// Form types

export type CreateProjectInput = {
  name: string;
  description?: string;
};

export type UpdateProjectInput = {
  name?: string;
  description?: string;
  status?: ProjectStatus;
};

export type CreateTaskInput = {
  title: string;
  description?: string;
  priority?: Priority;
  dueDate?: Date | string;
  assigneeId?: string;
  projectId: string;
};

export type UpdateTaskInput = {
  title?: string;
  description?: string;
  priority?: Priority;
  dueDate?: Date | string | null;
  assigneeId?: string | null;
  status?: TaskStatus;
  order?: number;
};

export type RegisterInput = {
  email: string;
  password: string;
  name: string;
  role?: Role;
};

export type LoginInput = {
  email: string;
  password: string;
};

// Session types

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatar: string | null;
  xp: number;
  level: number;
};

// Kanban types

export type KanbanColumn = {
  id: TaskStatus;
  title: string;
  tasks: TaskWithRelations[];
};

export type KanbanBoard = KanbanColumn[];

// Socket event types

export type SocketEvents = {
  // Task events
  'task:created': TaskWithRelations;
  'task:updated': TaskWithRelations;
  'task:deleted': { taskId: string; projectId: string };
  'task:moved': { taskId: string; newStatus: TaskStatus; newOrder: number };

  // Project events
  'project:updated': ProjectWithRelations;
  'member:added': { projectId: string; member: ProjectMemberWithUser };
  'member:removed': { projectId: string; userId: string };

  // Gamification events
  'xp:gained': { userId: string; amount: number; reason: string };
  'level:up': { userId: string; newLevel: number };
  'badge:earned': { userId: string; badge: Badge };
  'quest:completed': { userId: string; quest: Quest };

  // Chat events
  'message:sent': MessageWithSender;

  // Presence events
  'user:online': { userId: string };
  'user:offline': { userId: string };
};
