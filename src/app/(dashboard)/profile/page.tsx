'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import {
  User,
  Mail,
  Shield,
  Calendar,
  Trophy,
  Target,
  Flame,
  Award,
  Zap,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { getInitials, generateAvatarColor, formatDate } from '@/lib/utils';

type UserProfile = {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  role: string;
  xp: number;
  level: number;
  streak: number;
  createdAt: string;
  tasksCompleted: number;
  badgesEarned: number;
  projectsCount: number;
  xpToNextLevel: number;
  xpProgress: number;
  rank: number;
};

type XPTransaction = {
  id: string;
  amount: number;
  reason: string;
  category: string;
  createdAt: string;
};

export default function ProfilePage() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [xpHistory, setXpHistory] = useState<XPTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      if (!session?.user?.id) return;

      try {
        const res = await fetch(`/api/users/${session.user.id}`);
        const data = await res.json();

        if (data.success) {
          setProfile(data.data);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, [session]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Profile not found</p>
      </div>
    );
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'CLIENT':
        return <Badge variant="default">Client</Badge>;
      case 'PROJECT_MANAGER':
        return <Badge variant="secondary">Project Manager</Badge>;
      default:
        return <Badge variant="outline">Developer</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Profile</h1>
        <p className="text-muted-foreground">
          Your account information and stats
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Card */}
        <Card className="md:col-span-1">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <Avatar className="h-24 w-24 mb-4">
                <AvatarFallback className={`text-2xl ${generateAvatarColor(profile.name)}`}>
                  {getInitials(profile.name)}
                </AvatarFallback>
              </Avatar>

              <h2 className="text-xl font-bold">{profile.name}</h2>
              <p className="text-muted-foreground mb-2">{profile.email}</p>
              {getRoleBadge(profile.role)}

              <div className="w-full mt-6 space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Joined {formatDate(profile.createdAt)}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Trophy className="h-4 w-4 text-yellow-500" />
                  <span>Rank #{profile.rank}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="md:col-span-2 space-y-6">
          {/* Level Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-green-500" />
                Level {profile.level}
              </CardTitle>
              <CardDescription>
                {profile.xp} XP total
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Progress value={profile.xpProgress} className="h-3" />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{profile.xpProgress}% to Level {profile.level + 1}</span>
                  <span>{profile.xpToNextLevel} XP needed</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6 text-center">
                <Zap className="h-8 w-8 mx-auto mb-2 text-green-500" />
                <p className="text-2xl font-bold">{profile.xp}</p>
                <p className="text-sm text-muted-foreground">Total XP</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 text-center">
                <Target className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                <p className="text-2xl font-bold">{profile.tasksCompleted}</p>
                <p className="text-sm text-muted-foreground">Tasks Done</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 text-center">
                <Flame className="h-8 w-8 mx-auto mb-2 text-orange-500" />
                <p className="text-2xl font-bold">{profile.streak}</p>
                <p className="text-sm text-muted-foreground">Day Streak</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 text-center">
                <Award className="h-8 w-8 mx-auto mb-2 text-purple-500" />
                <p className="text-2xl font-bold">{profile.badgesEarned}</p>
                <p className="text-sm text-muted-foreground">Badges</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
