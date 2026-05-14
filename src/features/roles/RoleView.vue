<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoleStore } from './store'
import { useAuthStore } from '@/stores/auth'
import AppModal from '@/components/ui/AppModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppTable from '@/components/ui/AppTable.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import type { Role } from './types'

const store = useRoleStore()
const auth = useAuthStore()
const { t } = useI18n()

onMounted(async () => {
  await Promise.all([store.fetchAll(1, 10), store.fetchAllPermissions()])
})

const showModal = ref(false)
const editingId = ref<number | null>(null)
const saving = ref(false)

const defaultForm = () => ({
  name: '',
  code: '',
  isDefault: false,
  description: '',
  permissionIds: [] as number[],
})
const form = ref(defaultForm())

function openAdd() {
  editingId.value = null
  form.value = defaultForm()
  showModal.value = true
}

function openEdit(item: Role) {
  editingId.value = item.id
  form.value = {
    name: item.name,
    code: item.code,
    isDefault: item.isDefault,
    description: item.description ?? '',
    permissionIds: item.permissions?.map(p => p.id) ?? [],
  }
  showModal.value = true
}

async function save() {
  saving.value = true
  try {
    if (editingId.value !== null) {
      await store.update(editingId.value, { ...form.value })
    } else {
      await store.add({ ...form.value })
    }
    showModal.value = false
  } finally {
    saving.value = false
  }
}

function onSearch(e: Event) {
  store.searchByName((e.target as HTMLInputElement).value)
}

function onSortOrder(e: Event) {
  store.setSortOrder((e.target as HTMLSelectElement).value as 'asc' | 'desc' | '')
}

const permissionsByModule = computed(() => {
  const map = new Map<string, typeof store.allPermissions>()
  for (const p of store.allPermissions) {
    if (!map.has(p.module)) map.set(p.module, [])
    map.get(p.module)!.push(p)
  }
  return map
})

function isChecked(id: number) {
  return form.value.permissionIds.includes(id)
}

function togglePermission(id: number) {
  const idx = form.value.permissionIds.indexOf(id)
  if (idx === -1) form.value.permissionIds.push(id)
  else form.value.permissionIds.splice(idx, 1)
}

function isModuleAllChecked(module: string) {
  const perms = permissionsByModule.value.get(module) ?? []
  return perms.every(p => form.value.permissionIds.includes(p.id))
}

function toggleModule(module: string) {
  const perms = permissionsByModule.value.get(module) ?? []
  if (isModuleAllChecked(module)) {
    form.value.permissionIds = form.value.permissionIds.filter(id => !perms.some(p => p.id === id))
  } else {
    const toAdd = perms.map(p => p.id).filter(id => !form.value.permissionIds.includes(id))
    form.value.permissionIds.push(...toAdd)
  }
}
</script>

<template>
  <div class="p-4 md:p-7 flex flex-col gap-5">
    <div class="flex flex-wrap items-center gap-3">
      <input
        :value="store.search"
        class="h-9 px-3 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 flex-1 min-w-0 max-w-xs placeholder:text-slate-400"
        :placeholder="t('role.searchPlaceholder')"
        @input="onSearch"
      />
      <select :value="store.sortOrder" class="h-9 px-3 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white" @change="onSortOrder">
        <option value="">{{ t('common.sortDefault') }}</option>
        <option value="asc">{{ t('common.sortAsc') }}</option>
        <option value="desc">{{ t('common.sortDesc') }}</option>
      </select>
      <AppButton v-if="auth.can('ROLE_CREATE')" variant="primary" @click="openAdd">+ {{ t('role.addTitle') }}</AppButton>
    </div>

    <AppTable>
      <template #head>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide w-10">#</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('role.name') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('role.code') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('common.description') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('role.permissions') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('role.isDefault') }}</th>
        <th class="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{{ t('common.actions') }}</th>
      </template>
      <template #body>
        <tr v-if="store.loading">
          <td colspan="7" class="text-center text-slate-400 py-12">{{ t('common.loading') }}</td>
        </tr>
        <tr v-else-if="store.items.length === 0">
          <td colspan="7" class="text-center text-slate-400 py-12">{{ t('role.noData') }}</td>
        </tr>
        <tr v-for="(item, idx) in store.items" :key="item.id" class="border-b border-slate-50 hover:bg-slate-50 transition-colors">
          <td class="px-4 py-3 text-slate-400">{{ (store.page - 1) * store.size + idx + 1 }}</td>
          <td class="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">{{ item.name }}</td>
          <td class="px-4 py-3">
            <span class="font-mono text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded">{{ item.code }}</span>
          </td>
          <td class="px-4 py-3 text-slate-500 max-w-[200px] truncate">{{ item.description || '—' }}</td>
          <td class="px-4 py-3">
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">
              {{ t('role.permissionsSelected', { n: item.permissions?.length ?? 0 }) }}
            </span>
          </td>
          <td class="px-4 py-3">
            <span
              class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
              :class="item.isDefault ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'"
            >
              {{ item.isDefault ? t('common.yes') : t('common.no') }}
            </span>
          </td>
          <td class="px-4 py-3">
            <div class="flex gap-2">
              <AppButton v-if="auth.can('ROLE_UPDATE')" variant="edit" size="sm" @click="openEdit(item)">{{ t('common.edit') }}</AppButton>
              <AppButton v-if="auth.can('ROLE_DELETE')" variant="delete" size="sm" @click="store.remove(item.id)">{{ t('common.delete') }}</AppButton>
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

    <AppModal :show="showModal" :title="editingId ? t('role.editTitle') : t('role.addTitle')" @close="showModal = false">
      <form class="flex flex-col gap-4" @submit.prevent="save">
        <div class="grid grid-cols-2 gap-3">
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-slate-600">{{ t('role.name') }} *</label>
            <input
              v-model="form.name"
              class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500"
              :placeholder="t('role.namePlaceholder')"
              required
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-slate-600">{{ t('role.code') }} *</label>
            <input
              v-model="form.code"
              class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 font-mono"
              :placeholder="t('role.codePlaceholder')"
              required
            />
          </div>
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-600">{{ t('role.description') }}</label>
          <input
            v-model="form.description"
            class="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500"
            :placeholder="t('role.descriptionPlaceholder')"
          />
        </div>

        <label class="flex items-center gap-2.5 cursor-pointer select-none">
          <input v-model="form.isDefault" type="checkbox" class="w-4 h-4 accent-indigo-600" />
          <span class="text-sm text-slate-700">{{ t('role.isDefault') }}</span>
        </label>

        <!-- Permissions -->
        <div class="flex flex-col gap-2">
          <label class="text-xs font-semibold text-slate-600">{{ t('role.permissions') }}</label>
          <div class="border border-slate-200 rounded-lg overflow-y-auto max-h-64 divide-y divide-slate-100">
            <div v-for="[module, perms] in permissionsByModule" :key="module" class="p-3">
              <label class="flex items-center gap-2 cursor-pointer mb-2">
                <input
                  type="checkbox"
                  class="w-4 h-4 accent-indigo-600"
                  :checked="isModuleAllChecked(module)"
                  @change="toggleModule(module)"
                />
                <span class="text-xs font-bold text-slate-700 uppercase tracking-wide">{{ module }}</span>
              </label>
              <div class="grid grid-cols-2 gap-1 pl-6">
                <label
                  v-for="perm in perms"
                  :key="perm.id"
                  class="flex items-center gap-1.5 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    class="w-3.5 h-3.5 accent-indigo-600"
                    :checked="isChecked(perm.id)"
                    @change="togglePermission(perm.id)"
                  />
                  <span class="text-xs text-slate-600">{{ perm.action }}</span>
                </label>
              </div>
            </div>
          </div>
          <p class="text-xs text-slate-400">{{ t('role.permissionsSelected', { n: form.permissionIds.length }) }}</p>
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
