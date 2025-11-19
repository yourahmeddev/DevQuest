import prisma from '@/lib/prisma';
import { XP_VALUES, LEVEL_THRESHOLDS, PRIORITY_XP_MULTIPLIER } from '@/lib/constants';
import type { Priority, XPCategory } from '@prisma/client';

export class XPService {
  /**
   * Award XP to a user and handle level-up logic
   */
  static async awardXP(
    userId: string,
    amount: number,
    reason: string,
    category: XPCategory
  ): Promise<{ newXP: number; newLevel: number; leveledUp: boolean }> {
    // Create XP transaction
    await prisma.xPTransaction.create({
      data: {
        userId,
        amount,
        reason,
        category,
      },
    });

    // Get current user data
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { xp: true, level: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const newXP = user.xp + amount;
    const newLevel = this.calculateLevel(newXP);
    const leveledUp = newLevel > user.level;

    // Update user
    await prisma.user.update({
      where: { id: userId },
      data: {
        xp: newXP,
        level: newLevel,
      },
    });

    return { newXP, newLevel, leveledUp };
  }

  /**
   * Calculate level based on total XP
   */
  static calculateLevel(xp: number): number {
    for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
      if (xp >= LEVEL_THRESHOLDS[i]) {
        return i + 1;
      }
    }
    return 1;
  }

  /**
   * Get XP required for next level
   */
  static getXPForNextLevel(currentLevel: number): number {
    if (currentLevel >= LEVEL_THRESHOLDS.length) {
      return LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1] * 1.5;
    }
    return LEVEL_THRESHOLDS[currentLevel];
  }

  /**
   * Get XP progress towards next level (0-100)
   */
  static getXPProgress(xp: number, level: number): number {
    const currentLevelXP = LEVEL_THRESHOLDS[level - 1] || 0;
    const nextLevelXP = this.getXPForNextLevel(level);
    const xpInCurrentLevel = xp - currentLevelXP;
    const xpNeededForLevel = nextLevelXP - currentLevelXP;

    return Math.min(100, Math.floor((xpInCurrentLevel / xpNeededForLevel) * 100));
  }

  /**
   * Calculate XP reward for completing a task
   */
  static calculateTaskXP(
    priority: Priority,
    isEarly: boolean = false,
    isFirstOfDay: boolean = false
  ): number {
    let baseXP = XP_VALUES.TASK_COMPLETE;
    const multiplier = PRIORITY_XP_MULTIPLIER[priority];
    let totalXP = Math.floor(baseXP * multiplier);

    if (isEarly) {
      totalXP += XP_VALUES.EARLY_COMPLETION;
    }

    if (isFirstOfDay) {
      totalXP += XP_VALUES.FIRST_TASK_OF_DAY;
    }

    return totalXP;
  }

  /**
   * Update user streak and award streak bonus
   */
  static async updateStreak(userId: string): Promise<{ streak: number; bonusAwarded: boolean }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { streak: true, lastActiveAt: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const now = new Date();
    const lastActive = new Date(user.lastActiveAt);
    const daysDiff = Math.floor(
      (now.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24)
    );

    let newStreak = user.streak;
    let bonusAwarded = false;

    if (daysDiff === 1) {
      // Continuing streak
      newStreak += 1;
      bonusAwarded = true;

      await this.awardXP(
        userId,
        XP_VALUES.STREAK_BONUS,
        `${newStreak}-day streak bonus`,
        'STREAK_BONUS'
      );
    } else if (daysDiff > 1) {
      // Streak broken
      newStreak = 1;
    }
    // If daysDiff === 0, user already active today, no change

    await prisma.user.update({
      where: { id: userId },
      data: {
        streak: newStreak,
        lastActiveAt: now,
      },
    });

    return { streak: newStreak, bonusAwarded };
  }

  /**
   * Get user's XP history
   */
  static async getXPHistory(userId: string, limit: number = 20) {
    return prisma.xPTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}
