import prisma from '@/lib/prisma';
import { XPService } from './xp.service';
import type { Badge } from '@prisma/client';

type BadgeRequirement = {
  tasksCompleted?: number;
  streak?: number;
  dailyTasks?: number;
  earlyTask?: boolean;
  lateTask?: boolean;
  comments?: number;
  reviews?: number;
  earlyCompletions?: number;
  firstTimeApprovals?: number;
  earlyAdopter?: boolean;
  questsCompleted?: number;
};

export class BadgeService {
  /**
   * Check and award badges for a user based on their stats
   */
  static async checkAndAwardBadges(userId: string): Promise<Badge[]> {
    const earnedBadges: Badge[] = [];

    // Get user stats
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        earnedBadges: true,
        assignedTasks: {
          where: { status: 'DONE' },
        },
        comments: true,
      },
    });

    if (!user) return earnedBadges;

    // Get all badges
    const allBadges = await prisma.badge.findMany();
    const earnedBadgeIds = new Set(user.earnedBadges.map((ub) => ub.badgeId));

    // Check each badge
    for (const badge of allBadges) {
      if (earnedBadgeIds.has(badge.id)) continue;

      const requirement = JSON.parse(badge.requirement) as BadgeRequirement;
      let earned = false;

      // Check task completion badges
      if (requirement.tasksCompleted) {
        earned = user.assignedTasks.length >= requirement.tasksCompleted;
      }

      // Check streak badges
      if (requirement.streak) {
        earned = user.streak >= requirement.streak;
      }

      // Check daily tasks (Speed Demon)
      if (requirement.dailyTasks) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayTasks = user.assignedTasks.filter(
          (t) => t.completedAt && new Date(t.completedAt) >= today
        );
        earned = todayTasks.length >= requirement.dailyTasks;
      }

      // Check early task (before 9 AM)
      if (requirement.earlyTask) {
        earned = user.assignedTasks.some((t) => {
          if (!t.completedAt) return false;
          const hour = new Date(t.completedAt).getHours();
          return hour < 9;
        });
      }

      // Check late task (after 10 PM)
      if (requirement.lateTask) {
        earned = user.assignedTasks.some((t) => {
          if (!t.completedAt) return false;
          const hour = new Date(t.completedAt).getHours();
          return hour >= 22;
        });
      }

      // Check comment badges
      if (requirement.comments) {
        earned = user.comments.length >= requirement.comments;
      }

      // Check early completion badges
      if (requirement.earlyCompletions) {
        const earlyCompletions = user.assignedTasks.filter(
          (t) => t.completedAt && t.dueDate && new Date(t.completedAt) < new Date(t.dueDate)
        );
        earned = earlyCompletions.length >= requirement.earlyCompletions;
      }

      if (earned) {
        await this.awardBadge(userId, badge.id);
        earnedBadges.push(badge);
      }
    }

    return earnedBadges;
  }

  /**
   * Award a specific badge to a user
   */
  static async awardBadge(userId: string, badgeId: string): Promise<void> {
    // Check if already earned
    const existing = await prisma.userBadge.findUnique({
      where: {
        userId_badgeId: {
          userId,
          badgeId,
        },
      },
    });

    if (existing) return;

    // Get badge details
    const badge = await prisma.badge.findUnique({
      where: { id: badgeId },
    });

    if (!badge) return;

    // Award badge
    await prisma.userBadge.create({
      data: {
        userId,
        badgeId,
      },
    });

    // Award XP bonus
    if (badge.xpBonus > 0) {
      await XPService.awardXP(
        userId,
        badge.xpBonus,
        `Earned badge: ${badge.name}`,
        'BADGE_EARNED'
      );
    }
  }

  /**
   * Get all badges for a user
   */
  static async getUserBadges(userId: string) {
    return prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
      orderBy: { earnedAt: 'desc' },
    });
  }

  /**
   * Get all available badges with user's earned status
   */
  static async getAllBadgesWithStatus(userId: string) {
    const allBadges = await prisma.badge.findMany({
      orderBy: { category: 'asc' },
    });

    const earnedBadges = await prisma.userBadge.findMany({
      where: { userId },
      select: { badgeId: true, earnedAt: true },
    });

    const earnedMap = new Map(earnedBadges.map((ub) => [ub.badgeId, ub.earnedAt]));

    return allBadges.map((badge) => ({
      ...badge,
      earned: earnedMap.has(badge.id),
      earnedAt: earnedMap.get(badge.id) || null,
    }));
  }
}
