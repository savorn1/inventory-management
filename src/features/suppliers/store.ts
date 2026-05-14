import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Supplier } from './types'
import { suppliersApi } from '@/api'

export const useSupplierStore = defineStore('suppliers', () => {
  const items      = ref<Supplier[]>([])
  const loading    = ref(false)
  const page       = ref(1)
  const size       = ref(10)
  const search     = ref('')
  const sortOrder  = ref<'asc' | 'desc' | ''>('')
  const totalCount = ref(0)
  const totalPages = ref(0)
  const hasNext    = ref(false)
  const hasPrev    = ref(false)

  async function fetchAll(p = page.value, s = size.value, q = search.value, so = sortOrder.value) {
    loading.value = true
    page.value   = p
    size.value   = s
    search.value = q
    try {
      const res = await suppliersApi.getAll(p, s, q, so)
      items.value      = res.data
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
  async function searchByName(q: string) { await fetchAll(1, size.value, q) }
  async function setSortOrder(so: 'asc' | 'desc' | '') { sortOrder.value = so; await fetchAll(1, size.value, search.value, so) }

  async function add(payload: Omit<Supplier, 'id'>) {
    await suppliersApi.create(payload)
    await fetchAll(1, size.value, search.value)
  }

  async function update(id: number, payload: Omit<Supplier, 'id'>) {
    const res = await suppliersApi.update(id, payload)
    const idx = items.value.findIndex(i => i.id === id)
    if (idx !== -1) items.value[idx] = res.data
  }

  async function remove(id: number) {
    await suppliersApi.delete(id)
    const remaining  = items.value.filter(i => i.id !== id).length
    const targetPage = remaining === 0 && page.value > 1 ? page.value - 1 : page.value
    await fetchAll(targetPage, size.value, search.value)
  }

  return { items, loading, page, size, search, sortOrder, totalCount, totalPages, hasNext, hasPrev, fetchAll, goToPage, changeSize, searchByName, setSortOrder, add, update, remove }
})
