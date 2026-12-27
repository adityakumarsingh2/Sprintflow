import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  X,
  Calendar,
  User,
  FolderKanban,
  Send,
  Trash2,
  Loader2,
  MessageSquare,
} from 'lucide-react';
import { toast } from 'sonner';
import { commentService } from '@/services/commentService';
import { commentSchema } from '@/lib/validators';
import { useAuth } from '@/hooks/useAuth';
import {
  formatDate,
  formatRelativeTime,
  getInitials,
  isTaskOverdue,
  PRIORITY_COLORS,
  STATUS_COLORS,
  cn,
} from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';

export function TaskDetailDrawer({ task, onClose, onStatusChange }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(commentSchema),
    defaultValues: { content: '' },
  });

  useEffect(() => {
    if (!task) return;
    setLoadingComments(true);
    commentService
      .getByTask(task._id)
      .then(setComments)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoadingComments(false));
  }, [task]);

  if (!task) return null;

  const overdue = isTaskOverdue(task);

  const handleAddComment = async ({ content }) => {
    try {
      const created = await commentService.create(task._id, content);
      setComments((prev) => [...prev, created]);
      reset();
      toast.success('Comment added');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentService.remove(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      toast.success('Comment deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/40"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-50 flex h-full w-full max-w-lg flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div className="flex items-center gap-2">
            <Badge className={cn(STATUS_COLORS[task.status])}>{task.status}</Badge>
            <Badge className={cn(PRIORITY_COLORS[task.priority])}>
              {task.priority}
            </Badge>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close task details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{task.title}</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
              {task.description || 'No description provided.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-xl border bg-slate-50/70 p-4 text-sm">
            <div className="space-y-1">
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <FolderKanban className="h-3.5 w-3.5" /> Project
              </span>
              <p className="font-medium text-slate-900">
                {task.project?.name || '—'}
              </p>
            </div>

            <div className="space-y-1">
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <User className="h-3.5 w-3.5" /> Assignee
              </span>
              <p className="font-medium text-slate-900">
                {task.assignedTo?.name || 'Unassigned'}
              </p>
            </div>

            <div className="space-y-1">
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5" /> Due Date
              </span>
              <p
                className={cn(
                  'font-medium',
                  overdue ? 'text-red-600' : 'text-slate-900'
                )}
              >
                {formatDate(task.dueDate)} {overdue && '(Overdue)'}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-500">Quick Status</span>
              <select
                value={task.status}
                onChange={(e) => onStatusChange?.(task._id, e.target.value)}
                className="block w-full rounded-md border border-input bg-white px-2.5 py-1 text-xs font-medium"
              >
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </select>
            </div>
          </div>

          {/* Comments */}
          <div className="space-y-4 border-t pt-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <MessageSquare className="h-4 w-4 text-indigo-600" />
              Comments ({comments.length})
            </h3>

            {loadingComments ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : comments.length === 0 ? (
              <p className="text-sm text-slate-500">
                No comments yet. Start the discussion below.
              </p>
            ) : (
              <div className="space-y-3">
                {comments.map((comment) => {
                  const canDelete = comment.author?._id === user?._id;
                  return (
                    <div
                      key={comment._id}
                      className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-semibold text-white">
                            {getInitials(comment.author?.name)}
                          </div>
                          <span className="text-xs font-semibold text-slate-900">
                            {comment.author?.name}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {formatRelativeTime(comment.createdAt)}
                          </span>
                        </div>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(comment._id)}
                            className="text-slate-400 hover:text-red-600"
                            aria-label="Delete comment"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-slate-700">
                        {comment.content}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <form onSubmit={handleSubmit(handleAddComment)} className="space-y-2">
              <Textarea
                rows={2}
                placeholder="Write a comment..."
                {...register('content')}
              />
              {errors.content && (
                <p className="text-xs text-red-600">{errors.content.message}</p>
              )}
              <div className="flex justify-end">
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Post Comment
                </Button>
              </div>
            </form>
          </div>
        </div>
      </aside>
    </div>
  );
}
