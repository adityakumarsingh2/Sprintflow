import { formatRelativeTime, getInitials } from '@/lib/utils';
import { Activity } from 'lucide-react';

export function ActivityFeed({ activities = [] }) {
  if (!activities.length) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center text-sm text-slate-500">
        <Activity className="mb-2 h-6 w-6 text-slate-400" />
        No recent activity yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {activities.map((item) => (
        <div key={item._id} className="flex items-start gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[11px] font-semibold text-indigo-700">
            {getInitials(item.user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-slate-800">
              <span className="font-medium text-slate-900">{item.user?.name}</span>{' '}
              {item.description}
            </p>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
              {item.project?.name && (
                <span className="truncate font-medium text-indigo-600">
                  {item.project.name}
                </span>
              )}
              <span>•</span>
              <span>{formatRelativeTime(item.createdAt)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
