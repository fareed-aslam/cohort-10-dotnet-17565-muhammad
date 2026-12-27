export const TASK_STATUSES = [
  { value: 'Pending', label: 'Pending' },
  { value: 'InProgress', label: 'In Progress' },
  { value: 'Completed', label: 'Completed' },
];

export const TASK_PRIORITIES = [
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
  { value: 'Critical', label: 'Critical' },
];

export const CATEGORY_SUGGESTIONS = [
  'General',
  'Development',
  'Bug',
  'Design',
  'Testing',
  'Documentation',
];

export function formatStatusLabel(status) {
  if (status === 'InProgress') {
    return 'In Progress';
  }
  return status || '—';
}

export function getStatusTagClass(status) {
  if (status === 'Completed') {
    return 'status-tag--success';
  }
  if (status === 'InProgress') {
    return 'status-tag--info';
  }
  return 'status-tag--warning';
}

export function getPriorityTagClass(priority) {
  if (priority === 'Critical') {
    return 'status-tag--danger';
  }
  if (priority === 'High') {
    return 'status-tag--warning';
  }
  if (priority === 'Medium') {
    return 'status-tag--info';
  }
  return 'status-tag--neutral';
}

export function formatShortDate(isoString) {
  if (!isoString) {
    return '—';
  }
  return new Date(isoString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(isoString) {
  if (!isoString) {
    return '—';
  }
  return new Date(isoString).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function toDateInputValue(isoString) {
  if (!isoString) {
    return '';
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
