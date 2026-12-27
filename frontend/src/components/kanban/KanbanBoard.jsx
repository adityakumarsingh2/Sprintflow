import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
} from '@dnd-kit/core';
import { Calendar, GripVertical } from 'lucide-react';
import {
  formatDate,
  getInitials,
  isTaskOverdue,
  PRIORITY_COLORS,
  cn,
} from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const COLUMNS = [
  { id: 'Todo', title: 'Todo', accent: 'border-t-slate-400' },
  { id: 'In Progress', title: 'In Progress', accent: 'border-t-blue-500' },
  { id: 'Done', title: 'Done', accent: 'border-t-green-500' },
];

function KanbanCardContent({ task, onSelect, onStatusChange, dragHandleProps }) {
  const overdue = isTaskOverdue(task);

  return (
    <div
      className="group rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelect?.(task)}
          className="text-left text-sm font-semibold text-slate-900 hover:text-indigo-600 line-clamp-2"
        >
          {task.title}
        </button>
        <button
          type="button"
          {...dragHandleProps}
          className="cursor-grab touch-none rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing"
          aria-label="Drag task"
        >
          <GripVertical className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <Badge className={cn(PRIORITY_COLORS[task.priority])}>
          {task.priority}
        </Badge>
        {task.project?.name && (
          <span className="max-w-[140px] truncate rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
            {task.project.name}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
        <span
          className={cn(
            'inline-flex items-center gap-1 text-xs',
            overdue ? 'font-medium text-red-600' : 'text-slate-500'
          )}
        >
          <Calendar className="h-3 w-3" />
          {task.dueDate ? formatDate(task.dueDate) : 'No date'}
        </span>

        <div className="flex items-center gap-2">
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
            aria-label={`Change status for ${task.title}`}
            className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>

          {task.assignedTo && (
            <div
              title={task.assignedTo.name}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-semibold text-white"
            >
              {getInitials(task.assignedTo.name)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DraggableTaskCard({ task, onSelect, onStatusChange }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task._id, data: { task } });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(isDragging && 'opacity-40')}
    >
      <KanbanCardContent
        task={task}
        onSelect={onSelect}
        onStatusChange={onStatusChange}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}

function KanbanColumn({ column, tasks, onSelectTask, onStatusChange }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex min-w-[290px] flex-1 flex-col rounded-xl border border-slate-200 border-t-4 bg-slate-100/70 p-3 transition-colors',
        column.accent,
        isOver && 'bg-indigo-50/70 ring-2 ring-indigo-300'
      )}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <h3 className="text-sm font-semibold text-slate-900">{column.title}</h3>
        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 shadow-sm">
          {tasks.length}
        </span>
      </div>

      <div className="flex-1 space-y-3 min-h-[240px]">
        {tasks.length === 0 ? (
          <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs text-slate-400">
            Drop tasks here
          </div>
        ) : (
          tasks.map((task) => (
            <DraggableTaskCard
              key={task._id}
              task={task}
              onSelect={onSelectTask}
              onStatusChange={onStatusChange}
            />
          ))
        )}
      </div>
    </div>
  );
}

export function KanbanBoard({ tasks, onStatusChange, onSelectTask }) {
  const [activeTask, setActiveTask] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = (event) => {
    setActiveTask(event.active.data.current?.task || null);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const draggedTask = active.data.current?.task;
    const targetStatus = over.id;
    if (draggedTask && draggedTask.status !== targetStatus) {
      onStatusChange(draggedTask._id, targetStatus);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            column={col}
            tasks={tasks.filter((t) => t.status === col.id)}
            onSelectTask={onSelectTask}
            onStatusChange={onStatusChange}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="rotate-1 opacity-95 shadow-xl">
            <KanbanCardContent task={activeTask} onStatusChange={() => {}} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
