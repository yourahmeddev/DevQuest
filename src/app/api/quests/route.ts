import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { QuestService } from '@/services/quest.service';

// GET /api/quests - Get active quests for user
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const quests = await QuestService.getActiveQuests(session.user.id);

    // Separate daily and weekly quests
    const dailyQuests = quests.filter((q) => q.type === 'DAILY');
    const weeklyQuests = quests.filter((q) => q.type === 'WEEKLY');

    return NextResponse.json({
      success: true,
      data: {
        daily: dailyQuests,
        weekly: weeklyQuests,
        all: quests,
      },
    });
  } catch (error) {
    console.error('Error fetching quests:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch quests' },
      { status: 500 }
    );
  }
}

// POST /api/quests - Generate new quests (admin/cron)
export async function POST(request: NextRequest) {
  try {
    // This would typically be called by a cron job
    // For now, we allow any authenticated user to trigger it for testing

    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { type = 'daily' } = body;

    if (type === 'daily') {
      await QuestService.generateDailyQuests();
    } else if (type === 'weekly') {
      await QuestService.generateWeeklyQuests();
    }

    // Clean up expired quests
    await QuestService.cleanupExpiredQuests();

    return NextResponse.json({
      success: true,
      message: `${type} quests generated successfully`,
    });
  } catch (error) {
    console.error('Error generating quests:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate quests' },
      { status: 500 }
    );
  }
}
