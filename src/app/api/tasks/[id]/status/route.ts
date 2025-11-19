import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { updateTaskStatusSchema } from '@/lib/validations/task';
import { TASK_STATUS_TRANSITIONS } from '@/lib/constants';
import { XPService } from '@/services/xp.service';
import { BadgeService } from '@/services/badge.service';
import { QuestService } from '@/services/quest.service';
import type { TaskStatus } from '@prisma/client';

// PATCH /api/tasks/[id]/status - Update task status
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const task = await prisma.task.findUnique({
      where: { id: params.id },
      include: {
        project: {
          include: {
            members: true,
          },
        },
        assignee: true,
      },
    });

    if (!task) {
      return NextResponse.json(
        { success: false, error: 'Task not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { status: newStatus } = updateTaskStatusSchema.parse(body);

    // Check if transition is valid
    const allowedTransitions = TASK_STATUS_TRANSITIONS[task.status as keyof typeof TASK_STATUS_TRANSITIONS];
    if (!allowedTransitions.includes(newStatus as any)) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot transition from ${task.status} to ${newStatus}`,
        },
        { status: 400 }
      );
    }

    // Check permissions
    const userMembership = task.project.members.find(
      (m) => m.userId === session.user.id
    );
    const isAssignee = task.assigneeId === session.user.id;
    const canUpdate =
      isAssignee ||
      task.project.ownerId === session.user.id ||
      userMembership?.role === 'OWNER' ||
      userMembership?.role === 'MANAGER';

    if (!canUpdate) {
      return NextResponse.json(
        { success: false, error: 'You do not have permission to update this task' },
        { status: 403 }
      );
    }

    // Special handling for completing tasks (moving to DONE)
    let xpAwarded = 0;
    let leveledUp = false;
    let newBadges: any[] = [];

    if (newStatus === 'DONE' && task.status !== 'DONE' && task.assigneeId) {
      // Calculate XP
      const isEarly = task.dueDate && new Date() < new Date(task.dueDate);

      // Check if this is first task of the day
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tasksCompletedToday = await prisma.task.count({
        where: {
          assigneeId: task.assigneeId,
          status: 'DONE',
          completedAt: { gte: today },
        },
      });
      const isFirstOfDay = tasksCompletedToday === 0;

      // Calculate and award XP
      xpAwarded = XPService.calculateTaskXP(task.priority, isEarly, isFirstOfDay);

      const xpResult = await XPService.awardXP(
        task.assigneeId,
        xpAwarded,
        `Completed task: ${task.title}`,
        'TASK_COMPLETE'
      );

      leveledUp = xpResult.leveledUp;

      // Update streak
      await XPService.updateStreak(task.assigneeId);

      // Check for new badges
      newBadges = await BadgeService.checkAndAwardBadges(task.assigneeId);

      // Update quest progress
      await QuestService.updateQuestProgress(task.assigneeId, 'task_complete');
    }

    // Update task
    const updatedTask = await prisma.task.update({
      where: { id: params.id },
      data: {
        status: newStatus,
        completedAt: newStatus === 'DONE' ? new Date() : null,
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            avatar: true,
            xp: true,
            level: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        _count: {
          select: { comments: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedTask,
      gamification: {
        xpAwarded,
        leveledUp,
        newBadges: newBadges.map((b) => ({
          id: b.id,
          name: b.name,
          icon: b.icon,
        })),
      },
    });
  } catch (error) {
    console.error('Error updating task status:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update task status' },
      { status: 500 }
    );
  }
}
