import api from './api';
import {
  ApiResponse,
  CreateFraudPayload,
  FraudCase,
  PagedResult,
  PaginationQuery,
  ReviewFraudPayload,
} from '../types';

export const fraudService = {
  async getAll(params?: PaginationQuery): Promise<PagedResult<FraudCase>> {
    const response = await api.get<ApiResponse<PagedResult<FraudCase>>>('/fraud', { params });
    return response.data.data;
  },

  async getMy(params?: PaginationQuery): Promise<PagedResult<FraudCase>> {
    const response = await api.get<ApiResponse<PagedResult<FraudCase>>>('/fraud/my', { params });
    return response.data.data;
  },

  async getById(id: number): Promise<FraudCase> {
    const response = await api.get<ApiResponse<FraudCase>>(`/fraud/${id}`);
    return response.data.data;
  },

  async create(payload: CreateFraudPayload): Promise<FraudCase> {
    const response = await api.post<ApiResponse<FraudCase>>('/fraud', payload);
    return response.data.data;
  },

  async review(id: number, payload: ReviewFraudPayload): Promise<FraudCase> {
    const response = await api.put<ApiResponse<FraudCase>>(`/fraud/${id}/review`, payload);
    return response.data.data;
  },

  async delete(id: number): Promise<boolean> {
    const response = await api.delete<ApiResponse<boolean>>(`/fraud/${id}`);
    return response.data.data;
  },
};
