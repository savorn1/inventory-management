<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useOrderStore } from './store'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import AppTable from '@/components/ui/AppTable.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import type { BadgeVariant } from '@/components/ui/AppBadge'

const store  = useOrderStore()
const auth   = useAuthStore()
const router = useRouter()
const { t }  = useI18n()
const toast  = useToast()

onMounted(() => store.fetchAll(1, 10))

function onSearch(e: Event) {
  store.searchOrders((e.target as HTMLInputElement).value)
}

async function removeOrder(id: number) {
  if (!confirm('Delete this order?')) return
  try {
    await store.remove(id)
    toast.add('Order deleted successfully.')
  } catch {
    toast.add('Failed to delete order. Please try again.', 'error')
  }
}

function statusVariant(status: string): BadgeVariant {
  const map: Record<string, BadgeVariant> = {
    PENDING:   'warning',
    CONFIRMED: 'warning',
    SHIPPED:   'success',
    DELIVERED: 'success',
    CANCELLED: 'danger',
  }
  return map[status] ?? 'warning'
}

function paymentVariant(status: string): BadgeVariant {
  return status === 'PAID' ? 'success' : status === 'PARTIAL' ? 'warning' : 'danger'
}

function fmt(n: number) {
  return Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function onSortOrder(e: Event) {
  store.setSortOrder((e.target as HTMLSelectElement).value as 'asc' | 'desc' | '')
}
</script>

<template>
  <div class="p-4 md:p-7 flex flex-col gap-5">
    <div class="flex flex-wrap items-center gap-3">
      <input
        :value="store.search"
        class="h-9 px-3 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 flex-1 min-w-0 max-w-xs placeholder:text-slate-400"
        :placeholder="t('order.searchPlaceholder')"
        @input="onSearch"
      />
      <select :value="store.sortOrder" class="h-9 px-3 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white" @change="onSortOrder">
        <option value="">{{ t('common.sortDefault') }}</option>
        <option value="asc">{{ t('common.sortAsc') }}</option>
        <option value="desc">{{ t('common.sortDesc') }}</option>
      </select>
      <AppButton v-if="auth.can('ORDER_CREATE')" variant="primary" @click="router.push('/orders/create')">
        + {{ t('order.addTitle') }}
      </AppButton>
    </div>

    <AppTable>
      <template #head>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide w-10">#</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('order.orderNo') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('order.client') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('order.orderDate') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('order.status') }}</th>
        <th class="px-4 py-3 text-right text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('order.total') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('order.paymentStatus') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('common.actions') }}</th>
      </template>
      <template #body>
        <tr v-if="store.loading">
          <td colspan="8" class="text-center text-slate-400 py-12">{{ t('common.loading') }}</td>
        </tr>
        <tr v-else-if="store.items.length === 0">
          <td colspan="8" class="text-center text-slate-400 py-12">{{ t('order.noData') }}</td>
        </tr>
        <tr
          v-for="(item, idx) in store.items"
          :key="item.id"
          class="border-b border-slate-50 hover:bg-slate-50 transition-colors"
        >
          <td class="px-4 py-3 text-slate-400">{{ (store.page - 1) * store.size + idx + 1 }}</td>
          <td class="px-4 py-3 font-mono text-sm font-semibold text-indigo-700">{{ item.orderNo }}</td>
          <td class="px-4 py-3 text-slate-700 font-medium">{{ item.clientName }}</td>
          <td class="px-4 py-3 text-slate-500 whitespace-nowrap">{{ item.orderDate ? item.orderDate.slice(0, 10) : '—' }}</td>
          <td class="px-4 py-3">
            <AppBadge :variant="statusVariant(item.status)">{{ item.status }}</AppBadge>
          </td>
          <td class="px-4 py-3 text-right font-semibold text-slate-800">${{ fmt(item.total) }}</td>
          <td class="px-4 py-3">
            <AppBadge :variant="paymentVariant(item.paymentStatus)">{{ item.paymentStatus }}</AppBadge>
          </td>
          <td class="px-4 py-3">
            <div class="flex gap-2">
              <AppButton v-if="auth.can('ORDER_DELETE')" variant="delete" size="sm" @click="removeOrder(item.id)">
                {{ t('common.delete') }}
              </AppButton>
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
  </div>
</template>
