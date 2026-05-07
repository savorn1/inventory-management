import { ref, computed, reactive } from 'vue'

export function useCrud<T extends { id: number }, F extends object>(options: {
  getItems: () => T[]
  add: (payload: F) => Promise<void>
  update: (id: number, payload: F) => Promise<void>
  remove: (id: number) => Promise<void>
  defaultForm: () => F
  toForm: (item: T) => F
  matches: (item: T, query: string) => boolean
  label: string
}) {
  const showModal = ref(false)
  const editingId = ref<number | null>(null)
  const search = ref('')
  const saving = ref(false)
  const form = reactive({ ...options.defaultForm() }) as F

  const filtered = computed(() => {
    const q = search.value.toLowerCase().trim()
    return q
      ? options.getItems().filter(i => options.matches(i, q))
      : options.getItems()
  })

  function openAdd() {
    editingId.value = null
    Object.assign(form, options.defaultForm())
    showModal.value = true
  }

  function openEdit(item: T) {
    editingId.value = item.id
    Object.assign(form, options.toForm(item))
    showModal.value = true
  }

  async function save() {
    saving.value = true
    try {
      if (editingId.value !== null) {
        await options.update(editingId.value, { ...form } as F)
      } else {
        await options.add({ ...form } as F)
      }
      showModal.value = false
    } finally {
      saving.value = false
    }
  }

  async function remove(id: number) {
    if (confirm(`Delete this ${options.label}?`)) await options.remove(id)
  }

  return { showModal, editingId, search, form, filtered, saving, openAdd, openEdit, save, remove }
}
