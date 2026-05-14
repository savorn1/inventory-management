import { http } from './http'
import type { ApiResponse, PageResponse } from './types'

export interface BrandDTO {
  id: number
  name: string
}

export const brandsApi = {
  getAll: (page = 1, size = 10, name = '', sortOrder = '') => {
    const params = new URLSearchParams({ page: String(page), size: String(size) })
    if (name) params.set('name', name)
    if (sortOrder) { params.set('sortBy', 'id'); params.set('sortOrder', sortOrder) }
    return http.get<PageResponse<BrandDTO>>(`api/brand?${params}`)
  },

  getById: (id: number) =>
    http.get<ApiResponse<BrandDTO>>(`api/brand/${id}`),

  create: (dto: Omit<BrandDTO, 'id'>) =>
    http.post<ApiResponse<BrandDTO>>('api/brand', dto),

  delete: (id: number) =>
    http.delete<ApiResponse<string>>(`api/brand/${id}`),
}
