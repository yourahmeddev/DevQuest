'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { cn } from '@/lib/utils';
import { TaskCard } from './TaskCard';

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

type KanbanColumnProps = {
  id: string;
  title: string;
  tasks: Task[];
};

export function KanbanColumn({ id, title, tasks }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  const getColumnColor = () => {
    switch (id) {
      case 'TODO':
        return 'border-t-gray-400';
      case 'IN_PROGRESS':
        return 'border-t-blue-500';
      case 'REVIEW':
        return 'border-t-yellow-500';
      case 'DONE':
        return 'border-t-green-500';
      default:
        return 'border-t-gray-400';
    }
  };

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex flex-col bg-muted/50 rounded-lg border-t-4 min-h-[500px]',
        getColumnColor(),
        isOver && 'ring-2 ring-primary ring-offset-2'
      )}
    >
      {/* Column Header */}
      <div className="p-3 border-b">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">{title}</h3>
          <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded-full">
            {tasks.length}
          </span>
        </div>
      </div>

      {/* Tasks */}
      <div className="flex-1 p-2 space-y-2 overflow-y-auto">
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="flex items-center justify-center h-20 text-sm text-muted-foreground">
            No tasks
          </div>
        )}
      </div>
    </div>
  );
}
