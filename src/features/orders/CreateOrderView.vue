<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useOrderStore } from './store'
import { clientsApi } from '@/api'
import { productsApi } from '@/api'
import type { ClientDTO } from '@/api/clients.api'
import type { ProductDTO } from '@/api/products.api'
import type { OrderDetail } from './types'
import AppButton from '@/components/ui/AppButton.vue'

const store  = useOrderStore()
const router = useRouter()
const { t }  = useI18n()

const saving   = ref(false)
const clients  = ref<ClientDTO[]>([])
const products = ref<ProductDTO[]>([])

const form = ref({
  clientId:      0,
  orderDate:     new Date().toISOString().slice(0, 10),
  status:        'PENDING',
  discount:      0,
  tax:           0,
  remark:        '',
})

const details = ref<OrderDetail[]>([])

const subtotal = computed(() =>
  details.value.reduce((s, d) => s + d.total, 0)
)

const total = computed(() =>
  subtotal.value - Number(form.value.discount) + Number(form.value.tax)
)

onMounted(async () => {
  const [c, p] = await Promise.all([
    clientsApi.getAll(1, 500),
    productsApi.getAll(1, 500),
  ])
  clients.value  = c.data
  products.value = p.data
})

function addLine() {
  details.value.push({
    productId:   0,
    productName: '',
    qty:         1,
    price:       0,
    discount:    0,
    total:       0,
  })
}

function removeLine(idx: number) {
  details.value.splice(idx, 1)
}

function onProductChange(idx: number) {
  const line = details.value[idx]
  const prod = products.value.find(p => p.id === Number(line.productId))
  if (prod) {
    line.productName = prod.name
    line.price       = prod.price
    recalcLine(idx)
  }
}

function recalcLine(idx: number) {
  const d  = details.value[idx]
  d.total  = Math.max(0, d.qty * d.price - Number(d.discount))
}

async function submit() {
  if (!form.value.clientId) return alert(t('order.clientRequired'))
  if (details.value.length === 0) return alert(t('order.detailsRequired'))
  if (details.value.some(d => !d.productId)) return alert(t('order.productRequired'))

  saving.value = true
  try {
    await store.add({
      clientId:  Number(form.value.clientId),
      orderDate: form.value.orderDate,
      status:    form.value.status,
      discount:  Number(form.value.discount),
      tax:       Number(form.value.tax),
      remark:    form.value.remark,
      details:   details.value.map(d => ({
        productId: Number(d.productId),
        qty:       Number(d.qty),
        price:     Number(d.price),
        discount:  Number(d.discount),
        total:     Number(d.total),
      })),
    })
    router.push('/orders')
  } finally {
    saving.value = false
  }
}

function fmt(n: number) {
  return Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
</script>

<template>
  <div class="p-4 md:p-7 max-w-5xl mx-auto flex flex-col gap-6">
    <!-- Header -->
    <div class="flex items-center gap-3">
      <button
        class="text-slate-400 hover:text-slate-700 transition-colors p-1 rounded-lg bg-transparent border-0 cursor-pointer"
        @click="router.push('/orders')"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <h1 class="text-xl font-bold text-slate-800">{{ t('order.addTitle') }}</h1>
    </div>

    <form class="flex flex-col gap-5" @submit.prevent="submit">
      <!-- Order Info Card -->
      <div class="bg-white border border-slate-100 rounded-xl shadow-sm p-5 flex flex-col gap-4">
        <h2 class="text-sm font-bold text-slate-600 uppercase tracking-wide">{{ t('order.orderInfo') }}</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <!-- Client -->
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-slate-600">{{ t('order.client') }} *</label>
            <select
              v-model="form.clientId"
              class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white"
              required
            >
              <option value="0" disabled>{{ t('common.select') }}</option>
              <option v-for="c in clients" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>

          <!-- Order Date -->
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-slate-600">{{ t('order.orderDate') }}</label>
            <input
              v-model="form.orderDate"
              type="date"
              class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <!-- Status -->
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-slate-600">{{ t('order.status') }}</label>
            <select
              v-model="form.status"
              class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white"
            >
              <option value="PENDING">PENDING</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="SHIPPED">SHIPPED</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
        </div>

        <!-- Remark -->
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-600">{{ t('order.remark') }}</label>
          <textarea
            v-model="form.remark"
            class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 resize-y font-sans"
            :placeholder="t('order.remarkPlaceholder')"
            rows="2"
          />
        </div>
      </div>

      <!-- Order Details Card -->
      <div class="bg-white border border-slate-100 rounded-xl shadow-sm p-5 flex flex-col gap-4">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-bold text-slate-600 uppercase tracking-wide">{{ t('order.details') }}</h2>
          <AppButton type="button" variant="primary" size="sm" @click="addLine">
            + {{ t('order.addLine') }}
          </AppButton>
        </div>

        <div v-if="details.length === 0" class="text-center text-slate-400 py-8 text-sm">
          {{ t('order.noLines') }}
        </div>

        <!-- Detail lines table -->
        <div v-else class="overflow-x-auto -mx-1">
          <table class="w-full text-sm border-collapse">
            <thead>
              <tr class="border-b border-slate-100">
                <th class="px-2 py-2 text-left text-xs font-bold text-slate-500 uppercase tracking-wide min-w-[180px]">{{ t('order.product') }}</th>
                <th class="px-2 py-2 text-left text-xs font-bold text-slate-500 uppercase tracking-wide w-20">{{ t('order.qty') }}</th>
                <th class="px-2 py-2 text-left text-xs font-bold text-slate-500 uppercase tracking-wide w-28">{{ t('order.price') }}</th>
                <th class="px-2 py-2 text-left text-xs font-bold text-slate-500 uppercase tracking-wide w-28">{{ t('order.lineDiscount') }}</th>
                <th class="px-2 py-2 text-right text-xs font-bold text-slate-500 uppercase tracking-wide w-28">{{ t('order.lineTotal') }}</th>
                <th class="px-2 py-2 w-10"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(line, idx) in details" :key="idx" class="border-b border-slate-50">
                <!-- Product -->
                <td class="px-2 py-2">
                  <select
                    v-model="line.productId"
                    class="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white"
                    @change="onProductChange(idx)"
                  >
                    <option :value="0" disabled>{{ t('common.select') }}</option>
                    <option v-for="p in products" :key="p.id" :value="p.id">{{ p.name }}</option>
                  </select>
                </td>
                <!-- Qty -->
                <td class="px-2 py-2">
                  <input
                    v-model.number="line.qty"
                    type="number"
                    min="1"
                    class="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 text-right"
                    @input="recalcLine(idx)"
                  />
                </td>
                <!-- Price -->
                <td class="px-2 py-2">
                  <input
                    v-model.number="line.price"
                    type="number"
                    min="0"
                    step="0.01"
                    class="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 text-right"
                    @input="recalcLine(idx)"
                  />
                </td>
                <!-- Discount -->
                <td class="px-2 py-2">
                  <input
                    v-model.number="line.discount"
                    type="number"
                    min="0"
                    step="0.01"
                    class="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 text-right"
                    @input="recalcLine(idx)"
                  />
                </td>
                <!-- Line total -->
                <td class="px-2 py-2 text-right font-semibold text-slate-700">${{ fmt(line.total) }}</td>
                <!-- Remove -->
                <td class="px-2 py-2">
                  <button
                    type="button"
                    class="text-red-400 hover:text-red-600 transition-colors p-1 rounded bg-transparent border-0 cursor-pointer"
                    @click="removeLine(idx)"
                  >
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Totals Card -->
      <div class="bg-white border border-slate-100 rounded-xl shadow-sm p-5">
        <div class="flex flex-col gap-3 max-w-xs ml-auto">
          <div class="flex justify-between text-sm text-slate-600">
            <span>{{ t('order.subtotal') }}</span>
            <span class="font-medium">${{ fmt(subtotal) }}</span>
          </div>

          <div class="flex items-center justify-between text-sm text-slate-600">
            <label class="shrink-0">{{ t('order.discount') }}</label>
            <div class="flex items-center gap-1">
              <span class="text-slate-400">$</span>
              <input
                v-model.number="form.discount"
                type="number"
                min="0"
                step="0.01"
                class="w-24 px-2 py-1 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 text-right"
              />
            </div>
          </div>

          <div class="flex items-center justify-between text-sm text-slate-600">
            <label class="shrink-0">{{ t('order.tax') }}</label>
            <div class="flex items-center gap-1">
              <span class="text-slate-400">$</span>
              <input
                v-model.number="form.tax"
                type="number"
                min="0"
                step="0.01"
                class="w-24 px-2 py-1 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 text-right"
              />
            </div>
          </div>

          <div class="border-t border-slate-100 pt-3 flex justify-between text-base font-bold text-slate-800">
            <span>{{ t('order.total') }}</span>
            <span>${{ fmt(total) }}</span>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex justify-end gap-3">
        <AppButton type="button" variant="cancel" @click="router.push('/orders')">
          {{ t('common.cancel') }}
        </AppButton>
        <AppButton type="submit" variant="primary" :disabled="saving">
          {{ saving ? t('common.saving') : t('order.createOrder') }}
        </AppButton>
      </div>
    </form>
  </div>
</template>
