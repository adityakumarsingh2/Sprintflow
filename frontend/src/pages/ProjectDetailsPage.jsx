import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Pencil,
  Trash2,
  Users,
  Plus,
  CheckSquare,
} from 'lucide-react';
import { toast } from 'sonner';
import { projectService } from '@/services/projectService';
import { taskService } from '@/services/taskService';
import { activityService } from '@/services/activityService';
import { useAuth } from '@/hooks/useAuth';
import {
  formatDate,
  getInitials,
  isTaskOverdue,
  PRIORITY_COLORS,
  PROJECT_STATUS_COLORS,
  STATUS_COLORS,
  cn,
} from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ProjectFormModal } from '@/components/projects/ProjectFormModal';
import { MemberManagerModal } from '@/components/projects/MemberManagerModal';
import { DeleteProjectDialog } from '@/components/projects/DeleteProjectDialog';
import { TaskFormModal } from '@/components/tasks/TaskFormModal';
import { TaskDetailDrawer } from '@/components/tasks/TaskDetailDrawer';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';

export function ProjectDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tasks');

  const [editOpen, setEditOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [proj, projTasks, projActivities] = await Promise.all([
        projectService.getById(id),
        taskService.getAll({ projectId: id }),
        activityService.getByProject(id),
      ]);
      setProject(proj);
      setTasks(projTasks);
      setActivities(projActivities);
    } catch (err) {
      toast.error(err.message || 'Failed to load project');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center">
        <p className="text-slate-600">Project not found.</p>
        <Link to="/projects" className="mt-3 inline-block text-sm text-indigo-600 hover:underline">
          Back to Projects
        </Link>
      </div>
    );
  }

  const isOwner = project.owner?._id === user?._id;
  const team = [project.owner, ...(project.members || [])].filter(Boolean);

  const handleUpdateProject = async (values) => {
    await projectService.update(project._id, values);
    toast.success('Project updated');
    await loadData();
  };

  const handleDeleteProject = async () => {
    await projectService.remove(project._id);
    toast.success('Project deleted');
    navigate('/projects');
  };

  const handleCreateTask = async (values) => {
    await taskService.create({ ...values, project: project._id });
    toast.success('Task added to project');
    await loadData();
  };

  const handleTaskStatusChange = async (taskId, newStatus) => {
    const prev = [...tasks];
    setTasks((list) =>
      list.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t))
    );
    try {
      await taskService.updateStatus(taskId, newStatus);
      await loadData();
      toast.success(`Moved task to ${newStatus}`);
    } catch (err) {
      setTasks(prev);
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>

      {/* Project Header Card */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-bold text-slate-900">
                  {project.name}
                </h2>
                <Badge className={cn(PROJECT_STATUS_COLORS[project.status])}>
                  {project.status}
                </Badge>
              </div>
              <p className="text-sm text-slate-600 max-w-2xl">
                {project.description || 'No description provided.'}
              </p>
            </div>

            {isOwner && (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMembersOpen(true)}
                >
                  <Users className="h-4 w-4" />
                  Members
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditOpen(true)}
                >
                  <Pencil className="h-4 w-4" />
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-slate-400" />
                Deadline: <strong>{formatDate(project.deadline)}</strong>
              </span>
              <div className="flex items-center gap-1.5">
                <span>Team:</span>
                <div className="flex -space-x-1.5">
                  {team.map((m) => (
                    <div
                      key={m._id}
                      title={m.name}
                      className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-[10px] font-semibold text-white"
                    >
                      {getInitials(m.name)}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 min-w-[200px]">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-slate-700">
                {project.progress}% ({project.completedTaskCount}/{project.taskCount})
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs + Add Task */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5 rounded-lg border bg-white p-1">
          {['tasks', 'kanban', 'activity'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={cn(
                'rounded-md px-3.5 py-1.5 text-xs font-medium capitalize transition-colors',
                activeTab === tab
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <Button size="sm" onClick={() => setTaskModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Task
        </Button>
      </div>

      {/* Tab Content */}
      {activeTab === 'tasks' && (
        <Card className="overflow-hidden">
          {tasks.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              <CheckSquare className="mx-auto mb-2 h-6 w-6 text-slate-400" />
              No tasks in this project yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {tasks.map((task) => {
                const overdue = isTaskOverdue(task);
                return (
                  <div
                    key={task._id}
                    className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/70"
                  >
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setSelectedTask(task)}
                        className="text-sm font-semibold text-slate-900 hover:text-indigo-600 text-left"
                      >
                        {task.title}
                      </button>
                      <p className="text-xs text-slate-500">
                        {task.assignedTo?.name || 'Unassigned'} •{' '}
                        <span className={cn(overdue && 'font-semibold text-red-600')}>
                          {formatDate(task.dueDate)}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={cn(PRIORITY_COLORS[task.priority])}>
                        {task.priority}
                      </Badge>
                      <Badge className={cn(STATUS_COLORS[task.status])}>
                        {task.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {activeTab === 'kanban' && (
        <KanbanBoard
          tasks={tasks}
          onStatusChange={handleTaskStatusChange}
          onSelectTask={setSelectedTask}
        />
      )}

      {activeTab === 'activity' && (
        <Card>
          <CardContent className="p-5">
            <ActivityFeed activities={activities} />
          </CardContent>
        </Card>
      )}

      <ProjectFormModal
        open={editOpen}
        onOpenChange={setEditOpen}
        project={project}
        onSubmit={handleUpdateProject}
      />

      <MemberManagerModal
        open={membersOpen}
        onOpenChange={setMembersOpen}
        project={project}
        onAddMember={async (uid) => {
          await projectService.addMember(project._id, uid);
          await loadData();
        }}
        onRemoveMember={async (uid) => {
          await projectService.removeMember(project._id, uid);
          await loadData();
        }}
      />

      <DeleteProjectDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        project={project}
        onConfirm={handleDeleteProject}
      />

      <TaskFormModal
        open={taskModalOpen}
        onOpenChange={setTaskModalOpen}
        projects={[project]}
        defaultProjectId={project._id}
        onSubmit={handleCreateTask}
      />

      <TaskDetailDrawer
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onStatusChange={handleTaskStatusChange}
      />
    </div>
  );
}
