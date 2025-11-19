import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AIGeneratorService } from '@/services/ai-generator.service';
import { ROLE_PERMISSIONS } from '@/lib/constants';

// POST /api/ai/generate-tasks - Generate task suggestions
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user can create tasks
    const permissions = ROLE_PERMISSIONS[session.user.role];
    if (!permissions.canCreateTasks) {
      return NextResponse.json(
        { success: false, error: 'You do not have permission to generate tasks' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { projectId, count = 5 } = body;

    if (!projectId) {
      return NextResponse.json(
        { success: false, error: 'Project ID is required' },
        { status: 400 }
      );
    }

    // Get project details
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        members: true,
        tasks: {
          select: { title: true },
        },
      },
    });

    if (!project) {
      return NextResponse.json(
        { success: false, error: 'Project not found' },
        { status: 404 }
      );
    }

    // Check access
    const isMember = project.members.some((m) => m.userId === session.user.id);
    if (!isMember && project.ownerId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: 'Access denied' },
        { status: 403 }
      );
    }

    // Generate task suggestions
    const suggestions = await AIGeneratorService.generateTasks(
      {
        projectName: project.name,
        projectDescription: project.description || undefined,
        existingTasks: project.tasks.map((t) => t.title),
        teamSize: project.members.length,
      },
      count
    );

    return NextResponse.json({
      success: true,
      data: suggestions,
      message: `Generated ${suggestions.length} task suggestions`,
    });
  } catch (error) {
    console.error('Error generating tasks:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate task suggestions' },
      { status: 500 }
    );
  }
}
