import api from './api';
import {
  ApiResponse,
  CreateVendorPayload,
  PagedResult,
  PaginationQuery,
  ReviewVendorPayload,
  UpdateVendorPayload,
  Vendor,
} from '../types';

export const vendorService = {
  async getAll(params?: PaginationQuery): Promise<PagedResult<Vendor>> {
    const response = await api.get<ApiResponse<PagedResult<Vendor>>>('/vendors', { params });
    return response.data.data;
  },

  async getById(id: number): Promise<Vendor> {
    const response = await api.get<ApiResponse<Vendor>>(`/vendors/${id}`);
    return response.data.data;
  },

  async create(payload: CreateVendorPayload): Promise<Vendor> {
    const response = await api.post<ApiResponse<Vendor>>('/vendors', payload);
    return response.data.data;
  },

  async update(id: number, payload: UpdateVendorPayload): Promise<Vendor> {
    const response = await api.put<ApiResponse<Vendor>>(`/vendors/${id}`, payload);
    return response.data.data;
  },

  async review(id: number, payload: ReviewVendorPayload): Promise<Vendor> {
    const response = await api.put<ApiResponse<Vendor>>(`/vendors/${id}/review`, payload);
    return response.data.data;
  },

  async delete(id: number): Promise<boolean> {
    const response = await api.delete<ApiResponse<boolean>>(`/vendors/${id}`);
    return response.data.data;
  },
};
