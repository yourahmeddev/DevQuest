import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';
import { BADGE_DEFINITIONS } from '../src/lib/constants';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create badges
  console.log('Creating badges...');
  for (const badge of BADGE_DEFINITIONS) {
    await prisma.badge.upsert({
      where: { name: badge.name },
      update: {},
      create: {
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
        category: badge.category as any,
        requirement: badge.requirement,
        xpBonus: badge.xpBonus,
      },
    });
  }
  console.log(`✅ Created ${BADGE_DEFINITIONS.length} badges`);

  // Create demo users
  console.log('Creating demo users...');

  const hashedPassword = await hash('Password123', 12);

  // Client user
  const client = await prisma.user.upsert({
    where: { email: 'client@devquest.local' },
    update: {},
    create: {
      email: 'client@devquest.local',
      password: hashedPassword,
      name: 'Alex Client',
      role: 'CLIENT',
      xp: 500,
      level: 4,
    },
  });

  // Project Manager user
  const pm = await prisma.user.upsert({
    where: { email: 'pm@devquest.local' },
    update: {},
    create: {
      email: 'pm@devquest.local',
      password: hashedPassword,
      name: 'Jordan Manager',
      role: 'PROJECT_MANAGER',
      xp: 1200,
      level: 5,
      streak: 5,
    },
  });

  // Developer users
  const dev1 = await prisma.user.upsert({
    where: { email: 'dev1@devquest.local' },
    update: {},
    create: {
      email: 'dev1@devquest.local',
      password: hashedPassword,
      name: 'Sam Developer',
      role: 'DEVELOPER',
      xp: 750,
      level: 4,
      streak: 3,
    },
  });

  const dev2 = await prisma.user.upsert({
    where: { email: 'dev2@devquest.local' },
    update: {},
    create: {
      email: 'dev2@devquest.local',
      password: hashedPassword,
      name: 'Riley Coder',
      role: 'DEVELOPER',
      xp: 300,
      level: 3,
    },
  });

  console.log('✅ Created 4 demo users');

  // Award some badges to demo users
  console.log('Awarding badges to demo users...');

  const firstBloodBadge = await prisma.badge.findUnique({
    where: { name: 'First Blood' },
  });

  const onFireBadge = await prisma.badge.findUnique({
    where: { name: 'On Fire' },
  });

  if (firstBloodBadge) {
    await prisma.userBadge.upsert({
      where: {
        userId_badgeId: {
          userId: dev1.id,
          badgeId: firstBloodBadge.id,
        },
      },
      update: {},
      create: {
        userId: dev1.id,
        badgeId: firstBloodBadge.id,
      },
    });

    await prisma.userBadge.upsert({
      where: {
        userId_badgeId: {
          userId: pm.id,
          badgeId: firstBloodBadge.id,
        },
      },
      update: {},
      create: {
        userId: pm.id,
        badgeId: firstBloodBadge.id,
      },
    });
  }

  if (onFireBadge) {
    await prisma.userBadge.upsert({
      where: {
        userId_badgeId: {
          userId: dev1.id,
          badgeId: onFireBadge.id,
        },
      },
      update: {},
      create: {
        userId: dev1.id,
        badgeId: onFireBadge.id,
      },
    });
  }

  console.log('✅ Awarded demo badges');

  // Create demo project
  console.log('Creating demo project...');

  const project = await prisma.project.upsert({
    where: { id: 'demo-project-1' },
    update: {},
    create: {
      id: 'demo-project-1',
      name: 'DevQuest Platform',
      description: 'Building the gamified project management platform',
      status: 'ACTIVE',
      ownerId: client.id,
    },
  });

  // Add members to project
  await prisma.projectMember.upsert({
    where: {
      projectId_userId: {
        projectId: project.id,
        userId: client.id,
      },
    },
    update: {},
    create: {
      projectId: project.id,
      userId: client.id,
      role: 'OWNER',
    },
  });

  await prisma.projectMember.upsert({
    where: {
      projectId_userId: {
        projectId: project.id,
        userId: pm.id,
      },
    },
    update: {},
    create: {
      projectId: project.id,
      userId: pm.id,
      role: 'MANAGER',
    },
  });

  await prisma.projectMember.upsert({
    where: {
      projectId_userId: {
        projectId: project.id,
        userId: dev1.id,
      },
    },
    update: {},
    create: {
      projectId: project.id,
      userId: dev1.id,
      role: 'MEMBER',
    },
  });

  await prisma.projectMember.upsert({
    where: {
      projectId_userId: {
        projectId: project.id,
        userId: dev2.id,
      },
    },
    update: {},
    create: {
      projectId: project.id,
      userId: dev2.id,
      role: 'MEMBER',
    },
  });

  console.log('✅ Created demo project with members');

  // Create demo tasks
  console.log('Creating demo tasks...');

  const tasks = [
    {
      title: 'Set up Next.js project structure',
      description: 'Initialize the project with proper folder structure and configurations',
      status: 'DONE' as const,
      priority: 'HIGH' as const,
      xpReward: 15,
      assigneeId: dev1.id,
      completedAt: new Date(Date.now() - 86400000 * 2),
    },
    {
      title: 'Design database schema',
      description: 'Create Prisma schema for users, projects, tasks, and gamification',
      status: 'DONE' as const,
      priority: 'HIGH' as const,
      xpReward: 15,
      assigneeId: dev1.id,
      completedAt: new Date(Date.now() - 86400000),
    },
    {
      title: 'Implement authentication',
      description: 'Set up NextAuth with credentials provider for local auth',
      status: 'IN_PROGRESS' as const,
      priority: 'URGENT' as const,
      xpReward: 25,
      assigneeId: dev1.id,
    },
    {
      title: 'Build Kanban board component',
      description: 'Create drag-and-drop Kanban board using @dnd-kit',
      status: 'TODO' as const,
      priority: 'HIGH' as const,
      xpReward: 15,
      assigneeId: dev2.id,
    },
    {
      title: 'Create leaderboard API',
      description: 'API endpoint to fetch and rank users by XP',
      status: 'REVIEW' as const,
      priority: 'MEDIUM' as const,
      xpReward: 10,
      assigneeId: dev2.id,
    },
    {
      title: 'Design badge system',
      description: 'Create badge definitions and award logic',
      status: 'TODO' as const,
      priority: 'MEDIUM' as const,
      xpReward: 10,
      assigneeId: null,
    },
    {
      title: 'Add real-time notifications',
      description: 'Implement Socket.IO for real-time updates',
      status: 'TODO' as const,
      priority: 'LOW' as const,
      xpReward: 8,
      assigneeId: null,
      dueDate: new Date(Date.now() + 86400000 * 7),
    },
  ];

  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];
    await prisma.task.upsert({
      where: { id: `demo-task-${i + 1}` },
      update: {},
      create: {
        id: `demo-task-${i + 1}`,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        xpReward: task.xpReward,
        projectId: project.id,
        creatorId: pm.id,
        assigneeId: task.assigneeId,
        order: i,
        completedAt: task.completedAt,
        dueDate: task.dueDate,
      },
    });
  }

  console.log(`✅ Created ${tasks.length} demo tasks`);

  // Create some XP transactions for demo
  console.log('Creating XP transaction history...');

  // Create XP transactions individually (SQLite doesn't support skipDuplicates)
  const xpTransactions = [
    {
      userId: dev1.id,
      amount: 15,
      reason: 'Completed task: Set up Next.js project structure',
      category: 'TASK_COMPLETE',
      createdAt: new Date(Date.now() - 86400000 * 2),
    },
    {
      userId: dev1.id,
      amount: 15,
      reason: 'Completed task: Design database schema',
      category: 'TASK_COMPLETE',
      createdAt: new Date(Date.now() - 86400000),
    },
    {
      userId: dev1.id,
      amount: 10,
      reason: 'Earned badge: First Blood',
      category: 'BADGE_EARNED',
      createdAt: new Date(Date.now() - 86400000 * 2),
    },
    {
      userId: dev1.id,
      amount: 10,
      reason: '3-day streak bonus',
      category: 'STREAK_BONUS',
      createdAt: new Date(Date.now() - 86400000),
    },
  ];

  for (const tx of xpTransactions) {
    await prisma.xPTransaction.create({ data: tx });
  }

  console.log('✅ Created XP transaction history');

  // Create daily quests
  console.log('Creating daily quests...');

  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  // Create quests individually (SQLite doesn't support skipDuplicates)
  const quests = [
    {
      title: 'Task Crusher',
      description: 'Complete 3 tasks today',
      xpReward: 30,
      type: 'DAILY',
      requirement: 3,
      expiresAt: endOfDay,
    },
    {
      title: 'Communicator',
      description: 'Leave 5 comments on tasks',
      xpReward: 25,
      type: 'DAILY',
      requirement: 5,
      expiresAt: endOfDay,
    },
    {
      title: 'Early Starter',
      description: 'Complete a task before noon',
      xpReward: 15,
      type: 'DAILY',
      requirement: 1,
      expiresAt: endOfDay,
    },
  ];

  for (const quest of quests) {
    await prisma.quest.create({ data: quest });
  }

  console.log('✅ Created daily quests');

  console.log('\n🎉 Database seeded successfully!\n');
  console.log('Demo accounts:');
  console.log('  Client:    client@devquest.local / Password123');
  console.log('  PM:        pm@devquest.local / Password123');
  console.log('  Dev 1:     dev1@devquest.local / Password123');
  console.log('  Dev 2:     dev2@devquest.local / Password123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
