import prisma from '@/lib/prisma';
import { QUEST_TEMPLATES } from '@/lib/constants';
import { XPService } from './xp.service';

export class QuestService {
  /**
   * Generate daily quests for all users
   */
  static async generateDailyQuests(): Promise<void> {
    const now = new Date();
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    // Get random daily quests
    const dailyTemplates = QUEST_TEMPLATES.DAILY;
    const selectedQuests = this.getRandomItems(dailyTemplates, 3);

    for (const template of selectedQuests) {
      await prisma.quest.create({
        data: {
          title: template.title,
          description: template.description,
          xpReward: template.xpReward,
          type: 'DAILY',
          requirement: template.requirement,
          expiresAt: endOfDay,
        },
      });
    }
  }

  /**
   * Generate weekly quests
   */
  static async generateWeeklyQuests(): Promise<void> {
    const now = new Date();
    const endOfWeek = new Date(now);
    endOfWeek.setDate(endOfWeek.getDate() + (7 - endOfWeek.getDay()));
    endOfWeek.setHours(23, 59, 59, 999);

    const weeklyTemplates = QUEST_TEMPLATES.WEEKLY;
    const selectedQuests = this.getRandomItems(weeklyTemplates, 2);

    for (const template of selectedQuests) {
      await prisma.quest.create({
        data: {
          title: template.title,
          description: template.description,
          xpReward: template.xpReward,
          type: 'WEEKLY',
          requirement: template.requirement,
          expiresAt: endOfWeek,
        },
      });
    }
  }

  /**
   * Get active quests for a user
   */
  static async getActiveQuests(userId: string) {
    const now = new Date();

    const quests = await prisma.quest.findMany({
      where: {
        expiresAt: { gt: now },
      },
      include: {
        progress: {
          where: { userId },
        },
      },
      orderBy: { expiresAt: 'asc' },
    });

    return quests.map((quest) => ({
      ...quest,
      userProgress: quest.progress[0] || null,
    }));
  }

  /**
   * Update quest progress for a user
   */
  static async updateQuestProgress(
    userId: string,
    questType: 'task_complete' | 'comment' | 'review'
  ): Promise<void> {
    const now = new Date();

    // Get active quests
    const quests = await prisma.quest.findMany({
      where: {
        expiresAt: { gt: now },
      },
    });

    for (const quest of quests) {
      // Check if this quest type matches the action
      const isRelevant = this.isQuestRelevantToAction(quest.title, questType);
      if (!isRelevant) continue;

      // Get or create progress
      let progress = await prisma.questProgress.findUnique({
        where: {
          questId_userId: {
            questId: quest.id,
            userId,
          },
        },
      });

      if (!progress) {
        progress = await prisma.questProgress.create({
          data: {
            questId: quest.id,
            userId,
            progress: 0,
          },
        });
      }

      if (progress.completed) continue;

      // Update progress
      const newProgress = progress.progress + 1;
      const completed = newProgress >= quest.requirement;

      await prisma.questProgress.update({
        where: { id: progress.id },
        data: {
          progress: newProgress,
          completed,
          completedAt: completed ? new Date() : null,
        },
      });

      // Award XP if completed
      if (completed) {
        await XPService.awardXP(
          userId,
          quest.xpReward,
          `Completed quest: ${quest.title}`,
          'QUEST_COMPLETE'
        );
      }
    }
  }

  /**
   * Check if a quest is relevant to an action
   */
  private static isQuestRelevantToAction(
    questTitle: string,
    action: 'task_complete' | 'comment' | 'review'
  ): boolean {
    const title = questTitle.toLowerCase();

    switch (action) {
      case 'task_complete':
        return title.includes('task') || title.includes('complete');
      case 'comment':
        return title.includes('comment') || title.includes('communicator');
      case 'review':
        return title.includes('review');
      default:
        return false;
    }
  }

  /**
   * Get random items from array
   */
  private static getRandomItems<T>(array: readonly T[], count: number): T[] {
    const shuffled = [...array].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  /**
   * Clean up expired quests
   */
  static async cleanupExpiredQuests(): Promise<void> {
    const now = new Date();

    await prisma.quest.deleteMany({
      where: {
        expiresAt: { lt: now },
      },
    });
  }
}
