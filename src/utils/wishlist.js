const K = 'quickeee.wish'
export const getWish = () => { try { return JSON.parse(localStorage.getItem(K)) || [] } catch { return [] } }
export const saveWish = (w) => { try { localStorage.setItem(K, JSON.stringify(w)) } catch {} }
export const addWish = (id) => { const w = getWish(); if (!w.includes(id)) saveWish([...w, id]) }
