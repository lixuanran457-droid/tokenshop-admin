import dayjs from 'dayjs'

export function formatDate(date: string | Date, format: string = 'YYYY-MM-DD HH:mm:ss'): string {
  return dayjs(date).format(format)
}

export function formatMoney(amount: number): string {
  return `¥${amount.toFixed(2)}`
}

export function formatNumber(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num.toLocaleString()
}

export function formatTokens(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toLocaleString()
}

export function maskApiKey(key: string): string {
  if (key.length <= 8) return key
  return key.slice(0, 4) + '****' + key.slice(-4)
}

export function getStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    active: 'green',
    enabled: 'green',
    paid: 'green',
    disabled: 'red',
    cancelled: 'default',
    refunded: 'orange',
    pending: 'blue'
  }
  return colorMap[status] || 'default'
}

export function getStatusText(status: string): string {
  const textMap: Record<string, string> = {
    active: '正常',
    enabled: '启用',
    disabled: '禁用',
    paid: '已支付',
    cancelled: '已取消',
    refunded: '已退款',
    pending: '待支付'
  }
  return textMap[status] || status
}
