<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUserStore } from './store'
import { useRoleStore } from '@/features/roles/store'
import { useAuthStore } from '@/stores/auth'
import AppModal from '@/components/ui/AppModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppTable from '@/components/ui/AppTable.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import { initials } from '@/utils/format'

const store = useUserStore()
const roleStore = useRoleStore()
const auth = useAuthStore()
const { t } = useI18n()

onMounted(async () => {
  await Promise.all([store.fetchAll(1, 10), roleStore.fetchAll(1, 100)])
})

const showModal = ref(false)
const editingId = ref<number | null>(null)
const saving = ref(false)
const loadingUser = ref(false)

const defaultForm = () => ({ name: '', password: '', status: 'ACTIVE', roleIds: [] as number[] })
const form = ref(defaultForm())

function openAdd() {
  editingId.value = null
  form.value = defaultForm()
  showModal.value = true
}

async function openEdit(id: number) {
  editingId.value = id
  form.value = defaultForm()
  loadingUser.value = true
  showModal.value = true
  try {
    const res = await store.getById(id)
    const item = res.data
    form.value = {
      name: item.name,
      password: '',
      status: item.status,
      roleIds: item.roleIds ?? [],
    }
  } finally {
    loadingUser.value = false
  }
}

async function save() {
  saving.value = true
  try {
    if (editingId.value !== null) {
      const payload: { name: string; password?: string; status: string; roleIds: number[] } = {
        name: form.value.name,
        status: form.value.status,
        roleIds: form.value.roleIds,
      }
      if (form.value.password) payload.password = form.value.password
      await store.update(editingId.value, payload)
    } else {
      const newUser = await store.add({ name: form.value.name, password: form.value.password, status: form.value.status })
      if (form.value.roleIds.length && newUser?.id) {
        await store.update(newUser.id, { name: newUser.name, status: newUser.status, roleIds: form.value.roleIds })
      }
    }
    showModal.value = false
  } finally {
    saving.value = false
  }
}

function onSearch(e: Event) {
  store.searchByName((e.target as HTMLInputElement).value)
}

function onStatusFilter(e: Event) {
  store.filterByStatus((e.target as HTMLSelectElement).value)
}

function onSortOrder(e: Event) {
  store.setSortOrder((e.target as HTMLSelectElement).value as 'asc' | 'desc' | '')
}

function isRoleChecked(id: number) {
  return form.value.roleIds.includes(id)
}

function toggleRole(id: number) {
  const idx = form.value.roleIds.indexOf(id)
  if (idx === -1) form.value.roleIds.push(id)
  else form.value.roleIds.splice(idx, 1)
}

function getRoleNames(roleIds: number[]) {
  if (!roleIds?.length) return []
  return roleStore.items
    .filter(r => roleIds.includes(r.id))
    .map(r => r.name)
}
</script>

<template>
  <div class="p-4 md:p-7 flex flex-col gap-5">
    <div class="flex flex-wrap items-center gap-3">
      <input
        :value="store.search"
        class="h-9 px-3 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 flex-1 min-w-0 max-w-xs placeholder:text-slate-400"
        :placeholder="t('user.searchPlaceholder')"
        @input="onSearch"
      />
      <select
        :value="store.statusFilter"
        class="h-9 px-3 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white"
        @change="onStatusFilter"
      >
        <option value="">{{ t('common.allStatus') }}</option>
        <option value="ACTIVE">{{ t('status.active') }}</option>
        <option value="INACTIVE">{{ t('status.inactive') }}</option>
      </select>
      <select :value="store.sortOrder" class="h-9 px-3 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white" @change="onSortOrder">
        <option value="">{{ t('common.sortDefault') }}</option>
        <option value="asc">{{ t('common.sortAsc') }}</option>
        <option value="desc">{{ t('common.sortDesc') }}</option>
      </select>
      <AppButton v-if="auth.can('USER_CREATE')" variant="primary" @click="openAdd">+ {{ t('user.addTitle') }}</AppButton>
    </div>

    <AppTable>
      <template #head>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide w-10">#</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('user.username') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('user.roles') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('common.status') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('common.actions') }}</th>
      </template>
      <template #body>
        <tr v-if="store.loading">
          <td colspan="5" class="text-center text-slate-400 py-12">{{ t('common.loading') }}</td>
        </tr>
        <tr v-else-if="store.items.length === 0">
          <td colspan="5" class="text-center text-slate-400 py-12">{{ t('user.noData') }}</td>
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
          <td class="px-4 py-3">
            <div class="flex flex-wrap gap-1">
              <template v-if="getRoleNames(item.roleIds).length">
                <span
                  v-for="name in getRoleNames(item.roleIds)"
                  :key="name"
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700"
                >
                  {{ name }}
                </span>
              </template>
              <span v-else class="text-slate-400 text-sm">—</span>
            </div>
          </td>
          <td class="px-4 py-3">
            <span
              class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
              :class="item.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'"
            >
              {{ item.status === 'ACTIVE' ? t('status.active') : t('status.inactive') }}
            </span>
          </td>
          <td class="px-4 py-3">
            <div class="flex gap-2">
              <AppButton v-if="auth.can('USER_UPDATE')" variant="edit" size="sm" @click="openEdit(item.id)">{{ t('common.edit') }}</AppButton>
              <AppButton v-if="auth.can('USER_DELETE')" variant="delete" size="sm" @click="store.remove(item.id)">{{ t('common.delete') }}</AppButton>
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

    <AppModal :show="showModal" :title="editingId ? t('user.editTitle') : t('user.addTitle')" @close="showModal = false">
      <div v-if="loadingUser" class="py-10 text-center text-slate-400 text-sm">{{ t('common.loading') }}</div>
      <form v-else class="flex flex-col gap-4" @submit.prevent="save">
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-600">{{ t('user.username') }} *</label>
          <input
            v-model="form.name"
            class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500"
            :placeholder="t('user.usernamePlaceholder')"
            required
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-600">
            {{ t('user.password') }} {{ editingId ? t('user.passwordKeep') : '*' }}
          </label>
          <input
            v-model="form.password"
            type="password"
            class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500"
            :placeholder="t('user.passwordPlaceholder')"
            :required="!editingId"
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-600">{{ t('user.status') }} *</label>
          <select
            v-model="form.status"
            class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white"
            required
          >
            <option value="ACTIVE">{{ t('status.active') }}</option>
            <option value="INACTIVE">{{ t('status.inactive') }}</option>
          </select>
        </div>

        <!-- Roles -->
        <div class="flex flex-col gap-2">
          <label class="text-xs font-semibold text-slate-600">{{ t('user.roles') }}</label>
          <div class="border border-slate-200 rounded-lg divide-y divide-slate-100 overflow-hidden">
            <label
              v-for="role in roleStore.items"
              :key="role.id"
              class="flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 cursor-pointer"
            >
              <input
                type="checkbox"
                class="w-4 h-4 accent-indigo-600"
                :checked="isRoleChecked(role.id)"
                @change="toggleRole(role.id)"
              />
              <div class="flex items-center gap-2 min-w-0">
                <span class="font-medium text-sm text-slate-700">{{ role.name }}</span>
                <span class="font-mono text-xs text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{{ role.code }}</span>
              </div>
            </label>
            <div v-if="!roleStore.items.length" class="px-3 py-3 text-sm text-slate-400">{{ t('user.noRoles') }}</div>
          </div>
        </div>

        <div class="flex justify-end gap-2 mt-1">
          <AppButton variant="cancel" @click="showModal = false">{{ t('common.cancel') }}</AppButton>
          <AppButton variant="primary" type="submit" :disabled="saving">
            {{ saving ? t('common.saving') : (editingId ? t('common.update') : t('common.add')) }}
          </AppButton>
        </div>
      </form>
    </AppModal>
  </div>
</template>
