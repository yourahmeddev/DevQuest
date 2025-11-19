'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Trophy, Medal, Flame, Target } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { getInitials, generateAvatarColor } from '@/lib/utils';

type LeaderboardEntry = {
  rank: number;
  userId: string;
  name: string;
  avatar: string | null;
  xp: number;
  level: number;
  tasksCompleted: number;
  streak: number;
};

export default function LeaderboardPage() {
  const { data: session } = useSession();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [currentUser, setCurrentUser] = useState<LeaderboardEntry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const res = await fetch('/api/leaderboard?limit=20');
        const data = await res.json();

        if (data.success) {
          setLeaderboard(data.data.leaderboard);
          setCurrentUser(data.data.currentUser);
        }
      } catch (error) {
        console.error('Error fetching leaderboard:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchLeaderboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Medal className="h-5 w-5 text-amber-600" />;
      default:
        return <span className="text-sm font-medium text-muted-foreground">#{rank}</span>;
    }
  };

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-yellow-500/10 border-yellow-500/50';
      case 2:
        return 'bg-gray-500/10 border-gray-500/50';
      case 3:
        return 'bg-amber-600/10 border-amber-600/50';
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Leaderboard</h1>
        <p className="text-muted-foreground">
          See how you rank against other developers
        </p>
      </div>

      {/* Current User Rank (if not in top) */}
      {currentUser && !leaderboard.some((e) => e.userId === currentUser.userId) && (
        <Card className="border-primary">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Your Ranking</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-10">
                <span className="text-lg font-bold">#{currentUser.rank}</span>
              </div>
              <Avatar>
                <AvatarFallback className={generateAvatarColor(currentUser.name)}>
                  {getInitials(currentUser.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-medium">{currentUser.name}</p>
                <p className="text-sm text-muted-foreground">
                  Level {currentUser.level}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-primary">{currentUser.xp} XP</p>
                <p className="text-xs text-muted-foreground">
                  {currentUser.tasksCompleted} tasks
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle>Top Developers</CardTitle>
          <CardDescription>
            Ranked by total XP earned
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {leaderboard.map((entry) => {
              const isCurrentUser = entry.userId === session?.user?.id;

              return (
                <div
                  key={entry.userId}
                  className={cn(
                    'flex items-center gap-4 p-3 rounded-lg border transition-colors',
                    getRankStyle(entry.rank),
                    isCurrentUser && 'ring-2 ring-primary'
                  )}
                >
                  {/* Rank */}
                  <div className="flex items-center justify-center w-10">
                    {getRankIcon(entry.rank)}
                  </div>

                  {/* Avatar */}
                  <Avatar>
                    <AvatarFallback className={generateAvatarColor(entry.name)}>
                      {getInitials(entry.name)}
                    </AvatarFallback>
                  </Avatar>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">
                        {entry.name}
                        {isCurrentUser && (
                          <span className="text-xs text-muted-foreground ml-2">(You)</span>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span>Level {entry.level}</span>
                      <span className="flex items-center gap-1">
                        <Target className="h-3 w-3" />
                        {entry.tasksCompleted} tasks
                      </span>
                      {entry.streak > 0 && (
                        <span className="flex items-center gap-1 text-orange-500">
                          <Flame className="h-3 w-3" />
                          {entry.streak}d
                        </span>
                      )}
                    </div>
                  </div>

                  {/* XP */}
                  <div className="text-right">
                    <p className="font-bold text-lg">{entry.xp}</p>
                    <p className="text-xs text-muted-foreground">XP</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
