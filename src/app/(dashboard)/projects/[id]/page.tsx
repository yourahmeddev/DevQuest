'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Plus, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getInitials, generateAvatarColor } from '@/lib/utils';
import { KanbanColumn } from '@/components/tasks/KanbanColumn';
import { TaskCard } from '@/components/tasks/TaskCard';
import { CreateTaskModal } from '@/components/tasks/CreateTaskModal';
import { showXPGain, showBadgeUnlock, showLevelUp, showTaskComplete, showError, showSuccess } from '@/lib/gamification-toast';
import { useProjectSocket } from '@/hooks/useProjectSocket';

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  xpReward: number;
  assignee: { id: string; name: string; avatar: string | null } | null;
  _count: { comments: number };
};

type Project = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  owner: { id: string; name: string };
  members: Array<{
    user: { id: string; name: string; avatar: string | null; role: string };
    role: string;
  }>;
  tasks: Task[];
};

const COLUMNS = [
  { id: 'TODO', title: 'To Do' },
  { id: 'IN_PROGRESS', title: 'In Progress' },
  { id: 'REVIEW', title: 'Review' },
  { id: 'DONE', title: 'Done' },
];

export default function ProjectDetailPage() {
  const params = useParams();
  const { data: session } = useSession();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [showCreateTask, setShowCreateTask] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  );

  // Real-time updates via Socket.IO
  const { isConnected } = useProjectSocket({
    projectId: params.id as string,
    onTaskCreated: (task) => {
      if (project) {
        setProject({
          ...project,
          tasks: [...project.tasks, task],
        });
      }
    },
    onTaskUpdated: (task) => {
      if (project) {
        setProject({
          ...project,
          tasks: project.tasks.map((t) => (t.id === task.id ? task : t)),
        });
      }
    },
    onTaskDeleted: (taskId) => {
      if (project) {
        setProject({
          ...project,
          tasks: project.tasks.filter((t) => t.id !== taskId),
        });
      }
    },
    onTaskStatusChanged: (taskId, newStatus, userId) => {
      if (project && userId !== session?.user?.id) {
        // Only update if it's from another user (we already updated optimistically)
        setProject({
          ...project,
          tasks: project.tasks.map((t) =>
            t.id === taskId ? { ...t, status: newStatus } : t
          ),
        });
      }
    },
  });

  useEffect(() => {
    async function fetchProject() {
      try {
        const res = await fetch(`/api/projects/${params.id}`);
        const data = await res.json();

        if (data.success) {
          setProject(data.data);
        }
      } catch (error) {
        console.error('Error fetching project:', error);
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      fetchProject();
    }
  }, [params.id]);

  const handleDragStart = (event: DragStartEvent) => {
    const task = project?.tasks.find((t) => t.id === event.active.id);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over || !project) return;

    const taskId = active.id as string;
    const newStatus = over.id as string;

    // Find the task
    const task = project.tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;

    // Optimistically update UI
    setProject({
      ...project,
      tasks: project.tasks.map((t) =>
        t.id === taskId ? { ...t, status: newStatus } : t
      ),
    });

    // Update on server
    try {
      const res = await fetch(`/api/tasks/${taskId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Revert on error
        setProject({
          ...project,
          tasks: project.tasks.map((t) =>
            t.id === taskId ? { ...t, status: task.status } : t
          ),
        });
        showError(data.error || 'Failed to update task');
      } else {
        // Show task completion toast for DONE status
        if (newStatus === 'DONE') {
          showTaskComplete(task.title);
        }

        // Show gamification notifications
        if (data.gamification) {
          // Show XP notification if earned
          if (data.gamification.xpAwarded > 0) {
            showXPGain(data.gamification.xpAwarded, 'Task completed!');
          }

          // Show badge unlock notifications
          if (data.gamification.badgesUnlocked && data.gamification.badgesUnlocked.length > 0) {
            data.gamification.badgesUnlocked.forEach((badge: any) => {
              showBadgeUnlock(badge.name, badge.xpBonus);
            });
          }

          // Show level up notification
          if (data.gamification.levelUp) {
            showLevelUp(data.gamification.newLevel);
          }
        }
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    );
  }

  const getTasksByStatus = (status: string) =>
    project.tasks.filter((t) => t.status === status);

  const canManage =
    session?.user?.id === project.owner.id ||
    session?.user?.role === 'PROJECT_MANAGER' ||
    session?.user?.role === 'CLIENT';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">{project.name}</h1>
          <p className="text-muted-foreground">
            {project.description || 'No description'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canManage && (
            <>
              <Button variant="outline" size="sm" onClick={() => setShowCreateTask(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Task
              </Button>
              <Button variant="ghost" size="icon">
                <Settings className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Team members */}
      <div className="flex items-center gap-2">
        {isConnected && (
          <span className="flex items-center gap-1 text-xs text-green-600">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Live
          </span>
        )}
        <span className="text-sm text-muted-foreground">Team:</span>
        <div className="flex -space-x-2">
          {project.members.slice(0, 5).map((member) => (
            <Avatar key={member.user.id} className="h-8 w-8 border-2 border-background">
              <AvatarFallback className={generateAvatarColor(member.user.name)}>
                {getInitials(member.user.name)}
              </AvatarFallback>
            </Avatar>
          ))}
          {project.members.length > 5 && (
            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs border-2 border-background">
              +{project.members.length - 5}
            </div>
          )}
        </div>
      </div>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {COLUMNS.map((column) => (
            <KanbanColumn
              key={column.id}
              id={column.id}
              title={column.title}
              tasks={getTasksByStatus(column.id)}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? <TaskCard task={activeTask} isDragging /> : null}
        </DragOverlay>
      </DndContext>

      {/* Create Task Modal */}
      <CreateTaskModal
        open={showCreateTask}
        onOpenChange={setShowCreateTask}
        projectId={project.id}
        members={project.members}
        onTaskCreated={(newTask) => {
          setProject({
            ...project,
            tasks: [...project.tasks, newTask],
          });
        }}
      />
    </div>
  );
}
