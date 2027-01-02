import { useEffect, useState } from 'react';
import type { Property, PropertyTask, TaskGroup } from '../types';
import { subscribeProperties } from '../services/properties';
import {
  addSharedTask,
  addTask,
  addTaskGroup,
  clearCompletedSharedTasks,
  deleteSharedTask,
  GENERAL_TASK_GROUP_ID,
  subscribeSharedTasks,
  subscribeTaskGroups,
  subscribeTasks,
  toggleSharedTaskComplete,
  updateSharedTask,
} from '../services/tasks';
import TaskList from '../components/TaskList';

export default function Tasks() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [propertyTasks, setPropertyTasks] = useState<Record<string, PropertyTask[]>>({});
  const [sharedTasks, setSharedTasks] = useState<PropertyTask[]>([]);
  const [groups, setGroups] = useState<TaskGroup[]>([]);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [taskText, setTaskText] = useState('');
  const [deadline, setDeadline] = useState('');
  const [destination, setDestination] = useState(`group:${GENERAL_TASK_GROUP_ID}`);
  const [groupName, setGroupName] = useState('');
  const [savingTask, setSavingTask] = useState(false);
  const [savingGroup, setSavingGroup] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => subscribeProperties(setProperties), []);
  useEffect(() => subscribeSharedTasks(setSharedTasks), []);
  useEffect(() => subscribeTaskGroups(setGroups), []);

  useEffect(() => {
    const unsubs = properties.map((property) =>
      subscribeTasks(property.id, (tasks) => {
        setPropertyTasks((current) => ({ ...current, [property.id]: tasks }));
      }),
    );
    return () => unsubs.forEach((unsubscribe) => unsubscribe());
  }, [properties]);

  const submitTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskText.trim() || !deadline || savingTask) return;
    setSavingTask(true);
    setError('');
    try {
      if (destination.startsWith('property:')) {
        await addTask(destination.slice('property:'.length), '', taskText.trim(), deadline);
      } else {
        await addSharedTask(destination.slice('group:'.length), taskText.trim(), deadline);
      }
      setTaskText('');
      setDeadline('');
      setShowTaskForm(false);
    } catch (err) {
      console.error(err);
      setError('Could not save task. Please try again.');
    } finally {
      setSavingTask(false);
    }
  };

  const submitGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = groupName.trim();
    if (!name || savingGroup) return;
    if (name.toLocaleLowerCase() === 'general' || groups.some((group) => group.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      setError('A task group with this name already exists.');
      return;
    }
    setSavingGroup(true);
    setError('');
    try {
      const group = await addTaskGroup(name);
      setDestination(`group:${group.id}`);
      setGroupName('');
      setShowGroupForm(false);
      setShowTaskForm(true);
    } catch (err) {
      console.error(err);
      setError('Could not create task group. Please try again.');
    } finally {
      setSavingGroup(false);
    }
  };

  const activeProperties = properties;
  const generalTasks = sharedTasks.filter(
    (task) => (task.taskGroupId ?? GENERAL_TASK_GROUP_ID) === GENERAL_TASK_GROUP_ID,
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-app-text sm:text-3xl">Tasks</h1>
          <p className="mt-1 text-sm text-app-text-muted">Apartment, general, and personal tasks in one place.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn btn-secondary" onClick={() => setShowGroupForm((open) => !open)}>
            {showGroupForm ? 'Cancel' : '+ New group'}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setShowTaskForm((open) => !open)}>
            {showTaskForm ? 'Cancel' : '+ Add task'}
          </button>
        </div>
      </div>

      {showGroupForm && (
        <form className="card mb-6 flex flex-wrap items-end gap-3" onSubmit={submitGroup}>
          <label className="min-w-[220px] flex-1 text-sm font-medium text-app-text">
            New task group name
            <input
              className="input-field mt-1.5"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="For example, Mom or Dad"
              required
              autoFocus
            />
          </label>
          {error && <p className="w-full text-sm text-app-danger">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={savingGroup}>
            {savingGroup ? 'Creating...' : 'Create group'}
          </button>
        </form>
      )}

      {showTaskForm && (
        <form className="card mb-6 space-y-3" onSubmit={submitTask}>
          <h2 className="section-title">New task</h2>
          <textarea
            className="input-field resize-y"
            placeholder="What needs to be done?"
            value={taskText}
            onChange={(e) => setTaskText(e.target.value)}
            rows={3}
            required
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium text-app-text">
              Group
              <select className="input-field mt-1.5" value={destination} onChange={(e) => setDestination(e.target.value)}>
                <optgroup label="Shared tasks">
                  <option value={`group:${GENERAL_TASK_GROUP_ID}`}>General</option>
                  {groups.map((group) => <option key={group.id} value={`group:${group.id}`}>{group.name}</option>)}
                </optgroup>
                {activeProperties.length > 0 && (
                  <optgroup label="Apartment tasks">
                    {activeProperties.map((property) => (
                      <option key={property.id} value={`property:${property.id}`}>{property.name}</option>
                    ))}
                  </optgroup>
                )}
              </select>
            </label>
            <label className="block text-sm font-medium text-app-text">
              Deadline
              <input
                type="date"
                className="input-field mt-1.5"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                required
              />
            </label>
          </div>
          {error && <p className="text-sm text-app-danger">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setShowTaskForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={savingTask}>
              {savingTask ? 'Saving...' : 'Save task'}
            </button>
          </div>
        </form>
      )}

      {error && !showTaskForm && !showGroupForm && <p className="mb-4 text-sm text-app-danger">{error}</p>}

      <section className="mb-8">
        <h2 className="section-title mb-4">Shared tasks</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <TaskList
            propertyId={null}
            tasks={generalTasks}
            title="General"
            addButtonLabel="+ Add task"
            onCreateTask={(body, taskDeadline) => addSharedTask(GENERAL_TASK_GROUP_ID, body, taskDeadline)}
            onUpdateTask={updateSharedTask}
            onDeleteTask={deleteSharedTask}
            onToggleTask={toggleSharedTaskComplete}
            onClearCompleted={clearCompletedSharedTasks}
          />
          {groups.map((group) => (
            <TaskList
              key={group.id}
              propertyId={null}
              tasks={sharedTasks.filter((task) => task.taskGroupId === group.id)}
              title={group.name}
              addButtonLabel="+ Add task"
              onCreateTask={(body, taskDeadline) => addSharedTask(group.id, body, taskDeadline)}
              onUpdateTask={updateSharedTask}
              onDeleteTask={deleteSharedTask}
              onToggleTask={toggleSharedTaskComplete}
              onClearCompleted={clearCompletedSharedTasks}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="section-title mb-4">Apartment tasks</h2>
        {activeProperties.length === 0 ? (
          <p className="text-sm italic text-app-text-muted">No apartments yet.</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {activeProperties.map((property) => (
              <TaskList
                key={property.id}
                propertyId={property.id}
                tasks={propertyTasks[property.id] ?? []}
                title={property.name}
                addButtonLabel="+ Add task"
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
