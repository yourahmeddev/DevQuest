'use client';

import { useEffect, useState } from 'react';
import {
  Sword,
  Target,
  Trophy,
  Shield,
  Flame,
  Zap,
  Crown,
  Rocket,
  Sunrise,
  Moon,
  Users,
  BookOpen,
  CheckCircle,
  Award,
  Star,
  Scroll,
  Lock,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type BadgeData = {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  xpBonus: number;
  earned: boolean;
  earnedAt: string | null;
};

const iconMap: Record<string, any> = {
  sword: Sword,
  target: Target,
  trophy: Trophy,
  shield: Shield,
  flame: Flame,
  zap: Zap,
  crown: Crown,
  rocket: Rocket,
  sunrise: Sunrise,
  moon: Moon,
  users: Users,
  'book-open': BookOpen,
  'check-circle': CheckCircle,
  award: Award,
  star: Star,
  scroll: Scroll,
};

const categoryColors: Record<string, string> = {
  TASKS: 'bg-blue-500',
  STREAKS: 'bg-orange-500',
  COLLABORATION: 'bg-purple-500',
  SPEED: 'bg-green-500',
  QUALITY: 'bg-cyan-500',
  SPECIAL: 'bg-yellow-500',
};

export default function BadgesPage() {
  const [badges, setBadges] = useState<BadgeData[]>([]);
  const [grouped, setGrouped] = useState<Record<string, BadgeData[]>>({});
  const [stats, setStats] = useState({ earned: 0, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBadges() {
      try {
        const res = await fetch('/api/badges');
        const data = await res.json();

        if (data.success) {
          setBadges(data.data.all);
          setGrouped(data.data.grouped);
          setStats({
            earned: data.data.earned,
            total: data.data.total,
          });
        }
      } catch (error) {
        console.error('Error fetching badges:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchBadges();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const categories = [
    { id: 'TASKS', name: 'Tasks', description: 'Complete tasks to earn these' },
    { id: 'STREAKS', name: 'Streaks', description: 'Maintain daily streaks' },
    { id: 'SPEED', name: 'Speed', description: 'Complete tasks quickly' },
    { id: 'COLLABORATION', name: 'Collaboration', description: 'Work with your team' },
    { id: 'QUALITY', name: 'Quality', description: 'Deliver excellent work' },
    { id: 'SPECIAL', name: 'Special', description: 'Unique achievements' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Badges</h1>
        <p className="text-muted-foreground">
          Collect badges by completing achievements
        </p>
      </div>

      {/* Stats */}
      <Card>
        <CardContent className="py-6">
          <div className="flex items-center justify-center gap-8">
            <div className="text-center">
              <p className="text-4xl font-bold text-primary">{stats.earned}</p>
              <p className="text-sm text-muted-foreground">Earned</p>
            </div>
            <div className="h-12 w-px bg-border" />
            <div className="text-center">
              <p className="text-4xl font-bold">{stats.total}</p>
              <p className="text-sm text-muted-foreground">Total</p>
            </div>
            <div className="h-12 w-px bg-border" />
            <div className="text-center">
              <p className="text-4xl font-bold text-muted-foreground">
                {Math.round((stats.earned / stats.total) * 100)}%
              </p>
              <p className="text-sm text-muted-foreground">Complete</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Badge Categories */}
      {categories.map((category) => {
        const categoryBadges = grouped[category.id] || [];
        if (categoryBadges.length === 0) return null;

        return (
          <Card key={category.id}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className={cn('w-3 h-3 rounded-full', categoryColors[category.id])} />
                <CardTitle>{category.name}</CardTitle>
              </div>
              <CardDescription>{category.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {categoryBadges.map((badge) => {
                  const Icon = iconMap[badge.icon] || Award;

                  return (
                    <div
                      key={badge.id}
                      className={cn(
                        'relative flex flex-col items-center p-4 rounded-lg border text-center transition-all',
                        badge.earned
                          ? 'bg-card hover:shadow-md'
                          : 'bg-muted/50 opacity-60'
                      )}
                    >
                      {/* Icon */}
                      <div
                        className={cn(
                          'w-12 h-12 rounded-full flex items-center justify-center mb-3',
                          badge.earned
                            ? categoryColors[category.id]
                            : 'bg-muted'
                        )}
                      >
                        {badge.earned ? (
                          <Icon className="h-6 w-6 text-white" />
                        ) : (
                          <Lock className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>

                      {/* Name */}
                      <h4 className="font-medium text-sm mb-1">{badge.name}</h4>

                      {/* Description */}
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {badge.description}
                      </p>

                      {/* XP Bonus */}
                      <Badge variant="secondary" className="mt-2 text-xs">
                        +{badge.xpBonus} XP
                      </Badge>

                      {/* Earned indicator */}
                      {badge.earned && (
                        <div className="absolute top-2 right-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
