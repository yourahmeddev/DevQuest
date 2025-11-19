import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET /api/leaderboard - Get leaderboard
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const period = searchParams.get('period') || 'all'; // all, weekly, monthly

    let dateFilter = {};
    if (period === 'weekly') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      dateFilter = { createdAt: { gte: weekAgo } };
    } else if (period === 'monthly') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      dateFilter = { createdAt: { gte: monthAgo } };
    }

    // Get top users by XP
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        avatar: true,
        xp: true,
        level: true,
        streak: true,
        _count: {
          select: {
            assignedTasks: {
              where: {
                status: 'DONE',
                ...dateFilter,
              },
            },
          },
        },
      },
      orderBy: { xp: 'desc' },
      take: limit,
    });

    // Format as leaderboard entries
    const leaderboard = users.map((user, index) => ({
      rank: index + 1,
      userId: user.id,
      name: user.name,
      avatar: user.avatar,
      xp: user.xp,
      level: user.level,
      tasksCompleted: user._count.assignedTasks,
      streak: user.streak,
    }));

    // Find current user's rank if not in top
    let currentUserRank = leaderboard.find((u) => u.userId === session.user.id);

    if (!currentUserRank) {
      const userRankCount = await prisma.user.count({
        where: { xp: { gt: session.user.xp } },
      });

      const currentUser = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          id: true,
          name: true,
          avatar: true,
          xp: true,
          level: true,
          streak: true,
          _count: {
            select: {
              assignedTasks: {
                where: {
                  status: 'DONE',
                  ...dateFilter,
                },
              },
            },
          },
        },
      });

      if (currentUser) {
        currentUserRank = {
          rank: userRankCount + 1,
          userId: currentUser.id,
          name: currentUser.name,
          avatar: currentUser.avatar,
          xp: currentUser.xp,
          level: currentUser.level,
          tasksCompleted: currentUser._count.assignedTasks,
          streak: currentUser.streak,
        };
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        leaderboard,
        currentUser: currentUserRank,
      },
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch leaderboard' },
      { status: 500 }
    );
  }
}
