<script setup lang="ts">
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCrud } from '@/composables/useCrud'
import { useProductStore } from './store'
import { useAuthStore } from '@/stores/auth'
import { useCategoryStore } from '@/features/categories/store'
import { useBrandStore } from '@/features/brands/store'
import AppModal from '@/components/ui/AppModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppTable from '@/components/ui/AppTable.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import { formatCurrency } from '@/utils/format'
import type { CreateProductDTO } from '@/api'

const store = useProductStore()
const auth = useAuthStore()
const categoryStore = useCategoryStore()
const brandStore = useBrandStore()
const { t } = useI18n()

onMounted(async () => {
  await Promise.all([store.fetchAll(1, 10), categoryStore.fetchAll(1, 100), brandStore.fetchAll(1, 100)])
})

const { showModal, editingId, form, saving, openAdd, openEdit, save, remove } = useCrud({
  getItems: () => store.items,
  add: store.add,
  update: store.update,
  remove: store.remove,
  defaultForm: (): CreateProductDTO => ({ name: '', description: '', categoryId: null, brandId: null, price: 0 }),
  toForm: item => ({ name: item.name, description: item.description, categoryId: item.categoryId, brandId: item.brandId, price: item.price }),
  matches: (item, q) => item.name.toLowerCase().includes(q) || item.categoryName.toLowerCase().includes(q),
  label: 'product',
})

function onSearch(e: Event) {
  store.searchByName((e.target as HTMLInputElement).value)
}

function onSortOrder(e: Event) {
  store.setSortOrder((e.target as HTMLSelectElement).value as 'asc' | 'desc' | '')
}
</script>

<template>
  <div class="p-4 md:p-7 flex flex-col gap-5">
    <div class="flex flex-wrap items-center gap-3">
      <input :value="store.search" class="h-9 px-3 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 flex-1 min-w-0 max-w-xs placeholder:text-slate-400" :placeholder="t('product.searchPlaceholder')" @input="onSearch" />
      <select :value="store.sortOrder" class="h-9 px-3 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white" @change="onSortOrder">
        <option value="">{{ t('common.sortDefault') }}</option>
        <option value="asc">{{ t('common.sortAsc') }}</option>
        <option value="desc">{{ t('common.sortDesc') }}</option>
      </select>
      <AppButton v-if="auth.can('PRODUCT_CREATE')" variant="primary" @click="openAdd">+ {{ t('product.addTitle') }}</AppButton>
    </div>

    <AppTable>
      <template #head>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide w-10">#</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('product.name') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('product.description') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('product.category') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('product.brand') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('product.price') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('common.actions') }}</th>
      </template>
      <template #body>
        <tr v-if="store.loading">
          <td colspan="7" class="text-center text-slate-400 py-12">{{ t('common.loading') }}</td>
        </tr>
        <tr v-else-if="store.items.length === 0">
          <td colspan="7" class="text-center text-slate-400 py-12">{{ t('product.noData') }}</td>
        </tr>
        <tr v-for="(item, idx) in store.items" :key="item.id" class="border-b border-slate-50 hover:bg-slate-50 transition-colors">
          <td class="px-4 py-3 text-slate-400">{{ (store.page - 1) * store.size + idx + 1 }}</td>
          <td class="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">{{ item.name }}</td>
          <td class="px-4 py-3 text-slate-500 max-w-xs truncate">{{ item.description || '—' }}</td>
          <td class="px-4 py-3 text-slate-500 whitespace-nowrap">{{ item.categoryName || '—' }}</td>
          <td class="px-4 py-3 text-slate-500 whitespace-nowrap">{{ item.brandName || '—' }}</td>
          <td class="px-4 py-3 text-slate-700 font-medium whitespace-nowrap">{{ formatCurrency(item.price) }}</td>
          <td class="px-4 py-3">
            <div class="flex gap-2">
              <AppButton v-if="auth.can('PRODUCT_UPDATE')" variant="edit" size="sm" @click="openEdit(item)">{{ t('common.edit') }}</AppButton>
              <AppButton v-if="auth.can('PRODUCT_DELETE')" variant="delete" size="sm" @click="remove(item.id)">{{ t('common.delete') }}</AppButton>
            </div>
          </td>
        </tr>
      </template>
    </AppTable>

    <AppPagination
      :page="store.page"
      :total-pages="store.totalPages"
      :total-count="store.totalCount"
      :size="store.size"
      :loading="store.loading"
      @change="store.goToPage"
      @size-change="store.changeSize"
    />

    <AppModal :show="showModal" :title="editingId ? t('product.editTitle') : t('product.addTitle')" @close="showModal = false">
      <form class="flex flex-col gap-4" @submit.prevent="save">
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-600">{{ t('product.name') }} *</label>
          <input v-model="form.name" class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500" :placeholder="t('product.namePlaceholder')" required />
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-600">{{ t('product.description') }}</label>
          <textarea v-model="form.description" class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 resize-y font-sans" :placeholder="t('product.descriptionPlaceholder')" rows="2" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-slate-600">{{ t('product.category') }}</label>
            <select v-model="form.categoryId" class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white">
              <option :value="null">{{ t('common.none') }}</option>
              <option v-for="c in categoryStore.items" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-slate-600">{{ t('product.brand') }}</label>
            <select v-model="form.brandId" class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white">
              <option :value="null">{{ t('common.none') }}</option>
              <option v-for="b in brandStore.items" :key="b.id" :value="b.id">{{ b.name }}</option>
            </select>
          </div>
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-600">{{ t('product.price') }}</label>
          <input v-model.number="form.price" class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500" type="number" min="0" step="0.01" :placeholder="t('product.pricePlaceholder')" />
        </div>
        <div class="flex justify-end gap-2 mt-1">
          <AppButton variant="cancel" @click="showModal = false">{{ t('common.cancel') }}</AppButton>
          <AppButton variant="primary" type="submit" :disabled="saving">{{ saving ? t('common.saving') : (editingId ? t('common.update') : t('common.add')) }}</AppButton>
        </div>
      </form>
    </AppModal>
  </div>
</template>
