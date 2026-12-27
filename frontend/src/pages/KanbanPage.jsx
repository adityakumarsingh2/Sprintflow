import { useEffect, useState, useCallback } from 'react';
import { Plus, Columns3 } from 'lucide-react';
import { toast } from 'sonner';
import { taskService } from '@/services/taskService';
import { projectService } from '@/services/projectService';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { TaskFormModal } from '@/components/tasks/TaskFormModal';
import { TaskDetailDrawer } from '@/components/tasks/TaskDetailDrawer';

export function KanbanPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('all');
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    projectService.getAll().then(setProjects).catch(() => {});
  }, []);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await taskService.getAll({ projectId: selectedProject });
      setTasks(data);
    } catch (err) {
      toast.error(err.message || 'Failed to load Kanban tasks');
    } finally {
      setLoading(false);
    }
  }, [selectedProject]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleStatusChange = async (taskId, newStatus) => {
    const previousTasks = [...tasks];
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t))
    );
    if (selectedTask?._id === taskId) {
      setSelectedTask((prev) => (prev ? { ...prev, status: newStatus } : null));
    }

    try {
      const updated = await taskService.updateStatus(taskId, newStatus);
      setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
      toast.success(`Moved task to ${newStatus}`);
    } catch (err) {
      // Rollback on failure
      setTasks(previousTasks);
      toast.error(err.message || 'Failed to update task status. Reverted.');
    }
  };

  const handleCreateTask = async (values) => {
    await taskService.create(values);
    toast.success('Task created');
    await loadTasks();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="h-9 rounded-md border border-input bg-white px-3 text-sm"
            aria-label="Filter Kanban by project"
          >
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <Button onClick={() => setFormOpen(true)}>
          <Plus className="h-4 w-4" />
          New Task
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-96 rounded-xl" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={Columns3}
          title="No tasks on this board"
          description="Create a task to start moving cards across Todo, In Progress, and Done."
          actionLabel="Create Task"
          onAction={() => setFormOpen(true)}
        />
      ) : (
        <KanbanBoard
          tasks={tasks}
          onStatusChange={handleStatusChange}
          onSelectTask={setSelectedTask}
        />
      )}

      <TaskFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        projects={projects}
        defaultProjectId={selectedProject !== 'all' ? selectedProject : ''}
        onSubmit={handleCreateTask}
      />

      <TaskDetailDrawer
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
