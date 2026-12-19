export const BANKS = ['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak', 'Yes Bank', 'Bank of Baroda', 'PNB', 'IDFC First', 'IndusInd', 'Canara Bank', 'Union Bank']
export const QUICK_BANKS = BANKS.slice(0, 4)
export const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm']
export const cardBrand = (n) => {
  const d = n.replace(/\D/g, '')
  if (/^4/.test(d)) return 'Visa'
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard'
  if (/^(60|65|81|82|508)/.test(d)) return 'RuPay'
  return null
}
export const groupCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
export const formatExpiry = (v) => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d }
export const validUPI = (v) => /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(v.trim())
export const validCard = (n) => n.replace(/\D/g, '').length === 16 && !!cardBrand(n)
export const validExpiry = (v) => {
  const m = /^(\d{2})\/(\d{2})$/.exec(v); if (!m) return false
  const mo = +m[1]; return mo >= 1 && mo <= 12 && new Date(2000 + +m[2], mo, 1) > new Date()
}
