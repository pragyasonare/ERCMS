import api from './api';
import { ApiResponse, AuthResponse, DemoUser, UserProfile } from '../types';

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', { email, password });
    return response.data.data;
  },

  async getMe(): Promise<UserProfile> {
    const response = await api.get<ApiResponse<UserProfile>>('/auth/me');
    return response.data.data;
  },

  async getDemoUsers(): Promise<DemoUser[]> {
    const response = await api.get<ApiResponse<DemoUser[]>>('/auth/demo-users');
    return response.data.data;
  },
};
