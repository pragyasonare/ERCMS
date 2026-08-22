import api from './api';
import {
  ApiResponse,
  CreateGrievancePayload,
  Grievance,
  PagedResult,
  PaginationQuery,
  ReviewGrievancePayload,
} from '../types';

export const grievanceService = {
  async getAll(params?: PaginationQuery): Promise<PagedResult<Grievance>> {
    const response = await api.get<ApiResponse<PagedResult<Grievance>>>('/grievances', { params });
    return response.data.data;
  },

  async getMy(params?: PaginationQuery): Promise<PagedResult<Grievance>> {
    const response = await api.get<ApiResponse<PagedResult<Grievance>>>('/grievances/my', { params });
    return response.data.data;
  },

  async getById(id: number): Promise<Grievance> {
    const response = await api.get<ApiResponse<Grievance>>(`/grievances/${id}`);
    return response.data.data;
  },

  async create(payload: CreateGrievancePayload): Promise<Grievance> {
    const response = await api.post<ApiResponse<Grievance>>('/grievances', payload);
    return response.data.data;
  },

  async update(id: number, payload: Partial<CreateGrievancePayload>): Promise<Grievance> {
    const response = await api.put<ApiResponse<Grievance>>(`/grievances/${id}`, payload);
    return response.data.data;
  },

  async review(id: number, payload: ReviewGrievancePayload): Promise<Grievance> {
    const response = await api.put<ApiResponse<Grievance>>(`/grievances/${id}/review`, payload);
    return response.data.data;
  },

  async delete(id: number): Promise<boolean> {
    const response = await api.delete<ApiResponse<boolean>>(`/grievances/${id}`);
    return response.data.data;
  },
};
