export function formatAmount(value) {
  if (value === null || value === undefined || (typeof value === 'string' && !value.trim())) return '--'
  const amount = Number(value)
  return Number.isFinite(amount) ? amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '--'
}
