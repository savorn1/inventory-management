import { http } from './http'
import type { ApiResponse, PageResponse } from './types'

export interface CategoryDTO {
  id: number
  name: string
  description: string
}

export const categoriesApi = {
  getAll: (page = 1, size = 10, name = '', sortOrder = '') => {
    const params = new URLSearchParams({ page: String(page), size: String(size) })
    if (name) params.set('name', name)
    if (sortOrder) { params.set('sortBy', 'id'); params.set('sortOrder', sortOrder) }
    return http.get<PageResponse<CategoryDTO>>(`api/category?${params}`)
  },

  getById: (id: number) =>
    http.get<ApiResponse<CategoryDTO>>(`api/category/${id}`),

  create: (dto: Omit<CategoryDTO, 'id'>) =>
    http.post<ApiResponse<CategoryDTO>>('api/category', dto),

  delete: (id: number) =>
    http.delete<ApiResponse<string>>(`api/category/${id}`),
}
