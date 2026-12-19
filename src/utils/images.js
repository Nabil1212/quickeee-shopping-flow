// Image path for a product in a colour. n = 1 (front) or 2 (close-up shown on hover).
// Real photos: drop public/img/<id>-<colour>-<n>.jpg (e.g. p01-black-1.jpg) and it is used automatically.
export const imgFor = (id, colorKey, n = 1) => `/img/${id}-${colorKey}-${n}.svg`
