const API_BASE = "/api/admin";

export async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
  
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  // Only set application/json if not sending FormData
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && typeof window !== "undefined") {
    // Token expired or invalid
    localStorage.removeItem("admin_token");
    window.location.href = "/";
  }

  if (!response.ok) {
    let errorText = "";
    try {
      errorText = await response.text();
    } catch (e) {}
    
    let detail = "";
    try {
      const parsed = JSON.parse(errorText);
      detail = parsed.detail || "";
    } catch (e) {}

    throw new Error(detail || `API Error: ${response.status} ${response.statusText} for ${endpoint}. Raw: ${errorText.substring(0, 100)}`);
  }

  return response.json();
}
