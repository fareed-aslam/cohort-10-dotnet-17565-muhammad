import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { extractApiError } from '../api/client';
import { getTasks, getTaskSummary } from '../api/tasksApi';
import { useAuth } from '../context/AuthContext';
import {
  formatShortDate,
  formatStatusLabel,
  getPriorityTagClass,
  getStatusTagClass,
} from '../utils/taskHelpers';
import './DashboardPage.css';

export function DashboardPage() {
  const { isAdmin } = useAuth();

  const [summary, setSummary] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([getTaskSummary(), getTasks()])
      .then(([summaryData, tasksData]) => {
        if (!active) return;
        setSummary(summaryData);
        setRecentTasks(tasksData.slice(0, 5));
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(extractApiError(err, 'Unable to load dashboard data.'));
        setSummary({ pendingCount: 0, inProgressCount: 0, completedCount: 0, totalCount: 0 });
      });

    return () => {
      active = false;
    };
  }, []);

  const loading = summary === null;
  const scopeLabel = isAdmin ? 'Showing all tasks across the workspace.' : 'Showing tasks created by or assigned to you.';

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">{scopeLabel}</p>
        </div>
        <Link to="/tasks/new" className="btn btn-primary">
          New task
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <section className="summary-grid" aria-label="Task counts by status">
        <Link to="/tasks?status=Completed" className="panel summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Completed</span>
            <span className="status-tag status-tag--success">
              <span className="status-dot" />
              Done
            </span>
          </div>
          <strong className="summary-count tabular">
            {loading ? '—' : summary.completedCount}
          </strong>
        </Link>

        <Link to="/tasks?status=InProgress" className="panel summary-card">
          <div className="summary-card-top">
            <span className="summary-label">In Progress</span>
            <span className="status-tag status-tag--info">
              <span className="status-dot" />
              Active
            </span>
          </div>
          <strong className="summary-count tabular">
            {loading ? '—' : summary.inProgressCount}
          </strong>
        </Link>

        <Link to="/tasks?status=Pending" className="panel summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Pending</span>
            <span className="status-tag status-tag--warning">
              <span className="status-dot" />
              Queued
            </span>
          </div>
          <strong className="summary-count tabular">
            {loading ? '—' : summary.pendingCount}
          </strong>
        </Link>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Recent Tasks</h2>
          <Link to="/tasks" className="panel-link">
            View all ({loading ? 0 : summary.totalCount})
          </Link>
        </div>

        {loading && <div className="panel-empty">Loading tasks...</div>}

        {!loading && recentTasks.length === 0 && (
          <div className="panel-empty">
            No tasks found yet. <Link to="/tasks/new" className="inline-link">Create your first task</Link>.
          </div>
        )}

        {!loading && recentTasks.length > 0 && (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due Date</th>
                </tr>
              </thead>
              <tbody>
                {recentTasks.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <Link to={`/tasks/${task.id}`} className="task-title-link">
                        {task.title}
                      </Link>
                    </td>
                    <td className="cell-muted">{task.category}</td>
                    <td>
                      <span className={`status-tag ${getPriorityTagClass(task.priority)}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`status-tag ${getStatusTagClass(task.status)}`}>
                        <span className="status-dot" />
                        {formatStatusLabel(task.status)}
                      </span>
                    </td>
                    <td className="tabular cell-muted">{formatShortDate(task.dueDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
