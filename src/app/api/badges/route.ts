import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { BadgeService } from '@/services/badge.service';

// GET /api/badges - Get all badges with user's earned status
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const badges = await BadgeService.getAllBadgesWithStatus(session.user.id);

    // Group badges by category
    const groupedBadges = badges.reduce((acc, badge) => {
      const category = badge.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(badge);
      return acc;
    }, {} as Record<string, typeof badges>);

    return NextResponse.json({
      success: true,
      data: {
        all: badges,
        grouped: groupedBadges,
        earned: badges.filter((b) => b.earned).length,
        total: badges.length,
      },
    });
  } catch (error) {
    console.error('Error fetching badges:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch badges' },
      { status: 500 }
    );
  }
}
