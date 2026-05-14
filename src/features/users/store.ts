import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { SysUser } from './types'
import { usersApi } from '@/api/users.api'

export const useUserStore = defineStore('users', () => {
  const items        = ref<SysUser[]>([])
  const loading      = ref(false)
  const page         = ref(1)
  const size         = ref(10)
  const search       = ref('')
  const statusFilter = ref('')
  const sortOrder    = ref<'asc' | 'desc' | ''>('')
  const totalCount   = ref(0)
  const totalPages   = ref(0)
  const hasNext      = ref(false)
  const hasPrev      = ref(false)

  async function fetchAll(p = page.value, s = size.value, q = search.value, st = statusFilter.value, so = sortOrder.value) {
    loading.value = true
    page.value = p
    size.value = s
    try {
      const res = await usersApi.getAll(p, s, q, st, so)
      items.value      = res.data.map(u => ({ ...u, roleIds: u.roleIds ?? [] }))
      totalCount.value = res.metadata.totalCount
      totalPages.value = res.metadata.totalPage
      hasNext.value    = res.metadata.hasNext
      hasPrev.value    = res.metadata.hasPrev
    } finally {
      loading.value = false
    }
  }

  async function goToPage(p: number) { await fetchAll(p) }
  async function changeSize(s: number) { await fetchAll(1, s) }
  async function searchByName(q: string) { search.value = q; await fetchAll(1, size.value, q, statusFilter.value) }
  async function filterByStatus(st: string) { statusFilter.value = st; await fetchAll(1, size.value, search.value, st) }
  async function setSortOrder(so: 'asc' | 'desc' | '') { sortOrder.value = so; await fetchAll(1, size.value, search.value, statusFilter.value, so) }

  async function add(payload: { name: string; password: string; status: string }) {
    const res = await usersApi.create(payload)
    await fetchAll(1, size.value, search.value, statusFilter.value)
    return res.data
  }

  async function update(id: number, payload: { name: string; password?: string; status: string; roleIds?: number[] }) {
    const { roleIds, ...userPayload } = payload
    await usersApi.update(id, userPayload)
    if (roleIds !== undefined) {
      await usersApi.assignRoles(id, roleIds)
    }
    await fetchAll(page.value, size.value, search.value, statusFilter.value)
  }

  async function getById(id: number) {
    return usersApi.getById(id)
  }

  async function remove(id: number) {
    await usersApi.delete(id)
    const remaining  = items.value.filter(i => i.id !== id).length
    const targetPage = remaining === 0 && page.value > 1 ? page.value - 1 : page.value
    await fetchAll(targetPage, size.value, search.value, statusFilter.value)
  }

  return {
    items, loading, page, size, search, statusFilter, sortOrder,
    totalCount, totalPages, hasNext, hasPrev,
    fetchAll, goToPage, changeSize, searchByName, filterByStatus, setSortOrder,
    add, update, remove, getById,
  }
})
