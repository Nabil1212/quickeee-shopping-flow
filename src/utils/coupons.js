export const isExpired = (c, now = new Date()) => new Date(c.expiry + 'T23:59:59') < now
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
// Returns { ok, reason?, discount } for a coupon against a subtotal (rupees, after product discount)
export function checkCoupon(c, subtotal, now = new Date()) {
  if (isExpired(c, now)) return { ok: false, reason: `Expired on ${fmtDate(c.expiry)}`, discount: 0 }
  if (subtotal < c.minOrder) return { ok: false, reason: `Add ${'₹' + (c.minOrder - subtotal).toLocaleString('en-IN')} more to unlock`, discount: 0 }
  const raw = c.type === 'flat' ? c.value : Math.floor((subtotal * c.value) / 100)
  const discount = Math.min(c.cap ?? Infinity, raw, subtotal)
  return { ok: true, discount }
}
export function findCoupon(list, code) {
  return list.find((c) => c.code === code.trim().toUpperCase())
}
export function bestCoupon(list, subtotal, now) {
  return list.map((c) => ({ c, r: checkCoupon(c, subtotal, now) }))
    .filter((x) => x.r.ok).sort((a, b) => b.r.discount - a.r.discount)[0]?.c ?? null
}
