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
  // Use POST + X-HTTP-Method-Override for compatibility with managed WordPress
  // hosts (Pagely, WP Engine, Kinsta, etc.) that block DELETE at the edge.
  // WordPress's REST stack handles the override header natively.
  const client = getClient();
  const response = await client.post(`${API_BASE}${path}`, null, {
    params,
    headers: { "X-HTTP-Method-Override": "DELETE" },
  });
  return response.data;
}

export async function wpGet(path, params = {}) {
  const client = getClient();
  const response = await client.get(`/wp-json${path}`, { params });
  return response.data;
}

export async function wpPost(path, data = {}) {
  const client = getClient();
  const response = await client.post(`/wp-json${path}`, data);
  return response.data;
}

export async function wpPatch(path, data = {}) {
  const client = getClient();
  const response = await client.patch(`/wp-json${path}`, data);
  return response.data;
}

export async function wpDelete(path, params = {}) {
  // See apiDelete for rationale on POST + X-HTTP-Method-Override.
  const client = getClient();
  const response = await client.post(`/wp-json${path}`, null, {
    params,
    headers: { "X-HTTP-Method-Override": "DELETE" },
  });
  return response.data;
}
