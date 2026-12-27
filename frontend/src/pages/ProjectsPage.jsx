import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FolderKanban, Calendar, Pencil, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { projectService } from '@/services/projectService';
import { useAuth } from '@/hooks/useAuth';
import { formatDate, getInitials, PROJECT_STATUS_COLORS, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { ProjectFormModal } from '@/components/projects/ProjectFormModal';
import { DeleteProjectDialog } from '@/components/projects/DeleteProjectDialog';

const STATUS_TABS = ['All', 'Active', 'Completed', 'Archived'];

export function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const data = await projectService.getAll({ status: statusFilter });
      setProjects(data);
    } catch (err) {
      toast.error(err.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleSave = async (values) => {
    if (editingProject) {
      await projectService.update(editingProject._id, values);
      toast.success('Project updated');
    } else {
      await projectService.create(values);
      toast.success('Project created');
    }
    setEditingProject(null);
    await loadProjects();
  };

  const handleDelete = async (id) => {
    await projectService.remove(id);
    toast.success('Project deleted');
    await loadProjects();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5 rounded-lg border bg-white p-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                statusFilter === tab
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <Button
          onClick={() => {
            setEditingProject(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-xl" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description="Create a project to start organizing tasks and tracking team progress."
          actionLabel="Create Project"
          onAction={() => {
            setEditingProject(null);
            setFormOpen(true);
          }}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const isOwner = project.owner?._id === user?._id;
            const teamCount = 1 + (project.members?.length || 0);

            return (
              <Card
                key={project._id}
                className="flex flex-col justify-between transition-shadow hover:shadow-md"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/projects/${project._id}`}
                      className="min-w-0 flex-1"
                    >
                      <CardTitle className="truncate text-base hover:text-indigo-600">
                        {project.name}
                      </CardTitle>
                    </Link>
                    <Badge
                      className={cn(PROJECT_STATUS_COLORS[project.status] || '')}
                    >
                      {project.status}
                    </Badge>
                  </div>
                  <p className="line-clamp-2 text-sm text-slate-500">
                    {project.description || 'No description provided.'}
                  </p>
                </CardHeader>

                <CardContent className="space-y-3 pb-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(project.deadline)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {teamCount} {teamCount === 1 ? 'member' : 'members'}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">
                        {project.completedTaskCount}/{project.taskCount} tasks done
                      </span>
                      <span className="font-semibold text-slate-700">
                        {project.progress}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="justify-between border-t pt-3">
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-[10px] font-semibold text-indigo-700">
                      {getInitials(project.owner?.name)}
                    </div>
                    <span className="text-xs text-slate-500">
                      {project.owner?.name}
                    </span>
                  </div>

                  {isOwner && (
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-slate-500 hover:text-indigo-600"
                        onClick={() => {
                          setEditingProject(project);
                          setFormOpen(true);
                        }}
                        aria-label={`Edit ${project.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-slate-500 hover:text-red-600"
                        onClick={() => setDeletingProject(project)}
                        aria-label={`Delete ${project.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      <ProjectFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        project={editingProject}
        onSubmit={handleSave}
      />

      <DeleteProjectDialog
        open={Boolean(deletingProject)}
        onOpenChange={(open) => !open && setDeletingProject(null)}
        project={deletingProject}
        onConfirm={handleDelete}
      />
    </div>
  );
}
