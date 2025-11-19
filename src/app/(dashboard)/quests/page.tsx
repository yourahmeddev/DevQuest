'use client';

import { useEffect, useState } from 'react';
import { Scroll, Clock, CheckCircle2, Zap } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type Quest = {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  type: string;
  requirement: number;
  expiresAt: string;
  userProgress: {
    progress: number;
    completed: boolean;
  } | null;
};

export default function QuestsPage() {
  const [dailyQuests, setDailyQuests] = useState<Quest[]>([]);
  const [weeklyQuests, setWeeklyQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchQuests() {
      try {
        const res = await fetch('/api/quests');
        const data = await res.json();

        if (data.success) {
          setDailyQuests(data.data.daily);
          setWeeklyQuests(data.data.weekly);
        }
      } catch (error) {
        console.error('Error fetching quests:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchQuests();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();

    if (diff <= 0) return 'Expired';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h`;
    }

    return `${hours}h ${minutes}m`;
  };

  const QuestCard = ({ quest }: { quest: Quest }) => {
    const progress = quest.userProgress?.progress || 0;
    const isCompleted = quest.userProgress?.completed || false;
    const progressPercent = Math.min(100, (progress / quest.requirement) * 100);

    return (
      <Card className={cn(isCompleted && 'border-green-500 bg-green-500/5')}>
        <CardContent className="py-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              {isCompleted ? (
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              ) : (
                <Scroll className="h-5 w-5 text-muted-foreground" />
              )}
              <h3 className="font-medium">{quest.title}</h3>
            </div>
            <Badge variant={isCompleted ? 'success' : 'secondary'} className="flex items-center gap-1">
              <Zap className="h-3 w-3" />
              {quest.xpReward} XP
            </Badge>
          </div>

          <p className="text-sm text-muted-foreground mb-3">
            {quest.description}
          </p>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">
                {progress}/{quest.requirement}
              </span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>

          {!isCompleted && (
            <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>{getTimeRemaining(quest.expiresAt)} remaining</span>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Quests</h1>
        <p className="text-muted-foreground">
          Complete quests to earn bonus XP
        </p>
      </div>

      {/* Daily Quests */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          Daily Quests
        </h2>
        {dailyQuests.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No daily quests available
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dailyQuests.map((quest) => (
              <QuestCard key={quest.id} quest={quest} />
            ))}
          </div>
        )}
      </div>

      {/* Weekly Quests */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-purple-500" />
          Weekly Quests
        </h2>
        {weeklyQuests.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No weekly quests available
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {weeklyQuests.map((quest) => (
              <QuestCard key={quest.id} quest={quest} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
