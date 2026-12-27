import { useState, useEffect } from 'react';
import { UserPlus, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '@/services/authService';
import { getInitials } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

export function MemberManagerModal({
  open,
  onOpenChange,
  project,
  onAddMember,
  onRemoveMember,
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    authService.searchUsers(query).then((users) => {
      if (active) setResults(users);
    });
    return () => {
      active = false;
    };
  }, [query, open]);

  if (!project) return null;

  const existingIds = new Set([
    project.owner?._id,
    ...(project.members || []).map((m) => m._id),
  ]);

  const handleAdd = async (userId) => {
    setBusy(true);
    try {
      await onAddMember(userId);
      toast.success('Member added to project');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (userId) => {
    setBusy(true);
    try {
      await onRemoveMember(userId);
      toast.success('Member removed from project');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>Manage Project Members</DialogTitle>
          <DialogDescription>
            Add or remove collaborators for <strong>{project.name}</strong>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search users by name or email..."
              className="pl-9"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Current Team
            </p>
            <div className="max-h-40 space-y-2 overflow-y-auto">
              <div className="flex items-center justify-between rounded-lg border bg-slate-50 px-3 py-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                    {getInitials(project.owner?.name)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {project.owner?.name}
                    </p>
                    <p className="text-xs text-slate-500">{project.owner?.email}</p>
                  </div>
                </div>
                <Badge>Owner</Badge>
              </div>

              {(project.members || []).map((member) => (
                <div
                  key={member._id}
                  className="flex items-center justify-between rounded-lg border px-3 py-2"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
                      {getInitials(member.name)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {member.name}
                      </p>
                      <p className="text-xs text-slate-500">{member.email}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={busy}
                    onClick={() => handleRemove(member._id)}
                    aria-label={`Remove ${member.name}`}
                    className="h-7 w-7 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Add Collaborators
            </p>
            <div className="max-h-40 space-y-2 overflow-y-auto">
              {results
                .filter((u) => !existingIds.has(u._id))
                .map((u) => (
                  <div
                    key={u._id}
                    className="flex items-center justify-between rounded-lg border px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {u.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">{u.email}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={() => handleAdd(u._id)}
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Add
                    </Button>
                  </div>
                ))}
              {results.filter((u) => !existingIds.has(u._id)).length === 0 && (
                <p className="py-3 text-center text-xs text-slate-500">
                  No additional matching users found.
                </p>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
