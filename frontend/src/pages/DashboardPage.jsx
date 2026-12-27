import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  ListTodo,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  CircleDot,
} from 'lucide-react';
import { dashboardService } from '@/services/dashboardService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { formatDate, PROJECT_STATUS_COLORS, cn } from '@/lib/utils';

export function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await dashboardService.getStats();
        setStats(data);
      } catch (err) {
        setError(err.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-24 rounded-xl" />
        <div className="grid gap-6 lg:grid-cols-5">
          <Skeleton className="h-80 rounded-xl lg:col-span-3" />
          <Skeleton className="h-80 rounded-xl lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Projects',
      value: stats.totalProjects,
      icon: FolderKanban,
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Total Tasks',
      value: stats.totalTasks,
      icon: ListTodo,
      color: 'text-slate-700 bg-slate-100',
    },
    {
      label: 'Completed',
      value: stats.completedTasks,
      icon: CheckCircle2,
      color: 'text-green-600 bg-green-50',
    },
    {
      label: 'In Progress',
      value: stats.inProgressTasks,
      icon: Clock,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Pending (Todo)',
      value: stats.pendingTasks,
      icon: CircleDot,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Overdue Tasks',
      value: stats.overdueTasks,
      icon: AlertTriangle,
      color:
        stats.overdueTasks > 0
          ? 'text-red-600 bg-red-50'
          : 'text-slate-500 bg-slate-100',
      highlight: stats.overdueTasks > 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.label}
              className={cn(card.highlight && 'border-red-200 bg-red-50/30')}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    {card.label}
                  </span>
                  <div
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg',
                      card.color
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p
                  className={cn(
                    'mt-2 text-2xl font-bold',
                    card.highlight ? 'text-red-600' : 'text-slate-900'
                  )}
                >
                  {card.value}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Completion Progress & Priority Breakdown */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1 flex-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-900">
                  Overall Task Completion
                </span>
                <span className="font-semibold text-indigo-600">
                  {stats.completionRate}%
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${stats.completionRate}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:pl-6">
              <Badge className="bg-red-50 text-red-700 border-red-200">
                High: {stats.tasksByPriority?.High || 0}
              </Badge>
              <Badge className="bg-amber-50 text-amber-700 border-amber-200">
                Medium: {stats.tasksByPriority?.Medium || 0}
              </Badge>
              <Badge className="bg-teal-50 text-teal-700 border-teal-200">
                Low: {stats.tasksByPriority?.Low || 0}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Projects & Activity Feed */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Recent Projects</CardTitle>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.recentProjects.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                No projects yet. Create your first project to get started.
              </p>
            ) : (
              stats.recentProjects.map((project) => (
                <Link
                  key={project._id}
                  to={`/projects/${project._id}`}
                  className="block rounded-lg border border-slate-200 p-3.5 transition-colors hover:border-indigo-200 hover:bg-slate-50/70"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-semibold text-slate-900">
                        {project.name}
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Due {formatDate(project.deadline)} • {project.taskCount}{' '}
                        tasks
                      </p>
                    </div>
                    <Badge
                      className={cn(
                        PROJECT_STATUS_COLORS[project.status] || ''
                      )}
                    >
                      {project.status}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-600">
                      {project.progress}%
                    </span>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityFeed activities={stats.recentActivities} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
