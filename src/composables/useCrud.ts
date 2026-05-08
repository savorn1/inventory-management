import { ref, computed, reactive } from 'vue'
import { useToast } from './useToast'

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
  const toast = useToast()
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

  const label = options.label.charAt(0).toUpperCase() + options.label.slice(1)

  async function save() {
    saving.value = true
    try {
      if (editingId.value !== null) {
        await options.update(editingId.value, { ...form } as F)
        toast.add(`${label} updated successfully.`)
      } else {
        await options.add({ ...form } as F)
        toast.add(`${label} created successfully.`)
      }
      showModal.value = false
    } catch {
      toast.add(`Failed to save ${options.label}. Please try again.`, 'error')
    } finally {
      saving.value = false
    }
  }

  async function remove(id: number) {
    if (!confirm(`Delete this ${options.label}?`)) return
    try {
      await options.remove(id)
      toast.add(`${label} deleted successfully.`)
    } catch {
      toast.add(`Failed to delete ${options.label}. Please try again.`, 'error')
    }
  }

  return { showModal, editingId, search, form, filtered, saving, openAdd, openEdit, save, remove }
}
