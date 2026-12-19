import { DELIVERY_FEE, FREE_DELIVERY_ABOVE } from '../data/config.js'
import { checkCoupon } from './coupons.js'
// THE single source of truth for money. Every screen calls this.
// Rule: delivery is free when subtotal (after product discount, BEFORE coupon) > 999.
export function calculateTotals(items, coupon, now) {
  const totalMRP = items.reduce((s, i) => s + i.mrp * i.qty, 0)
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
  const productDiscount = totalMRP - subtotal
  const check = coupon ? checkCoupon(coupon, subtotal, now) : null
  const couponValid = !!check?.ok
  const couponDiscount = couponValid ? check.discount : 0
  const freeDelivery = subtotal > FREE_DELIVERY_ABOVE
  const deliveryFee = items.length === 0 || freeDelivery ? 0 : DELIVERY_FEE
  const payable = subtotal - couponDiscount + deliveryFee
  return {
    itemCount: items.reduce((s, i) => s + i.qty, 0),
    totalMRP, productDiscount, subtotal, couponDiscount, couponValid,
    couponError: check && !check.ok ? check.reason : null,
    deliveryFee, freeDelivery,
    addForFreeDelivery: items.length && !freeDelivery ? FREE_DELIVERY_ABOVE + 1 - subtotal : 0,
    payable, totalSaved: productDiscount + couponDiscount,
  }
}
