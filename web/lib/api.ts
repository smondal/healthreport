const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: any;
  headers?: Record<string, string>;
}

class ApiClient {
  private baseURL = `${API_BASE_URL}/api/v1`;

  async request(path: string, options: ApiOptions = {}) {
    const { method = 'GET', body, headers = {} } = options;

    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const finalHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    };

    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }

    let response = await fetch(`${this.baseURL}${path}`, {
      method,
      headers: finalHeaders,
      body: body ? JSON.stringify(body) : undefined,
    });

    // Handle token refresh on 401
    if (response.status === 401 && token) {
      const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refresh_token') : null;
      if (refreshToken) {
        try {
          const refreshResponse = await fetch(`${this.baseURL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ auth: { refresh_token: refreshToken } }),
          });

          if (refreshResponse.ok) {
            const { token: newToken, refresh_token: newRefreshToken } = await refreshResponse.json();
            if (typeof window !== 'undefined') {
              localStorage.setItem('token', newToken);
              localStorage.setItem('refresh_token', newRefreshToken);
            }

            finalHeaders.Authorization = `Bearer ${newToken}`;
            response = await fetch(`${this.baseURL}${path}`, {
              method,
              headers: finalHeaders,
              body: body ? JSON.stringify(body) : undefined,
            });
          }
        } catch (error) {
          // Refresh failed, redirect to login
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            localStorage.removeItem('refresh_token');
            window.location.href = '/login';
          }
        }
      }
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw error;
    }

    return response.json();
  }

  get(path: string) {
    return this.request(path, { method: 'GET' });
  }

  post(path: string, body: any) {
    return this.request(path, { method: 'POST', body });
  }

  patch(path: string, body: any) {
    return this.request(path, { method: 'PATCH', body });
  }

  delete(path: string) {
    return this.request(path, { method: 'DELETE' });
  }
}

const apiClient = new ApiClient();
export default apiClient;
