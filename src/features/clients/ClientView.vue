<script setup lang="ts">
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCrud } from '@/composables/useCrud'
import { useClientStore } from './store'
import { useAuthStore } from '@/stores/auth'
import AppModal from '@/components/ui/AppModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppTable from '@/components/ui/AppTable.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import { initials } from '@/utils/format'

const store = useClientStore()
const auth = useAuthStore()
const { t } = useI18n()

onMounted(() => store.fetchAll(1, 10))

const { showModal, editingId, form, saving, openAdd, openEdit, save, remove } = useCrud({
  getItems: () => store.items,
  add: store.add,
  update: store.update,
  remove: store.remove,
  defaultForm: () => ({ name: '', email: '', phone: '', gender: '', address: '' }),
  toForm: item => ({ name: item.name, email: item.email, phone: item.phone, gender: item.gender, address: item.address }),
  matches: (item, q) => item.name.toLowerCase().includes(q) || item.email.toLowerCase().includes(q),
  label: 'client',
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
      <input :value="store.search" class="h-9 px-3 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 flex-1 min-w-0 max-w-xs placeholder:text-slate-400" :placeholder="t('client.searchPlaceholder')" @input="onSearch" />
      <select :value="store.sortOrder" class="h-9 px-3 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white" @change="onSortOrder">
        <option value="">{{ t('common.sortDefault') }}</option>
        <option value="asc">{{ t('common.sortAsc') }}</option>
        <option value="desc">{{ t('common.sortDesc') }}</option>
      </select>
      <AppButton v-if="auth.can('CLIENT_CREATE')" variant="primary" @click="openAdd">+ {{ t('client.addTitle') }}</AppButton>
    </div>

    <AppTable>
      <template #head>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide w-10">#</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('client.name') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('client.email') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('client.phone') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('client.gender') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('client.address') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('common.actions') }}</th>
      </template>
      <template #body>
        <tr v-if="store.loading">
          <td colspan="7" class="text-center text-slate-400 py-12">{{ t('common.loading') }}</td>
        </tr>
        <tr v-else-if="store.items.length === 0">
          <td colspan="7" class="text-center text-slate-400 py-12">{{ t('client.noData') }}</td>
        </tr>
        <tr v-for="(item, idx) in store.items" :key="item.id" class="border-b border-slate-50 hover:bg-slate-50 transition-colors">
          <td class="px-4 py-3 text-slate-400">{{ (store.page - 1) * store.size + idx + 1 }}</td>
          <td class="px-4 py-3">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {{ initials(item.name) }}
              </div>
              <span class="font-semibold text-slate-800 whitespace-nowrap">{{ item.name }}</span>
            </div>
          </td>
          <td class="px-4 py-3 text-slate-500 whitespace-nowrap">{{ item.email || '—' }}</td>
          <td class="px-4 py-3 text-slate-500 whitespace-nowrap">{{ item.phone || '—' }}</td>
          <td class="px-4 py-3 text-slate-500 whitespace-nowrap capitalize">{{ item.gender || '—' }}</td>
          <td class="px-4 py-3 text-slate-500 max-w-[180px] truncate">{{ item.address || '—' }}</td>
          <td class="px-4 py-3">
            <div class="flex gap-2">
              <AppButton v-if="auth.can('CLIENT_UPDATE')" variant="edit" size="sm" @click="openEdit(item)">{{ t('common.edit') }}</AppButton>
              <AppButton v-if="auth.can('CLIENT_DELETE')" variant="delete" size="sm" @click="remove(item.id)">{{ t('common.delete') }}</AppButton>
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

    <AppModal :show="showModal" :title="editingId ? t('client.editTitle') : t('client.addTitle')" @close="showModal = false">
      <form class="flex flex-col gap-4" @submit.prevent="save">
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-600">{{ t('client.name') }} *</label>
          <input v-model="form.name" class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500" :placeholder="t('client.namePlaceholder')" required />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-slate-600">{{ t('client.email') }}</label>
            <input v-model="form.email" class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500" :placeholder="t('client.emailPlaceholder')" type="email" />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-slate-600">{{ t('client.phone') }}</label>
            <input v-model="form.phone" class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500" :placeholder="t('client.phonePlaceholder')" />
          </div>
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-600">{{ t('client.gender') }}</label>
          <select v-model="form.gender" class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white">
            <option value="">{{ t('common.select') }}</option>
            <option value="male">{{ t('client.genderMale') }}</option>
            <option value="female">{{ t('client.genderFemale') }}</option>
            <option value="other">{{ t('client.genderOther') }}</option>
          </select>
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-600">{{ t('client.address') }}</label>
          <textarea v-model="form.address" class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 resize-y font-sans" :placeholder="t('client.addressPlaceholder')" rows="2" />
        </div>
        <div class="flex justify-end gap-2 mt-1">
          <AppButton variant="cancel" @click="showModal = false">{{ t('common.cancel') }}</AppButton>
          <AppButton variant="primary" type="submit" :disabled="saving">{{ saving ? t('common.saving') : (editingId ? t('common.update') : t('common.add')) }}</AppButton>
        </div>
      </form>
    </AppModal>
  </div>
</template>
