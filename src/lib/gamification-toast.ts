import { toast } from '@/components/ui/use-toast';

export function showXPGain(amount: number, reason?: string) {
  toast({
    variant: 'xp',
    title: `+${amount} XP`,
    description: reason || 'Keep up the great work!',
  });
}

export function showLevelUp(newLevel: number) {
  toast({
    variant: 'levelUp',
    title: `Level Up!`,
    description: `You've reached Level ${newLevel}!`,
  });
}

export function showBadgeUnlock(badgeName: string, xpBonus: number) {
  toast({
    variant: 'badge',
    title: `Badge Unlocked!`,
    description: `${badgeName} (+${xpBonus} XP)`,
  });
}

export function showQuestComplete(questTitle: string, xpReward: number) {
  toast({
    variant: 'success',
    title: `Quest Complete!`,
    description: `${questTitle} (+${xpReward} XP)`,
  });
}

export function showStreakMilestone(days: number) {
  toast({
    variant: 'xp',
    title: `${days} Day Streak!`,
    description: 'Your dedication is paying off!',
  });
}

export function showTaskComplete(taskTitle: string) {
  toast({
    variant: 'success',
    title: 'Task Completed',
    description: taskTitle,
  });
}

export function showError(message: string) {
  toast({
    variant: 'destructive',
    title: 'Error',
    description: message,
  });
}

export function showSuccess(title: string, description?: string) {
  toast({
    variant: 'success',
    title,
    description,
  });
}
