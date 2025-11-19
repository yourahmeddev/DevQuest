import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { createTaskSchema } from '@/lib/validations/task';
import { ROLE_PERMISSIONS } from '@/lib/constants';

// GET /api/tasks - List user's assigned tasks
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
    const status = searchParams.get('status');
    const projectId = searchParams.get('projectId');
    const assignedToMe = searchParams.get('assignedToMe') === 'true';

    const tasks = await prisma.task.findMany({
      where: {
        AND: [
          // Filter by project if specified
          projectId ? { projectId } : {},
          // Filter by status if specified
          status ? { status: status as any } : {},
          // Filter by assignment
          assignedToMe
            ? { assigneeId: session.user.id }
            : {
                // Otherwise show tasks from projects user is member of
                project: {
                  OR: [
                    { ownerId: session.user.id },
                    { members: { some: { userId: session.user.id } } },
                  ],
                },
              },
        ],
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        _count: {
          select: { comments: true },
        },
      },
      orderBy: [{ dueDate: 'asc' }, { priority: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ success: true, data: tasks });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

// POST /api/tasks - Create a new task
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = createTaskSchema.parse(body);

    // Check if user has permission to create tasks
    const permissions = ROLE_PERMISSIONS[session.user.role];

    // Check project access
    const project = await prisma.project.findUnique({
      where: { id: validatedData.projectId },
      include: {
        members: true,
      },
    });

    if (!project) {
      return NextResponse.json(
        { success: false, error: 'Project not found' },
        { status: 404 }
      );
    }

    const userMembership = project.members.find((m) => m.userId === session.user.id);
    const isMember = !!userMembership || project.ownerId === session.user.id;

    if (!isMember) {
      return NextResponse.json(
        { success: false, error: 'Access denied' },
        { status: 403 }
      );
    }

    // Check if can create tasks (PMs and Clients can, Developers cannot by default)
    const canCreate =
      permissions.canCreateTasks ||
      userMembership?.role === 'OWNER' ||
      userMembership?.role === 'MANAGER';

    if (!canCreate) {
      return NextResponse.json(
        { success: false, error: 'You do not have permission to create tasks' },
        { status: 403 }
      );
    }

    // Get the max order for this project
    const maxOrder = await prisma.task.aggregate({
      where: { projectId: validatedData.projectId, status: 'TODO' },
      _max: { order: true },
    });

    // Calculate XP reward based on priority
    const xpReward =
      validatedData.priority === 'URGENT'
        ? 25
        : validatedData.priority === 'HIGH'
        ? 15
        : validatedData.priority === 'MEDIUM'
        ? 10
        : 8;

    const task = await prisma.task.create({
      data: {
        title: validatedData.title,
        description: validatedData.description,
        priority: validatedData.priority,
        dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : null,
        assigneeId: validatedData.assigneeId,
        projectId: validatedData.projectId,
        creatorId: session.user.id,
        xpReward,
        order: (maxOrder._max.order || 0) + 1,
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    return NextResponse.json(
      { success: true, data: task, message: 'Task created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating task:', error);

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { success: false, error: 'Invalid input data' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to create task' },
      { status: 500 }
    );
  }
}
