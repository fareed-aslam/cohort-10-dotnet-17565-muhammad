import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getAllUsers } from '../api/authApi';
import { extractApiError } from '../api/client';
import { createTask, getTaskById, updateTask } from '../api/tasksApi';
import { useAuth } from '../context/AuthContext';
import {
  CATEGORY_SUGGESTIONS,
  TASK_PRIORITIES,
  TASK_STATUSES,
  toDateInputValue,
} from '../utils/taskHelpers';
import './TaskFormPage.css';

export function TaskFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Pending');
  const [priority, setPriority] = useState('Medium');
  const [category, setCategory] = useState('General');
  const [dueDate, setDueDate] = useState('');
  const [assignedToUserId, setAssignedToUserId] = useState('');
  const [existingAssigneeLabel, setExistingAssigneeLabel] = useState('');

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(() => isEditMode);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAdmin) {
      return undefined;
    }

    let active = true;
    getAllUsers()
      .then((list) => {
        if (active) {
          setUsers(list);
        }
      })
      .catch(() => {
        if (active) {
          setUsers([]);
        }
      });

    return () => {
      active = false;
    };
  }, [isAdmin]);

  useEffect(() => {
    if (!isEditMode) {
      return undefined;
    }

    let active = true;

    getTaskById(id)
      .then((task) => {
        if (!active) return;
        setTitle(task.title ?? '');
        setDescription(task.description ?? '');
        setStatus(task.status ?? 'Pending');
        setPriority(task.priority ?? 'Medium');
        setCategory(task.category ?? 'General');
        setDueDate(toDateInputValue(task.dueDate));
        setAssignedToUserId(task.assignedToUserId ? String(task.assignedToUserId) : '');
        setExistingAssigneeLabel(task.assignedToUserName ?? '');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(extractApiError(err, 'Unable to load task for editing.'));
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEditMode]);

  const buildPayload = () => ({
    title: title.trim(),
    description: description.trim() || null,
    status,
    priority,
    category: category.trim() || 'General',
    dueDate: dueDate ? `${dueDate}T00:00:00Z` : null,
    assignedToUserId: assignedToUserId ? Number(assignedToUserId) : null,
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }

    if (isEditMode && !category.trim()) {
      setError('Category is required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = buildPayload();
      const saved = isEditMode ? await updateTask(id, payload) : await createTask(payload);
      navigate(`/tasks/${saved.id}`, { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Unable to save task. Please review the form and try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <section className="panel panel-empty">Loading task...</section>;
  }

  if (loadError) {
    return (
      <div className="task-form-page">
        <div className="alert alert-error" role="alert">
          {loadError}
        </div>
        <div>
          <Link to="/tasks" className="btn btn-secondary">
            Back to tasks
          </Link>
        </div>
      </div>
    );
  }

  const cancelHref = isEditMode ? `/tasks/${id}` : '/tasks';
  const showPreservedAssignee =
    !isAdmin &&
    Boolean(assignedToUserId) &&
    Number(assignedToUserId) !== user?.id;

  let submitLabel = isEditMode ? 'Save changes' : 'Create task';
  if (submitting) {
    submitLabel = 'Saving...';
  }

  return (
    <div className="task-form-page">
      <div className="page-header">
        <div>
          <h1>{isEditMode ? 'Edit Task' : 'New Task'}</h1>
          <p className="page-subtitle">
            {isEditMode
              ? 'Update task details, status, priority, or assignment.'
              : 'Fill in the details below to create a new task.'}
          </p>
        </div>
        <Link to={cancelHref} className="btn btn-secondary">
          Cancel
        </Link>
      </div>

      <form className="panel task-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <div className="form-field">
          <label htmlFor="task-title" className="form-label">
            Title
          </label>
          <input
            id="task-title"
            type="text"
            className="form-input"
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Implement task filters on dashboard"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="task-description" className="form-label">
            Description
          </label>
          <textarea
            id="task-description"
            className="form-textarea"
            rows={4}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional context, acceptance criteria, or notes"
          />
        </div>

        <div className="form-row-grid">
          <div className="form-field">
            <label htmlFor="task-status" className="form-label">
              Status
            </label>
            <select
              id="task-status"
              className="form-input"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {TASK_STATUSES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="task-priority" className="form-label">
              Priority
            </label>
            <select
              id="task-priority"
              className="form-input"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              {TASK_PRIORITIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row-grid">
          <div className="form-field">
            <label htmlFor="task-category" className="form-label">
              Category
            </label>
            <input
              id="task-category"
              type="text"
              list="task-category-options"
              className="form-input"
              maxLength={100}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="General"
            />
            <datalist id="task-category-options">
              {CATEGORY_SUGGESTIONS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </div>

          <div className="form-field">
            <label htmlFor="task-due-date" className="form-label">
              Due Date
            </label>
            <input
              id="task-due-date"
              type="date"
              className="form-input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="task-assignee" className="form-label">
            Assign To
          </label>
          <select
            id="task-assignee"
            className="form-input"
            value={assignedToUserId}
            onChange={(e) => setAssignedToUserId(e.target.value)}
          >
            <option value="">Unassigned</option>
            {isAdmin ? (
              users.map((member) => (
                <option key={member.id} value={String(member.id)}>
                  {member.fullName} ({member.email})
                </option>
              ))
            ) : (
              <>
                {user && (
                  <option value={String(user.id)}>
                    {user.fullName} (Me)
                  </option>
                )}
                {showPreservedAssignee && (
                  <option value={assignedToUserId}>
                    {existingAssigneeLabel || `User #${assignedToUserId}`}
                  </option>
                )}
              </>
            )}
          </select>
        </div>

        <div className="form-actions">
          <Link to={cancelHref} className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
