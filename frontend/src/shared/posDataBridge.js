// ─────────────────────────────────────────────────────────────────────────────
// shared/posDataBridge.js
//
// This is the integration layer between:
//   • POS Frontend  (port 3000) — writes orders + product prices
//   • Admin Dashboard (port 3001) — reads live orders + overrides prices
//
// Uses localStorage + StorageEvent so both tabs stay in sync in real time.
// When the real backend is connected, swap these functions with API calls.
// ─────────────────────────────────────────────────────────────────────────────

const ORDERS_KEY   = 'nexus_pos_orders'
const PRICES_KEY   = 'nexus_pos_prices'
const PRODUCTS_KEY = 'nexus_pos_products'

// ── Helpers ──────────────────────────────────────────────────────────────────
const read  = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
const write = (key, value)    => { localStorage.setItem(key, JSON.stringify(value)) }

// ── Orders ───────────────────────────────────────────────────────────────────
export const bridgeWriteOrder = (order) => {
  const orders = read(ORDERS_KEY, [])
  orders.unshift(order)
  if (orders.length > 500) orders.splice(500) // cap at 500
  write(ORDERS_KEY, orders)
}

export const bridgeReadOrders = () => read(ORDERS_KEY, [])

export const bridgeClearOrders = () => write(ORDERS_KEY, [])

// ── Price overrides (Admin → POS) ─────────────────────────────────────────────
// Format: { [sku]: newPrice }
export const bridgeWritePrice = (sku, price) => {
  const prices = read(PRICES_KEY, {})
  prices[sku] = price
  write(PRICES_KEY, prices)
}

export const bridgeWritePrices = (priceMap) => write(PRICES_KEY, priceMap)

export const bridgeReadPrices = () => read(PRICES_KEY, {})

// ── Product catalog sync ──────────────────────────────────────────────────────
export const bridgeWriteProducts = (products) => write(PRODUCTS_KEY, products)
export const bridgeReadProducts  = ()          => read(PRODUCTS_KEY, null)

// ── Live stats computed from orders ──────────────────────────────────────────
export const bridgeComputeStats = () => {
  const orders = bridgeReadOrders()
  const today  = new Date().toDateString()

  const todayOrders  = orders.filter(o => new Date(o.createdAt).toDateString() === today)
  const totalRevenue = orders.reduce((s, o) => s + (o.bill?.total ?? o.total ?? 0), 0)
  const todayRevenue = todayOrders.reduce((s, o) => s + (o.bill?.total ?? o.total ?? 0), 0)
  const avgOrder     = orders.length ? totalRevenue / orders.length : 0

  // Payment method split
  const payMap = { cash: 0, card: 0, upi: 0 }
  orders.forEach(o => { payMap[o.paymentMethod] = (payMap[o.paymentMethod] || 0) + (o.bill?.total ?? o.total ?? 0) })

  // Top products
  const productMap = {}
  orders.forEach(o => {
    const items = o.items || []
    items.forEach(item => {
      const id = item._id || item.sku
      if (!productMap[id]) productMap[id] = { name: item.name, sku: item.sku, unitsSold: 0, revenue: 0 }
      productMap[id].unitsSold += item.quantity
      productMap[id].revenue   += item.price * item.quantity
    })
  })
  const topProducts = Object.values(productMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10)

  return { totalRevenue, todayRevenue, totalOrders: orders.length, avgOrder, payMap, topProducts, todayOrders: todayOrders.length }
}

// ── Subscribe to cross-tab changes ────────────────────────────────────────────
export const bridgeSubscribe = (callback) => {
  const handler = (e) => {
    if ([ORDERS_KEY, PRICES_KEY, PRODUCTS_KEY].includes(e.key)) {
      callback(e.key, e.newValue)
    }
  }
  window.addEventListener('storage', handler)
  return () => window.removeEventListener('storage', handler)
}
