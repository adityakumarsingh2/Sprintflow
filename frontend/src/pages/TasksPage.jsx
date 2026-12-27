import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, CheckSquare, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { taskService } from '@/services/taskService';
import { projectService } from '@/services/projectService';
import { useDebounce } from '@/hooks/useDebounce';
import {
  formatDate,
  isTaskOverdue,
  PRIORITY_COLORS,
  STATUS_COLORS,
  cn,
} from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { TaskFormModal } from '@/components/tasks/TaskFormModal';
import { TaskDetailDrawer } from '@/components/tasks/TaskDetailDrawer';

export function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [projectId, setProjectId] = useState('all');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    projectService.getAll().then(setProjects).catch(() => {});
  }, []);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await taskService.getAll({
        projectId,
        status,
        priority,
        search: debouncedSearch,
        sortBy,
        order,
      });
      setTasks(data);
    } catch (err) {
      toast.error(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [projectId, status, priority, debouncedSearch, sortBy, order]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleSaveTask = async (values) => {
    if (editingTask) {
      await taskService.update(editingTask._id, values);
      toast.success('Task updated');
    } else {
      await taskService.create(values);
      toast.success('Task created');
    }
    setEditingTask(null);
    await loadTasks();
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const updated = await taskService.updateStatus(taskId, newStatus);
      setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
      if (selectedTask?._id === taskId) setSelectedTask(updated);
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await taskService.remove(taskId);
      toast.success('Task deleted');
      if (selectedTask?._id === taskId) setSelectedTask(null);
      await loadTasks();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search tasks..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="h-9 rounded-md border border-input bg-white px-3 text-sm"
            aria-label="Filter by project"
          >
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-9 rounded-md border border-input bg-white px-3 text-sm"
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="h-9 rounded-md border border-input bg-white px-3 text-sm"
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={`${sortBy}:${order}`}
            onChange={(e) => {
              const [s, o] = e.target.value.split(':');
              setSortBy(s);
              setOrder(o);
            }}
            className="h-9 rounded-md border border-input bg-white px-3 text-sm"
            aria-label="Sort tasks"
          >
            <option value="createdAt:desc">Newest First</option>
            <option value="dueDate:asc">Due Date (Earliest)</option>
            <option value="priority:desc">Priority (High → Low)</option>
          </select>
        </div>

        <Button
          onClick={() => {
            setEditingTask(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          New Task
        </Button>
      </div>

      {/* Task List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No matching tasks"
          description="Try adjusting your filters or create a new task."
          actionLabel="Create Task"
          onAction={() => {
            setEditingTask(null);
            setFormOpen(true);
          }}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Task</th>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Assignee</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tasks.map((task) => {
                  const overdue = isTaskOverdue(task);
                  return (
                    <tr key={task._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setSelectedTask(task)}
                          className="font-medium text-slate-900 hover:text-indigo-600 text-left"
                        >
                          {task.title}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {task.project?.name || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={cn(PRIORITY_COLORS[task.priority])}>
                          {task.priority}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={task.status}
                          onChange={(e) =>
                            handleStatusChange(task._id, e.target.value)
                          }
                          aria-label={`Status for ${task.title}`}
                          className={cn(
                            'rounded-full border px-2.5 py-0.5 text-xs font-medium',
                            STATUS_COLORS[task.status]
                          )}
                        >
                          <option value="Todo">Todo</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Done">Done</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {task.assignedTo?.name || 'Unassigned'}
                      </td>
                      <td
                        className={cn(
                          'px-4 py-3 text-xs',
                          overdue
                            ? 'font-semibold text-red-600'
                            : 'text-slate-600'
                        )}
                      >
                        {formatDate(task.dueDate)}
                        {overdue && ' (Overdue)'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-500 hover:text-indigo-600"
                            onClick={() => {
                              setEditingTask(task);
                              setFormOpen(true);
                            }}
                            aria-label={`Edit ${task.title}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-500 hover:text-red-600"
                            onClick={() => handleDeleteTask(task._id)}
                            aria-label={`Delete ${task.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <TaskFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        task={editingTask}
        projects={projects}
        onSubmit={handleSaveTask}
      />

      <TaskDetailDrawer
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
