# Thought process
**Direction:** a calm, editorial fashion store: white canvas, one typeface (Manrope), muted tonal product imagery and black as the single action colour, so the products and prices lead. Colour is reserved for meaning (sale in red, savings in green, errors in red). Buttons and states are quiet and consistent.
**Key decisions:** one `calculateTotals()` for all screens; reducer for predictable bag changes; coupon validity re-checked on every render so totals can never drift; checkout Pay button is disabled until the chosen method validates and is guarded by a ref against double taps.
**Trade-offs:** finished all must-haves plus search, wishlist, undo, copy code, terms, a failure path, remembered payment method and receipt download. Skipped move-to-wishlist from the bag, saved cards, delivery slots and image swipe, to keep the core polished.
**With more time:** real photography, an end-to-end test of the full flow, delivery slot picker, saved cards.
