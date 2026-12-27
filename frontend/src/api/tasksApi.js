import apiClient from './client';

export async function getTasks(filters = {}) {
  const params = {};

  if (filters.status) params.status = filters.status;
  if (filters.priority) params.priority = filters.priority;
  if (filters.category?.trim()) params.category = filters.category.trim();
  if (filters.search?.trim()) params.search = filters.search.trim();
  if (filters.assignedToUserId) params.assignedToUserId = filters.assignedToUserId;
  if (filters.dueAfter) params.dueAfter = filters.dueAfter;
  if (filters.dueBefore) params.dueBefore = filters.dueBefore;

  const response = await apiClient.get('/tasks', { params });
  return response.data;
}

export async function getTaskSummary() {
  const response = await apiClient.get('/tasks/summary');
  return response.data;
}

export async function getTaskById(taskId) {
  const response = await apiClient.get(`/tasks/${taskId}`);
  return response.data;
}

export async function createTask(payload) {
  const response = await apiClient.post('/tasks', payload);
  return response.data;
}

export async function updateTask(taskId, payload) {
  const response = await apiClient.put(`/tasks/${taskId}`, payload);
  return response.data;
}

export async function deleteTask(taskId) {
  await apiClient.delete(`/tasks/${taskId}`);
}
