import { getClient } from "../auth.js";

const API_BASE = "/wp-json/llms/v1";

export async function apiGet(path, params = {}) {
  const client = getClient();
  const response = await client.get(`${API_BASE}${path}`, { params });
  return response.data;
}

export async function apiPost(path, data = {}) {
  const client = getClient();
  const response = await client.post(`${API_BASE}${path}`, data);
  return response.data;
}

export async function apiPatch(path, data = {}) {
  const client = getClient();
  const response = await client.patch(`${API_BASE}${path}`, data);
  return response.data;
}

export async function apiDelete(path, params = {}) {
  const client = getClient();
  const response = await client.delete(`${API_BASE}${path}`, { params });
  return response.data;
}

export async function wpGet(path, params = {}) {
  const client = getClient();
  const response = await client.get(`/wp-json${path}`, { params });
  return response.data;
}
