import { useState } from 'react';
import type { PropertyTask } from '../types';
import { addTask, updateTask, deleteTask, toggleTaskComplete } from '../services/tasks';

interface TaskListProps {
  propertyId: string;
  tasks: PropertyTask[];
}

export default function TaskList({ propertyId, tasks }: TaskListProps) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PropertyTask | null>(null);
  const [showCompleted, setShowCompleted] = useState(false);
  const [topic, setTopic] = useState('');
  const [body, setBody] = useState('');
  const [deadline, setDeadline] = useState('');

  const active = tasks.filter((t) => !t.completed);
  const completed = tasks.filter((t) => t.completed);

  const resetForm = () => {
    setTopic('');
    setBody('');
    setDeadline('');
    setEditing(null);
    setShowForm(false);
  };

  const startEdit = (task: PropertyTask) => {
    setEditing(task);
    setTopic(task.topic);
    setBody(task.body);
    setDeadline(task.deadline);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !deadline) return;
    if (editing) {
      await updateTask(propertyId, editing.id, {
        topic: topic.trim(),
        body: body.trim(),
        deadline,
      });
    } else {
      await addTask(propertyId, topic.trim(), body.trim(), deadline);
    }
    resetForm();
  };

  const formatDeadline = (d: string) =>
    new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const isOverdue = (task: PropertyTask) =>
    !task.completed && new Date(task.deadline + 'T00:00:00') < new Date();

  return (
    <div className="tasks-section">
      <div className="section-header">
        <h2>Tasks & Deadlines</h2>
        <button type="button" className="btn btn-primary btn-small" onClick={() => setShowForm(!showForm)}>
          {showForm && !editing ? 'Cancel' : '+ Add Task'}
        </button>
      </div>

      {showForm && (
        <form className="form task-form" onSubmit={handleSubmit}>
          <input
            placeholder="Topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
          />
          <textarea
            placeholder="Details"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
          />
          <label>
            Deadline
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />
          </label>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={resetForm}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editing ? 'Update Task' : 'Save Task'}
            </button>
          </div>
        </form>
      )}

      <div className="tasks-list">
        {active.length === 0 && <p className="empty-text">No active tasks.</p>}
        {active.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            overdue={isOverdue(task)}
            formatDeadline={formatDeadline}
            onToggle={() => toggleTaskComplete(propertyId, task.id, true)}
            onEdit={() => startEdit(task)}
            onDelete={() => deleteTask(propertyId, task.id)}
          />
        ))}
      </div>

      {completed.length > 0 && (
        <div className="completed-section">
          <button
            type="button"
            className="completed-toggle"
            onClick={() => setShowCompleted(!showCompleted)}
          >
            {showCompleted ? '▲' : '▼'} Completed ({completed.length})
          </button>
          {showCompleted && (
            <div className="completed-list">
              {completed.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  overdue={false}
                  completed
                  formatDeadline={formatDeadline}
                  onToggle={() => toggleTaskComplete(propertyId, task.id, false)}
                  onEdit={() => startEdit(task)}
                  onDelete={() => deleteTask(propertyId, task.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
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
  return (
    <div className={`task-item ${overdue ? 'overdue' : ''} ${completed ? 'completed' : ''}`}>
      <label className="task-checkbox">
        <input type="checkbox" checked={task.completed} onChange={onToggle} />
        <div>
          <strong>{task.topic}</strong>
          {task.body && <p>{task.body}</p>}
          <span className={`task-deadline ${overdue ? 'overdue-text' : ''}`}>
            Due: {formatDeadline(task.deadline)}
          </span>
        </div>
      </label>
      <div className="task-actions">
        <button type="button" className="btn btn-small" onClick={onEdit}>
          Edit
        </button>
        <button type="button" className="btn btn-danger btn-small" onClick={onDelete}>
          Delete
        </button>
      </div>
    </div>
  );
}
