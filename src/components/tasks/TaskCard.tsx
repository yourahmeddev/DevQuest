'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MessageSquare, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getInitials, generateAvatarColor } from '@/lib/utils';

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

type TaskCardProps = {
  task: Task;
  isDragging?: boolean;
};

export function TaskCard({ task, isDragging }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return 'bg-red-500';
      case 'HIGH':
        return 'bg-orange-500';
      case 'MEDIUM':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-400';
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        'bg-background rounded-lg border p-3 cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md transition-shadow',
        (isDragging || isSortableDragging) && 'opacity-50 rotate-3 shadow-lg'
      )}
    >
      {/* Priority indicator */}
      <div className="flex items-start gap-2 mb-2">
        <div className={cn('w-2 h-2 rounded-full mt-1.5', getPriorityColor(task.priority))} />
        <h4 className="text-sm font-medium flex-1 line-clamp-2">{task.title}</h4>
      </div>

      {/* Description preview */}
      {task.description && (
        <p className="text-xs text-muted-foreground line-clamp-2 mb-3 pl-4">
          {task.description}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pl-4">
        <div className="flex items-center gap-2">
          {/* XP Reward */}
          <div className="flex items-center gap-1 text-xs text-green-600">
            <Zap className="h-3 w-3" />
            <span>{task.xpReward}</span>
          </div>

          {/* Comments */}
          {task._count.comments > 0 && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MessageSquare className="h-3 w-3" />
              <span>{task._count.comments}</span>
            </div>
          )}
        </div>

        {/* Assignee */}
        {task.assignee && (
          <Avatar className="h-6 w-6">
            <AvatarFallback className={cn('text-xs', generateAvatarColor(task.assignee.name))}>
              {getInitials(task.assignee.name)}
            </AvatarFallback>
          </Avatar>
        )}
      </div>
    </div>
  );
}
