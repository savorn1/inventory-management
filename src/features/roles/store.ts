import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Role, Permission } from './types'
import { rolesApi, permissionsApi } from '@/api/roles.api'

export const useRoleStore = defineStore('roles', () => {
  const items      = ref<Role[]>([])
  const loading    = ref(false)
  const page       = ref(1)
  const size       = ref(10)
  const search     = ref('')
  const sortOrder  = ref<'asc' | 'desc' | ''>('')
  const totalCount = ref(0)
  const totalPages = ref(0)
  const hasNext    = ref(false)
  const hasPrev    = ref(false)

  const allPermissions    = ref<Permission[]>([])
  const permissionsLoaded = ref(false)

  async function fetchAll(p = page.value, s = size.value, q = search.value, so = sortOrder.value) {
    loading.value = true
    page.value = p
    size.value = s
    try {
      const res = await rolesApi.getAll(p, s, q, so)
      items.value      = res.data
      totalCount.value = res.metadata.totalCount
      totalPages.value = res.metadata.totalPage
      hasNext.value    = res.metadata.hasNext
      hasPrev.value    = res.metadata.hasPrev
    } finally {
      loading.value = false
    }
  }

  async function fetchAllPermissions() {
    if (permissionsLoaded.value) return
    const res = await permissionsApi.getAll()
    allPermissions.value = res.data
    permissionsLoaded.value = true
  }

  async function goToPage(p: number) { await fetchAll(p) }
  async function changeSize(s: number) { await fetchAll(1, s) }
  async function searchByName(q: string) { search.value = q; await fetchAll(1, size.value, q) }
  async function setSortOrder(so: 'asc' | 'desc' | '') { sortOrder.value = so; await fetchAll(1, size.value, search.value, so) }

  async function add(dto: import('./types').CreateRoleDTO) {
    await rolesApi.create(dto)
    await fetchAll(1, size.value, search.value)
  }

  async function update(id: number, dto: import('./types').CreateRoleDTO) {
    await rolesApi.update(id, dto)
    await fetchAll(page.value, size.value, search.value)
  }

  async function remove(id: number) {
    await rolesApi.delete(id)
    const remaining  = items.value.filter(i => i.id !== id).length
    const targetPage = remaining === 0 && page.value > 1 ? page.value - 1 : page.value
    await fetchAll(targetPage, size.value, search.value)
  }

  return {
    items, loading, page, size, search, sortOrder, totalCount, totalPages, hasNext, hasPrev,
    allPermissions, permissionsLoaded,
    fetchAll, fetchAllPermissions, goToPage, changeSize, searchByName, setSortOrder, add, update, remove,
  }
})
