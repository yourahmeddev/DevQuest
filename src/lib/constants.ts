// XP Values for different actions
export const XP_VALUES = {
  TASK_COMPLETE: 10,
  TASK_COMPLETE_HIGH: 15,
  TASK_COMPLETE_URGENT: 25,
  EARLY_COMPLETION: 5,
  STREAK_BONUS: 10,
  QUEST_DAILY: 20,
  QUEST_WEEKLY: 50,
  BADGE_EARNED: 25,
  REVIEW_APPROVED: 5,
  COLLABORATION_BONUS: 3,
  FIRST_TASK_OF_DAY: 5,
} as const;

// Level thresholds - XP required to reach each level
export const LEVEL_THRESHOLDS = [
  0,      // Level 1
  100,    // Level 2
  250,    // Level 3
  500,    // Level 4
  1000,   // Level 5
  1750,   // Level 6
  2750,   // Level 7
  4000,   // Level 8
  5500,   // Level 9
  7500,   // Level 10
  10000,  // Level 11
  13000,  // Level 12
  16500,  // Level 13
  20500,  // Level 14
  25000,  // Level 15
  30000,  // Level 16
  36000,  // Level 17
  43000,  // Level 18
  51000,  // Level 19
  60000,  // Level 20
] as const;

// Badge definitions
export const BADGE_DEFINITIONS = [
  // Task badges
  {
    name: 'First Blood',
    description: 'Complete your first task',
    icon: 'sword',
    category: 'TASKS',
    requirement: JSON.stringify({ tasksCompleted: 1 }),
    xpBonus: 10,
  },
  {
    name: 'Task Apprentice',
    description: 'Complete 10 tasks',
    icon: 'target',
    category: 'TASKS',
    requirement: JSON.stringify({ tasksCompleted: 10 }),
    xpBonus: 25,
  },
  {
    name: 'Task Master',
    description: 'Complete 50 tasks',
    icon: 'trophy',
    category: 'TASKS',
    requirement: JSON.stringify({ tasksCompleted: 50 }),
    xpBonus: 50,
  },
  {
    name: 'Centurion',
    description: 'Complete 100 tasks',
    icon: 'shield',
    category: 'TASKS',
    requirement: JSON.stringify({ tasksCompleted: 100 }),
    xpBonus: 100,
  },

  // Streak badges
  {
    name: 'On Fire',
    description: 'Maintain a 3-day streak',
    icon: 'flame',
    category: 'STREAKS',
    requirement: JSON.stringify({ streak: 3 }),
    xpBonus: 15,
  },
  {
    name: 'Unstoppable',
    description: 'Maintain a 7-day streak',
    icon: 'zap',
    category: 'STREAKS',
    requirement: JSON.stringify({ streak: 7 }),
    xpBonus: 35,
  },
  {
    name: 'Legendary',
    description: 'Maintain a 30-day streak',
    icon: 'crown',
    category: 'STREAKS',
    requirement: JSON.stringify({ streak: 30 }),
    xpBonus: 150,
  },

  // Speed badges
  {
    name: 'Speed Demon',
    description: 'Complete 5 tasks in one day',
    icon: 'rocket',
    category: 'SPEED',
    requirement: JSON.stringify({ dailyTasks: 5 }),
    xpBonus: 30,
  },
  {
    name: 'Early Bird',
    description: 'Complete a task before 9 AM',
    icon: 'sunrise',
    category: 'SPEED',
    requirement: JSON.stringify({ earlyTask: true }),
    xpBonus: 10,
  },
  {
    name: 'Night Owl',
    description: 'Complete a task after 10 PM',
    icon: 'moon',
    category: 'SPEED',
    requirement: JSON.stringify({ lateTask: true }),
    xpBonus: 10,
  },

  // Collaboration badges
  {
    name: 'Team Player',
    description: 'Comment on 10 tasks',
    icon: 'users',
    category: 'COLLABORATION',
    requirement: JSON.stringify({ comments: 10 }),
    xpBonus: 20,
  },
  {
    name: 'Mentor',
    description: 'Review 20 tasks',
    icon: 'book-open',
    category: 'COLLABORATION',
    requirement: JSON.stringify({ reviews: 20 }),
    xpBonus: 40,
  },

  // Quality badges
  {
    name: 'Perfectionist',
    description: 'Complete 10 tasks before their due date',
    icon: 'check-circle',
    category: 'QUALITY',
    requirement: JSON.stringify({ earlyCompletions: 10 }),
    xpBonus: 30,
  },
  {
    name: 'Zero Defects',
    description: 'Have 10 tasks approved on first review',
    icon: 'award',
    category: 'QUALITY',
    requirement: JSON.stringify({ firstTimeApprovals: 10 }),
    xpBonus: 50,
  },

  // Special badges
  {
    name: 'Pioneer',
    description: 'Be one of the first 100 users',
    icon: 'star',
    category: 'SPECIAL',
    requirement: JSON.stringify({ earlyAdopter: true }),
    xpBonus: 50,
  },
  {
    name: 'Quest Champion',
    description: 'Complete 50 daily quests',
    icon: 'scroll',
    category: 'SPECIAL',
    requirement: JSON.stringify({ questsCompleted: 50 }),
    xpBonus: 75,
  },
] as const;

// Task status workflow - defines valid transitions
export const TASK_STATUS_TRANSITIONS = {
  TODO: ['IN_PROGRESS'],
  IN_PROGRESS: ['TODO', 'REVIEW'],
  REVIEW: ['IN_PROGRESS', 'DONE'],
  DONE: ['REVIEW'], // Can be sent back to review if issues found
} as const;

// Priority XP multipliers
export const PRIORITY_XP_MULTIPLIER = {
  LOW: 0.8,
  MEDIUM: 1.0,
  HIGH: 1.5,
  URGENT: 2.5,
} as const;

// Daily quest templates
export const QUEST_TEMPLATES = {
  DAILY: [
    { title: 'Task Crusher', description: 'Complete 3 tasks today', requirement: 3, xpReward: 30 },
    { title: 'Communicator', description: 'Leave 5 comments on tasks', requirement: 5, xpReward: 25 },
    { title: 'Early Starter', description: 'Complete a task before noon', requirement: 1, xpReward: 15 },
    { title: 'Review Master', description: 'Move 2 tasks to review', requirement: 2, xpReward: 20 },
  ],
  WEEKLY: [
    { title: 'Workaholic', description: 'Complete 15 tasks this week', requirement: 15, xpReward: 100 },
    { title: 'Consistent', description: 'Complete at least 1 task each day', requirement: 7, xpReward: 75 },
    { title: 'Collaborator', description: 'Comment on 20 tasks', requirement: 20, xpReward: 60 },
  ],
} as const;

// Role permissions
export const ROLE_PERMISSIONS = {
  CLIENT: {
    canCreateProjects: true,
    canDeleteProjects: true,
    canManageMembers: true,
    canCreateTasks: true,
    canAssignTasks: true,
    canDeleteTasks: true,
    canApproveReviews: true,
  },
  PROJECT_MANAGER: {
    canCreateProjects: true,
    canDeleteProjects: false,
    canManageMembers: true,
    canCreateTasks: true,
    canAssignTasks: true,
    canDeleteTasks: true,
    canApproveReviews: true,
  },
  DEVELOPER: {
    canCreateProjects: false,
    canDeleteProjects: false,
    canManageMembers: false,
    canCreateTasks: false,
    canAssignTasks: false,
    canDeleteTasks: false,
    canApproveReviews: false,
  },
} as const;
