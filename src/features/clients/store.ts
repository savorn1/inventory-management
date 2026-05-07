import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Client } from './types'
import { clientsApi } from '@/api'

export const useClientStore = defineStore('clients', () => {
  const items      = ref<Client[]>([])
  const loading    = ref(false)
  const page       = ref(1)
  const size       = ref(10)
  const totalCount = ref(0)
  const totalPages = ref(0)
  const hasNext    = ref(false)
  const hasPrev    = ref(false)

  const search = ref('')

  async function fetchAll(p = page.value, s = size.value, q = search.value) {
    loading.value = true
    page.value = p
    size.value = s
    try {
      const res = await clientsApi.getAll(p, s, q)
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
  async function searchByName(q: string) { search.value = q; await fetchAll(1, size.value, q) }

  async function add(payload: Omit<Client, 'id'>) {
    await clientsApi.create(payload)
    await fetchAll(1, size.value)
  }

  async function update(id: number, payload: Omit<Client, 'id'>) {
    const res = await clientsApi.update(id, { id, ...payload })
    const idx = items.value.findIndex(i => i.id === id)
    if (idx !== -1) items.value[idx] = res.data
  }

  async function remove(id: number) {
    await clientsApi.delete(id)
    const remaining  = items.value.filter(i => i.id !== id).length
    const targetPage = remaining === 0 && page.value > 1 ? page.value - 1 : page.value
    await fetchAll(targetPage)
  }

  return { items, loading, page, size, totalCount, totalPages, hasNext, hasPrev, search, fetchAll, goToPage, changeSize, searchByName, add, update, remove }
})
