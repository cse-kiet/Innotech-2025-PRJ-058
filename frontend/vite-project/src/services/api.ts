import type { Report, SocialPost, ApiResponse } from '../types';

const API_BASE_URL = 'http://127.0.0.1:8000';

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  async submitReport(report: Partial<Report>): Promise<ApiResponse<Report>> {
    return this.request<ApiResponse<Report>>('/api/report', {
      method: 'POST',
      body: JSON.stringify(report),
    });
  }

  async getReports(): Promise<Report[]> {
    return this.request<Report[]>('/api/reports');
  }

  async getSocialPosts(): Promise<SocialPost[]> {
    return this.request<SocialPost[]>('/api/social');
  }

  async fetchSocialPosts(query: string = 'flood'): Promise<ApiResponse<SocialPost>> {
    return this.request<ApiResponse<SocialPost>>(`/api/social/fetch?query=${encodeURIComponent(query)}`);
  }

  async checkHealth(): Promise<{ message: string }> {
    return this.request<{ message: string }>('/');
  }
}

export const apiService = new ApiService();