import { NextRequest, NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import prisma from '@/lib/prisma';
import { registerSchema } from '@/lib/validations/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validatedData = registerSchema.parse(body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'Email already registered' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await hash(validatedData.password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: validatedData.email,
        password: hashedPassword,
        name: validatedData.name,
        role: validatedData.role,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        xp: true,
        level: true,
        createdAt: true,
      },
    });

    // Check if user is among first 100 for Pioneer badge
    const userCount = await prisma.user.count();
    if (userCount <= 100) {
      const pioneerBadge = await prisma.badge.findUnique({
        where: { name: 'Pioneer' },
      });

      if (pioneerBadge) {
        await prisma.userBadge.create({
          data: {
            userId: user.id,
            badgeId: pioneerBadge.id,
          },
        });

        // Award XP for badge
        await prisma.xPTransaction.create({
          data: {
            userId: user.id,
            amount: pioneerBadge.xpBonus,
            reason: 'Earned Pioneer badge',
            category: 'BADGE_EARNED',
          },
        });

        await prisma.user.update({
          where: { id: user.id },
          data: { xp: { increment: pioneerBadge.xpBonus } },
        });
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: user,
        message: 'Registration successful'
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { success: false, error: 'Invalid input data' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to register user' },
      { status: 500 }
    );
  }
}
