export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`
}

export function initials(name: string): string {
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

export function stockVariant(stock: number): 'success' | 'warning' | 'danger' {
  if (stock === 0) return 'danger'
  if (stock < 10) return 'warning'
  return 'success'
}
