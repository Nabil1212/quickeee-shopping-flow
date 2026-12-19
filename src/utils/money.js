const fmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
export const formatINR = (n) => `₹${fmt.format(Math.round(n))}`
export const discountPct = (p) => Math.round(((p.mrp - p.price) / p.mrp) * 100)
