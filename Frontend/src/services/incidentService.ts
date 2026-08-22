import api from './api';
import {
  ApiResponse,
  CreateIncidentPayload,
  IncidentReport,
  PagedResult,
  PaginationQuery,
  ReviewIncidentPayload,
} from '../types';

export const incidentService = {
  async getAll(params?: PaginationQuery): Promise<PagedResult<IncidentReport>> {
    const response = await api.get<ApiResponse<PagedResult<IncidentReport>>>('/incidents', { params });
    return response.data.data;
  },

  async getMy(params?: PaginationQuery): Promise<PagedResult<IncidentReport>> {
    const response = await api.get<ApiResponse<PagedResult<IncidentReport>>>('/incidents/my', { params });
    return response.data.data;
  },

  async getById(id: number): Promise<IncidentReport> {
    const response = await api.get<ApiResponse<IncidentReport>>(`/incidents/${id}`);
    return response.data.data;
  },

  async create(payload: CreateIncidentPayload): Promise<IncidentReport> {
    const response = await api.post<ApiResponse<IncidentReport>>('/incidents', payload);
    return response.data.data;
  },

  async review(id: number, payload: ReviewIncidentPayload): Promise<IncidentReport> {
    const response = await api.put<ApiResponse<IncidentReport>>(`/incidents/${id}/review`, payload);
    return response.data.data;
  },

  async delete(id: number): Promise<boolean> {
    const response = await api.delete<ApiResponse<boolean>>(`/incidents/${id}`);
    return response.data.data;
  },
};
