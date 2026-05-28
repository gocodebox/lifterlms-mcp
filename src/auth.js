import axios from "axios";

let client = null;

export function initializeApiClient() {
  const wpUrl = process.env.WP_URL;
  const wpUser = process.env.WP_APP_USER;
  const wpPassword = process.env.WP_APP_PASSWORD;

  if (!wpUrl) {
    throw new Error("WP_URL environment variable is required");
  }

  const baseURL = wpUrl.replace(/\/+$/, "");

  if (baseURL.startsWith("http://") && !baseURL.startsWith("http://localhost") && !baseURL.startsWith("http://127.")) {
    console.error(
      `Warning: WP_URL is using plain HTTP (${baseURL}). Application Password credentials will be sent in plaintext. Use https:// in production.`
    );
  }

  const config = {
    baseURL,
    headers: { "Content-Type": "application/json" },
    timeout: 30000,
  };

  if (wpUser && wpPassword) {
    config.auth = { username: wpUser, password: wpPassword };
  }

  client = axios.create(config);

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response) {
        const { status, data } = error.response;
        const code = data?.code || "unknown";
        const message = data?.message || error.message;

        if (status === 401) {
          throw new Error(
            `Authentication failed (${code}): ${message}. Check WP_APP_USER and WP_APP_PASSWORD.`
          );
        }
        if (status === 403) {
          throw new Error(
            `Permission denied (${code}): ${message}. The application password may lack required capabilities.`
          );
        }
        if (status === 404) {
          throw new Error(`Not found (${code}): ${message}`);
        }
        throw new Error(`API error ${status} (${code}): ${message}`);
      }
      throw new Error(`Network error: ${error.message}`);
    }
  );

  return client;
}

export function getClient() {
  if (!client) {
    throw new Error("API client not initialized. Call initializeApiClient() first.");
  }
  return client;
}
