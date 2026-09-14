import axios, { AxiosInstance } from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

class APIClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_URL}/api/v1`,
      timeout: 30000,
    });

    // Add token to requests
    this.client.interceptors.request.use(
      async (config) => {
        const token = await this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );
  }

  private async getToken(): Promise<string | null> {
    if (this.token) return this.token;
    try {
      this.token = await SecureStore.getItemAsync('auth_token');
      return this.token;
    } catch {
      return null;
    }
  }

  async setToken(token: string) {
    this.token = token;
    await SecureStore.setItemAsync('auth_token', token);
  }

  async clearToken() {
    this.token = null;
    await SecureStore.deleteItemAsync('auth_token');
  }

  // Upload report with file
  async uploadReport(file: {
    uri: string;
    name: string;
    type: string;
  }): Promise<any> {
    try {
      const formData = new FormData();
      formData.append('report[file]', {
        uri: file.uri,
        name: file.name,
        type: file.type,
      } as any);

      const response = await this.client.post('/reports', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.error || 'Failed to upload report'
      );
    }
  }

  // Get user reports
  async getReports(page: number = 1): Promise<any> {
    try {
      const response = await this.client.get('/reports', {
        params: { page, per_page: 10 },
      });
      return response.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.error || 'Failed to fetch reports'
      );
    }
  }

  // Get single report with analysis
  async getReport(id: string): Promise<any> {
    try {
      const response = await this.client.get(`/reports/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.error || 'Failed to fetch report'
      );
    }
  }

  // Get report status
  async getReportStatus(id: string): Promise<any> {
    try {
      const response = await this.client.get(`/reports/${id}/status`);
      return response.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.error || 'Failed to fetch status'
      );
    }
  }

  // Login
  async login(email: string, password: string): Promise<any> {
    try {
      const response = await this.client.post('/auth/login', {
        email,
        password,
      });
      if (response.data.token) {
        await this.setToken(response.data.token);
      }
      return response.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || 'Login failed'
      );
    }
  }

  // Signup
  async signup(data: any): Promise<any> {
    try {
      const response = await this.client.post('/auth/signup', data);
      if (response.data.token) {
        await this.setToken(response.data.token);
      }
      return response.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || 'Signup failed'
      );
    }
  }
}

export const apiClient = new APIClient();
