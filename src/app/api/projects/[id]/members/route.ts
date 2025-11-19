import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { addMemberSchema } from '@/lib/validations/project';

// POST /api/projects/[id]/members - Add member to project
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user can manage members
    const project = await prisma.project.findUnique({
      where: { id: params.id },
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
    const canManage =
      project.ownerId === session.user.id ||
      userMembership?.role === 'OWNER' ||
      userMembership?.role === 'MANAGER';

    if (!canManage) {
      return NextResponse.json(
        { success: false, error: 'You do not have permission to add members' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = addMemberSchema.parse(body);

    // Check if user exists
    const userToAdd = await prisma.user.findUnique({
      where: { id: validatedData.userId },
    });

    if (!userToAdd) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if already a member
    const existingMember = project.members.find(
      (m) => m.userId === validatedData.userId
    );

    if (existingMember) {
      return NextResponse.json(
        { success: false, error: 'User is already a member of this project' },
        { status: 400 }
      );
    }

    // Add member
    const member = await prisma.projectMember.create({
      data: {
        projectId: params.id,
        userId: validatedData.userId,
        role: validatedData.role,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            role: true,
          },
        },
      },
    });

    return NextResponse.json(
      { success: true, data: member, message: 'Member added successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error adding member:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add member' },
      { status: 500 }
    );
  }
}

// DELETE /api/projects/[id]/members?userId=xxx - Remove member from project
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const userIdToRemove = searchParams.get('userId');

    if (!userIdToRemove) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Check permissions
    const project = await prisma.project.findUnique({
      where: { id: params.id },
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

    // Cannot remove the owner
    if (userIdToRemove === project.ownerId) {
      return NextResponse.json(
        { success: false, error: 'Cannot remove the project owner' },
        { status: 400 }
      );
    }

    const userMembership = project.members.find((m) => m.userId === session.user.id);
    const canManage =
      project.ownerId === session.user.id ||
      userMembership?.role === 'OWNER' ||
      userMembership?.role === 'MANAGER';

    // Users can remove themselves
    const isSelf = userIdToRemove === session.user.id;

    if (!canManage && !isSelf) {
      return NextResponse.json(
        { success: false, error: 'You do not have permission to remove members' },
        { status: 403 }
      );
    }

    // Remove member
    await prisma.projectMember.deleteMany({
      where: {
        projectId: params.id,
        userId: userIdToRemove,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Member removed successfully',
    });
  } catch (error) {
    console.error('Error removing member:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to remove member' },
      { status: 500 }
    );
  }
}
