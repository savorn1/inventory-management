import { defineStore } from 'pinia'
import { ref } from 'vue'
import { ordersApi } from '@/api'
import type { OrderDTO, CreateOrderDTO } from '@/api/orders.api'

export const useOrderStore = defineStore('orders', () => {
  const items      = ref<OrderDTO[]>([])
  const loading    = ref(false)
  const page       = ref(1)
  const size       = ref(10)
  const totalCount = ref(0)
  const totalPages = ref(0)
  const hasNext    = ref(false)
  const hasPrev    = ref(false)
  const search     = ref('')
  const sortOrder  = ref<'asc' | 'desc' | ''>('')

  async function fetchAll(p = page.value, s = size.value, q = search.value, so = sortOrder.value) {
    loading.value = true
    page.value = p
    size.value = s
    try {
      const res = await ordersApi.getAll(p, s, q, so)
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
  async function searchOrders(q: string) { search.value = q; await fetchAll(1, size.value, q) }
  async function setSortOrder(so: 'asc' | 'desc' | '') { sortOrder.value = so; await fetchAll(1, size.value, search.value, so) }

  async function add(payload: CreateOrderDTO) {
    const res = await ordersApi.create(payload)
    await fetchAll(1, size.value)
    return res.data
  }

  async function remove(id: number) {
    await ordersApi.delete(id)
    const remaining  = items.value.filter(i => i.id !== id).length
    const targetPage = remaining === 0 && page.value > 1 ? page.value - 1 : page.value
    await fetchAll(targetPage)
  }

  return { items, loading, page, size, totalCount, totalPages, hasNext, hasPrev, search, sortOrder, fetchAll, goToPage, changeSize, searchOrders, setSortOrder, add, remove }
})
