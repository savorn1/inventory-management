import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Product } from './types'
import { productsApi } from '@/api'
import type { CreateProductDTO } from '@/api'

export const useProductStore = defineStore('products', () => {
  const items      = ref<Product[]>([])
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
      const res = await productsApi.getAll(p, s, q)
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

  async function add(payload: CreateProductDTO) {
    await productsApi.create(payload)
    await fetchAll(1, size.value)
  }

  async function update(id: number, payload: CreateProductDTO) {
    await productsApi.update(id, payload)
    await fetchAll(page.value, size.value)
  }

  async function remove(id: number) {
    await productsApi.delete(id)
    const remaining  = items.value.filter(i => i.id !== id).length
    const targetPage = remaining === 0 && page.value > 1 ? page.value - 1 : page.value
    await fetchAll(targetPage)
  }

  return { items, loading, page, size, totalCount, totalPages, hasNext, hasPrev, search, fetchAll, goToPage, changeSize, searchByName, add, update, remove }
})
