import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { extractApiError } from '../api/client';
import { getTasks } from '../api/tasksApi';
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  formatShortDate,
  formatStatusLabel,
  getPriorityTagClass,
  getStatusTagClass,
} from '../utils/taskHelpers';
import './TasksPage.css';

export function TasksPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [status, setStatus] = useState(() => searchParams.get('status') || '');
  const [priority, setPriority] = useState(() => searchParams.get('priority') || '');
  const [category, setCategory] = useState(() => searchParams.get('category') || '');
  const [search, setSearch] = useState(() => searchParams.get('search') || '');

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const requestSeqRef = useRef(0);

  useEffect(() => {
    const seq = requestSeqRef.current + 1;
    requestSeqRef.current = seq;

    const timer = setTimeout(() => {
      getTasks({ status, priority, category, search })
        .then((data) => {
          if (requestSeqRef.current !== seq) return;
          setTasks(data);
          setError('');
          setLoading(false);
        })
        .catch((err) => {
          if (requestSeqRef.current !== seq) return;
          setError(extractApiError(err, 'Unable to fetch tasks.'));
          setLoading(false);
        });
    }, 150);

    return () => {
      clearTimeout(timer);
    };
  }, [status, priority, category, search]);

  const updateUrlParams = (next) => {
    const params = new URLSearchParams();
    if (next.status) params.set('status', next.status);
    if (next.priority) params.set('priority', next.priority);
    if (next.category) params.set('category', next.category);
    if (next.search) params.set('search', next.search);
    setSearchParams(params, { replace: true });
  };

  const handleFilterChange = (field, value) => {
    const next = { status, priority, category, search, [field]: value };
    setLoading(true);
    if (field === 'status') setStatus(value);
    if (field === 'priority') setPriority(value);
    if (field === 'category') setCategory(value);
    if (field === 'search') setSearch(value);
    updateUrlParams(next);
  };

  const hasActiveFilters = Boolean(status || priority || category || search);

  const handleResetFilters = () => {
    setLoading(true);
    setStatus('');
    setPriority('');
    setCategory('');
    setSearch('');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="tasks-page">
      <div className="page-header">
        <div>
          <h1>Tasks</h1>
          <p className="page-subtitle">Filter, inspect, and manage tasks.</p>
        </div>
        <Link to="/tasks/new" className="btn btn-primary">
          New task
        </Link>
      </div>

      <section className="panel filters-panel" aria-label="Task filters">
        <div className="filters-grid">
          <div className="form-field">
            <label htmlFor="filter-search" className="form-label">
              Search
            </label>
            <input
              id="filter-search"
              type="search"
              className="form-input"
              placeholder="Title, description, or category"
              value={search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="filter-status" className="form-label">
              Status
            </label>
            <select
              id="filter-status"
              className="form-input"
              value={status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All statuses</option>
              {TASK_STATUSES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="filter-priority" className="form-label">
              Priority
            </label>
            <select
              id="filter-priority"
              className="form-input"
              value={priority}
              onChange={(e) => handleFilterChange('priority', e.target.value)}
            >
              <option value="">All priorities</option>
              {TASK_PRIORITIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="filter-category" className="form-label">
              Category
            </label>
            <input
              id="filter-category"
              type="text"
              className="form-input"
              placeholder="e.g. Development"
              value={category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
            />
          </div>
        </div>

        {hasActiveFilters && (
          <div className="filters-footer">
            <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
              Clear filters
            </button>
          </div>
        )}
      </section>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Task List</h2>
          <span className="panel-meta tabular">{loading ? 'Loading...' : `${tasks.length} tasks`}</span>
        </div>

        {loading && <div className="panel-empty">Loading tasks...</div>}

        {!loading && tasks.length === 0 && (
          <div className="panel-empty">
            {hasActiveFilters
              ? 'No tasks match the selected filters.'
              : 'No tasks available yet. Click "New task" to create one.'}
          </div>
        )}

        {!loading && tasks.length > 0 && (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned To</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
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
                    <td className="cell-muted">{task.assignedToUserName ?? 'Unassigned'}</td>
                    <td className="tabular cell-muted">{formatShortDate(task.dueDate)}</td>
                    <td>
                      <div className="row-actions">
                        <Link to={`/tasks/${task.id}`} className="table-action-link">
                          View
                        </Link>
                        <Link to={`/tasks/${task.id}/edit`} className="table-action-link">
                          Edit
                        </Link>
                      </div>
                    </td>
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
