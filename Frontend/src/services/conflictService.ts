import api from './api';
import {
  ApiResponse,
  ConflictDeclaration,
  CreateConflictPayload,
  PagedResult,
  PaginationQuery,
  ReviewConflictPayload,
} from '../types';

export const conflictService = {
  async getAll(params?: PaginationQuery): Promise<PagedResult<ConflictDeclaration>> {
    const response = await api.get<ApiResponse<PagedResult<ConflictDeclaration>>>('/conflicts', { params });
    return response.data.data;
  },

  async getMy(params?: PaginationQuery): Promise<PagedResult<ConflictDeclaration>> {
    const response = await api.get<ApiResponse<PagedResult<ConflictDeclaration>>>('/conflicts/my', { params });
    return response.data.data;
  },

  async getById(id: number): Promise<ConflictDeclaration> {
    const response = await api.get<ApiResponse<ConflictDeclaration>>(`/conflicts/${id}`);
    return response.data.data;
  },

  async create(payload: CreateConflictPayload): Promise<ConflictDeclaration> {
    const response = await api.post<ApiResponse<ConflictDeclaration>>('/conflicts', payload);
    return response.data.data;
  },

  async review(id: number, payload: ReviewConflictPayload): Promise<ConflictDeclaration> {
    const response = await api.put<ApiResponse<ConflictDeclaration>>(`/conflicts/${id}/review`, payload);
    return response.data.data;
  },

  async delete(id: number): Promise<boolean> {
    const response = await api.delete<ApiResponse<boolean>>(`/conflicts/${id}`);
    return response.data.data;
  },
};
