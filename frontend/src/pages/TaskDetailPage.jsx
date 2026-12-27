import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { extractApiError } from '../api/client';
import { deleteTask, getTaskById, updateTask } from '../api/tasksApi';
import { useAuth } from '../context/AuthContext';
import {
  TASK_STATUSES,
  formatDateTime,
  formatShortDate,
  formatStatusLabel,
  getPriorityTagClass,
  getStatusTagClass,
} from '../utils/taskHelpers';
import './TaskDetailPage.css';

export function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    getTaskById(id)
      .then((data) => {
        if (!active) return;
        setTask(data);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractApiError(err, 'Unable to load task details.'));
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const canDelete = Boolean(task && (isAdmin || task.createdByUserId === user?.id));

  const handleStatusChange = async (nextStatus) => {
    if (!task || task.status === nextStatus) {
      return;
    }

    setUpdatingStatus(true);
    setActionError('');

    try {
      const updated = await updateTask(task.id, {
        title: task.title,
        description: task.description,
        status: nextStatus,
        priority: task.priority,
        category: task.category,
        dueDate: task.dueDate,
        assignedToUserId: task.assignedToUserId,
      });
      setTask(updated);
    } catch (err) {
      setActionError(extractApiError(err, 'Unable to update task status.'));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!task) {
      return;
    }

    setDeleting(true);
    setActionError('');

    try {
      await deleteTask(task.id);
      navigate('/tasks', { replace: true });
    } catch (err) {
      setActionError(extractApiError(err, 'Unable to delete task.'));
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  if (loading) {
    return (
      <section className="panel panel-empty">
        Loading task details...
      </section>
    );
  }

  if (error || !task) {
    return (
      <div className="detail-page">
        <div className="alert alert-error" role="alert">
          {error || 'Task not found.'}
        </div>
        <div>
          <Link to="/tasks" className="btn btn-secondary">
            Back to tasks
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <div className="detail-breadcrumb">
        <Link to="/tasks" className="inline-link">
          Tasks
        </Link>
        <span>/</span>
        <span className="mono">#{task.id}</span>
      </div>

      <div className="page-header">
        <div>
          <h1>{task.title}</h1>
          <div className="detail-tags">
            <span className={`status-tag ${getStatusTagClass(task.status)}`}>
              <span className="status-dot" />
              {formatStatusLabel(task.status)}
            </span>
            <span className={`status-tag ${getPriorityTagClass(task.priority)}`}>
              {task.priority} Priority
            </span>
            <span className="status-tag status-tag--neutral">{task.category}</span>
          </div>
        </div>

        <div className="detail-actions">
          <Link to={`/tasks/${task.id}/edit`} className="btn btn-secondary">
            Edit task
          </Link>
          {canDelete && !confirmingDelete && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmingDelete(true)}
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {confirmingDelete && (
        <div className="panel delete-confirm-bar" role="alertdialog" aria-label="Confirm delete task">
          <span>Delete this task permanently? This action cannot be undone.</span>
          <div className="detail-actions">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={deleting}
              onClick={() => setConfirmingDelete(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? 'Deleting...' : 'Confirm delete'}
            </button>
          </div>
        </div>
      )}

      {actionError && (
        <div className="alert alert-error" role="alert">
          {actionError}
        </div>
      )}

      <div className="detail-layout">
        <section className="panel detail-description-panel">
          <div className="panel-header">
            <h2 className="panel-title">Description</h2>
          </div>
          <div className="detail-description-body">
            {task.description ? (
              <p>{task.description}</p>
            ) : (
              <p className="cell-muted">No description provided.</p>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Details</h2>
          </div>
          <dl className="detail-meta-list">
            <div className="detail-meta-row">
              <dt>Status</dt>
              <dd>
                <select
                  aria-label="Task status"
                  className="detail-status-select"
                  value={task.status}
                  disabled={updatingStatus}
                  onChange={(e) => handleStatusChange(e.target.value)}
                >
                  {TASK_STATUSES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </dd>
            </div>
            <div className="detail-meta-row">
              <dt>Priority</dt>
              <dd>{task.priority}</dd>
            </div>
            <div className="detail-meta-row">
              <dt>Category</dt>
              <dd>{task.category}</dd>
            </div>
            <div className="detail-meta-row">
              <dt>Due Date</dt>
              <dd className="tabular">{formatShortDate(task.dueDate)}</dd>
            </div>
            <div className="detail-meta-row">
              <dt>Assigned To</dt>
              <dd>{task.assignedToUserName ?? 'Unassigned'}</dd>
            </div>
            <div className="detail-meta-row">
              <dt>Created By</dt>
              <dd>{task.createdByUserName ?? `#${task.createdByUserId}`}</dd>
            </div>
            <div className="detail-meta-row">
              <dt>Created</dt>
              <dd className="tabular">{formatDateTime(task.createdAt)}</dd>
            </div>
            {task.updatedAt && (
              <div className="detail-meta-row">
                <dt>Last Updated</dt>
                <dd className="tabular">{formatDateTime(task.updatedAt)}</dd>
              </div>
            )}
          </dl>
        </section>
      </div>
    </div>
  );
}
