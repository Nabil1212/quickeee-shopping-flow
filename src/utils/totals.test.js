import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateTotals } from './totals.js'
const item = (price, mrp, qty = 1) => ({ price, mrp, qty })
test('delivery fee under threshold', () => {
  const t = calculateTotals([item(500, 900)], null)
  assert.equal(t.deliveryFee, 49); assert.equal(t.payable, 549)
})
test('exactly 999 still pays delivery', () => assert.equal(calculateTotals([item(999, 1500)], null).deliveryFee, 49))
test('free delivery above 999', () => assert.equal(calculateTotals([item(1000, 1500)], null).deliveryFee, 0))
test('percent coupon is capped', () => {
  const c = { type: 'percent', value: 15, cap: 300, minOrder: 1000, expiry: '2099-01-01' }
  assert.equal(calculateTotals([item(4000, 6000)], c).couponDiscount, 300)
})
test('coupon below minimum is ignored', () => {
  const c = { type: 'flat', value: 200, minOrder: 1500, expiry: '2099-01-01' }
  const t = calculateTotals([item(1000, 1500)], c)
  assert.equal(t.couponDiscount, 0); assert.match(t.couponError, /Add ₹500 more/)
})
const old = { type: 'flat', value: 100, minOrder: 300, expiry: '2026-12-01' }
test('expired coupon gives no discount and says why', () => {
  const t = calculateTotals([item(2000, 3000)], old, new Date('2026-12-20T09:00:00'))
  assert.equal(t.couponDiscount, 0); assert.match(t.couponError, /Expired on/); assert.equal(t.payable, 2000)
})
test('coupon is still valid late on its expiry day', () => {
  const t = calculateTotals([item(2000, 3000)], old, new Date('2026-12-01T22:00:00'))
  assert.equal(t.couponDiscount, 100)
})
