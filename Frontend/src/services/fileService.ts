import api from './api';
import { ApiResponse } from '../types';

export interface FileUploadResult {
  fileName: string;
  originalName: string;
  size: number;
  url: string;
}

export const fileService = {
  async upload(file: File): Promise<FileUploadResult> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<ApiResponse<FileUploadResult>>('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data;
  },

  getFileUrl(fileName: string | null | undefined): string {
    if (!fileName) return '';
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return `${baseUrl}/files/${encodeURIComponent(fileName)}`;
  },
};
