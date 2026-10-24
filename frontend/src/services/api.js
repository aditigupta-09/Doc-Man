const API_URL = "http://127.0.0.1:5000";

export const request = async (endpoint, options = {}) => {
  const url = `${API_URL}${endpoint}`;
  
  // Conditionally set Content-Type (don't set it for FormData uploads)
  const headers = {
    ...options.headers,
  };
  
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "API request failed");
  }
  return data;
};

export default API_URL;
