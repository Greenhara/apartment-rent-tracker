import { useState } from 'react';
import type { PropertyTask } from '../types';
import { isPastDate } from '../utils/months';
import {
  addTask,
  updateTask,
  deleteTask,
  toggleTaskComplete,
  clearCompletedTasks,
} from '../services/tasks';

interface TaskListProps {
  propertyId: string | null;
  tasks: PropertyTask[];
  title?: string;
  showAddButton?: boolean;
  addButtonLabel?: string;
  onCreateTask?: (body: string, deadline: string) => Promise<unknown>;
  onUpdateTask?: (taskId: string, data: Partial<Omit<PropertyTask, 'id' | 'propertyId'>>) => Promise<unknown>;
  onDeleteTask?: (taskId: string) => Promise<unknown>;
  onToggleTask?: (taskId: string, completed: boolean) => Promise<unknown>;
  onClearCompleted?: (taskIds: string[]) => Promise<unknown>;
}

function taskText(task: PropertyTask): string {
  return task.body.trim() || task.topic.trim();
}

export default function TaskList({
  propertyId,
  tasks,
  title = 'Tasks & deadlines',
  showAddButton = true,
  addButtonLabel = '+ Add task',
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onToggleTask,
  onClearCompleted,
}: TaskListProps) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PropertyTask | null>(null);
  const [showCompleted, setShowCompleted] = useState(false);
  const [text, setText] = useState('');
  const [deadline, setDeadline] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const active = tasks.filter((t) => !t.completed);
  const completed = tasks.filter((t) => t.completed);

  const resetForm = () => {
    setText('');
    setDeadline('');
    setEditing(null);
    setShowForm(false);
    setError('');
  };

  const startEdit = (task: PropertyTask) => {
    setEditing(task);
    setText(taskText(task));
    setDeadline(task.deadline);
    setShowForm(true);
    setError('');
  };

  const save = async () => {
    if (!text.trim() || !deadline || saving) return;
    setSaving(true);
    setError('');
    try {
      if (editing) {
        const taskUpdate = {
          topic: '',
          body: text.trim(),
          deadline,
        };
        if (onUpdateTask) await onUpdateTask(editing.id, taskUpdate);
        else if (propertyId) await updateTask(propertyId, editing.id, taskUpdate);
      } else {
        if (onCreateTask) await onCreateTask(text.trim(), deadline);
        else if (propertyId) await addTask(propertyId, '', text.trim(), deadline);
      }
      resetForm();
    } catch (err) {
      console.error(err);
      setError('Could not save task. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await save();
  };

  const handleFieldKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      save();
    }
  };

  const handleClearCompleted = async () => {
    try {
      const taskIds = completed.map((t) => t.id);
      if (onClearCompleted) await onClearCompleted(taskIds);
      else if (propertyId) await clearCompletedTasks(propertyId, taskIds);
    } catch (err) {
      console.error(err);
      setError('Could not clear completed tasks. Please try again.');
    }
  };

  const formatDeadline = (d: string) =>
    new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const isOverdue = (task: PropertyTask) =>
    !task.completed && isPastDate(task.deadline);

  return (
    <section className="card mb-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="section-title">{title}</h2>
        {showAddButton && <button
          type="button"
          className={`btn btn-small btn-primary ${addButtonLabel === '+' ? 'size-9 px-0 text-lg' : ''}`}
          aria-label={`Add task to ${title}`}
          title={`Add task to ${title}`}
          onClick={() => (showForm ? resetForm() : setShowForm(true))}
        >
          {showForm ? 'Cancel' : addButtonLabel}
        </button>}
      </div>

      {showForm && (
        <form className="mb-5 space-y-3" onSubmit={handleSubmit}>
          <textarea
            className="input-field resize-y"
            placeholder="What needs to be done?"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleFieldKeyDown}
            rows={3}
            required
          />
          <label className="block text-sm font-medium text-app-text">
            Deadline
            <input
              type="date"
              className="input-field mt-1.5"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              onKeyDown={handleFieldKeyDown}
              required
            />
          </label>
          {error && <p className="text-sm text-app-danger">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={resetForm}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update task' : 'Save task'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {active.length === 0 && <p className="text-sm text-app-text-muted italic">No active tasks.</p>}
        {active.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            overdue={isOverdue(task)}
            formatDeadline={formatDeadline}
            onToggle={() => onToggleTask ? onToggleTask(task.id, true) : propertyId ? toggleTaskComplete(propertyId, task.id, true) : undefined}
            onEdit={() => startEdit(task)}
            onDelete={() => onDeleteTask ? onDeleteTask(task.id) : propertyId ? deleteTask(propertyId, task.id) : undefined}
          />
        ))}
      </div>

      {completed.length > 0 && (
        <div className="mt-6 border-t border-app-border pt-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              className="cursor-pointer text-left text-sm font-medium text-app-text-muted hover:text-app-text"
              onClick={() => setShowCompleted(!showCompleted)}
            >
              {showCompleted ? '▲' : '▼'} Completed ({completed.length})
            </button>
            <button type="button" className="btn btn-small btn-secondary" onClick={handleClearCompleted}>
              Clear completed
            </button>
          </div>
          {showCompleted && (
            <div className="mt-2 space-y-2">
              {completed.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  overdue={false}
                  completed
                  formatDeadline={formatDeadline}
                  onToggle={() => onToggleTask ? onToggleTask(task.id, false) : propertyId ? toggleTaskComplete(propertyId, task.id, false) : undefined}
                  onEdit={() => startEdit(task)}
                  onDelete={() => onDeleteTask ? onDeleteTask(task.id) : propertyId ? deleteTask(propertyId, task.id) : undefined}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function TaskItem({
  task,
  overdue,
  completed,
  formatDeadline,
  onToggle,
  onEdit,
  onDelete,
}: {
  task: PropertyTask;
  overdue: boolean;
  completed?: boolean;
  formatDeadline: (d: string) => string;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const displayText = taskText(task);

  return (
    <div
      className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start sm:justify-between ${
        overdue ? 'border-app-danger/40 bg-red-50/50' : 'border-app-border bg-app-surface-muted'
      } ${completed ? 'opacity-60' : ''}`}
    >
      <label className="check-row flex-1 items-start">
        <input type="checkbox" className="mt-0.5" checked={task.completed} onChange={onToggle} />
        <div className="min-w-0">
          <p className="text-sm text-app-text">{displayText}</p>
          <span className={`mt-1 block text-xs ${overdue ? 'font-medium text-app-danger' : 'text-app-text-muted'}`}>
            Due: {formatDeadline(task.deadline)}
          </span>
        </div>
      </label>
      <div className="flex shrink-0 gap-2 pl-6 sm:ml-0 sm:pl-0">
        <button type="button" className="btn btn-small btn-secondary" onClick={onEdit}>
          Edit
        </button>
        <button type="button" className="btn btn-small btn-danger" onClick={onDelete}>
          Delete
        </button>
      </div>
    </div>
  );
}
