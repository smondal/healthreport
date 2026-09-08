const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_BASE_URL) {
  throw new Error('NEXT_PUBLIC_API_URL environment variable is not set. Please check .env.local');
}

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: any;
  headers?: Record<string, string>;
}

class ApiClient {
  private baseURL = `${API_BASE_URL}/api/v1`;

  async request(path: string, options: ApiOptions = {}) {
    const { method = 'GET', body, headers = {} } = options;

    // Get token from auth-store (auth context storage)
    let token = null;
    if (typeof window !== 'undefined') {
      try {
        const authStore = localStorage.getItem('auth-store');
        if (authStore) {
          const parsed = JSON.parse(authStore);
          token = parsed.token;
        }
      } catch (e) {
        console.error('[API] Error parsing auth-store:', e);
      }
    }

    console.log(`[API] ${method} ${path}`, {
      hasToken: !!token,
      tokenLength: token?.length,
      tokenPreview: token ? token.substring(0, 20) + '...' : 'NO TOKEN'
    });

    const finalHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    };

    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    } else {
      console.warn('[API] WARNING: No token found in localStorage!');
    }

    let response = await fetch(`${this.baseURL}${path}`, {
      method,
      headers: finalHeaders,
      body: body ? JSON.stringify(body) : undefined,
    });

    // Handle token refresh on 401
    if (response.status === 401 && token) {
      let refreshToken = null;
      if (typeof window !== 'undefined') {
        try {
          const authStore = localStorage.getItem('auth-store');
          if (authStore) {
            const parsed = JSON.parse(authStore);
            refreshToken = parsed.refreshToken;
          }
        } catch (e) {
          console.error('[API] Error parsing auth-store for refresh:', e);
        }
      }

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
              // Update auth-store with new tokens
              const authStore = localStorage.getItem('auth-store');
              if (authStore) {
                const parsed = JSON.parse(authStore);
                localStorage.setItem('auth-store', JSON.stringify({
                  ...parsed,
                  token: newToken,
                  refreshToken: newRefreshToken
                }));
              }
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
