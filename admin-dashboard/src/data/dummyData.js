// ── dummyData.js ──────────────────────────────────────────────────────────────
// All dummy data for the Admin Dashboard. Replace with real API calls later.

export const STORE_INFO = {
  name: 'NexusMart',
  tagline: 'Omnichannel Retail System',
  totalStores: 3,
  taxId: 'GSTIN: 27AADCN1234F1ZQ',
}

// ── SUMMARY STATS ─────────────────────────────────────────────────────────────
export const SUMMARY_STATS = {
  totalRevenue:    { value: 1842500, prev: 1654200, label: 'Total Revenue (₹)', icon: 'rupee'    },
  todayRevenue:    { value: 47320,   prev: 38900,   label: "Today's Revenue (₹)", icon: 'trend'  },
  totalOrders:     { value: 3847,    prev: 3210,    label: 'Total Orders',    icon: 'bag'        },
  avgOrderValue:   { value: 479,     prev: 515,     label: 'Avg Order Value', icon: 'chart'      },
  totalProducts:   { value: 284,     prev: 270,     label: 'Products Listed', icon: 'box'        },
  lowStockItems:   { value: 18,      prev: 12,      label: 'Low Stock Alerts',icon: 'alert'      },
}

// ── DAILY REVENUE (last 30 days) ──────────────────────────────────────────────
export const DAILY_REVENUE = [
  { date: 'Feb 21', revenue: 32400, orders: 68,  target: 40000 },
  { date: 'Feb 22', revenue: 28900, orders: 61,  target: 40000 },
  { date: 'Feb 23', revenue: 41200, orders: 89,  target: 40000 },
  { date: 'Feb 24', revenue: 38700, orders: 82,  target: 40000 },
  { date: 'Feb 25', revenue: 51300, orders: 110, target: 40000 },
  { date: 'Feb 26', revenue: 47800, orders: 103, target: 40000 },
  { date: 'Feb 27', revenue: 43100, orders: 94,  target: 40000 },
  { date: 'Feb 28', revenue: 36200, orders: 77,  target: 40000 },
  { date: 'Mar 01', revenue: 29800, orders: 62,  target: 40000 },
  { date: 'Mar 02', revenue: 44600, orders: 97,  target: 40000 },
  { date: 'Mar 03', revenue: 52900, orders: 115, target: 40000 },
  { date: 'Mar 04', revenue: 61200, orders: 132, target: 40000 },
  { date: 'Mar 05', revenue: 48300, orders: 105, target: 40000 },
  { date: 'Mar 06', revenue: 39700, orders: 85,  target: 40000 },
  { date: 'Mar 07', revenue: 43500, orders: 92,  target: 40000 },
  { date: 'Mar 08', revenue: 57800, orders: 125, target: 40000 },
  { date: 'Mar 09', revenue: 49200, orders: 107, target: 40000 },
  { date: 'Mar 10', revenue: 38400, orders: 80,  target: 40000 },
  { date: 'Mar 11', revenue: 42600, orders: 90,  target: 40000 },
  { date: 'Mar 12', revenue: 55300, orders: 120, target: 40000 },
  { date: 'Mar 13', revenue: 63700, orders: 140, target: 40000 },
  { date: 'Mar 14', revenue: 58200, orders: 127, target: 40000 },
  { date: 'Mar 15', revenue: 44900, orders: 98,  target: 40000 },
  { date: 'Mar 16', revenue: 37600, orders: 82,  target: 40000 },
  { date: 'Mar 17', revenue: 46800, orders: 101, target: 40000 },
  { date: 'Mar 18', revenue: 53400, orders: 118, target: 40000 },
  { date: 'Mar 19', revenue: 49700, orders: 108, target: 40000 },
  { date: 'Mar 20', revenue: 41300, orders: 88,  target: 40000 },
  { date: 'Mar 21', revenue: 47320, orders: 102, target: 40000 },
]

// ── MONTHLY REVENUE (last 12 months) ─────────────────────────────────────────
export const MONTHLY_REVENUE = [
  { month: 'Apr', revenue: 1120000, orders: 2340 },
  { month: 'May', revenue: 1380000, orders: 2880 },
  { month: 'Jun', revenue: 1250000, orders: 2610 },
  { month: 'Jul', revenue: 1470000, orders: 3070 },
  { month: 'Aug', revenue: 1190000, orders: 2490 },
  { month: 'Sep', revenue: 1340000, orders: 2800 },
  { month: 'Oct', revenue: 1680000, orders: 3510 },
  { month: 'Nov', revenue: 1920000, orders: 4010 },
  { month: 'Dec', revenue: 2380000, orders: 4970 },
  { month: 'Jan', revenue: 1540000, orders: 3220 },
  { month: 'Feb', revenue: 1654200, orders: 3453 },
  { month: 'Mar', revenue: 1842500, orders: 3847 },
]

// ── CATEGORY REVENUE ──────────────────────────────────────────────────────────
export const CATEGORY_REVENUE = [
  { category: 'Grocery',       revenue: 642000, pct: 34.8, color: '#f59e0b' },
  { category: 'Snacks',        revenue: 398000, pct: 21.6, color: '#10b981' },
  { category: 'Beverages',     revenue: 287000, pct: 15.6, color: '#38bdf8' },
  { category: 'Personal Care', revenue: 224000, pct: 12.2, color: '#818cf8' },
  { category: 'Home Care',     revenue: 168000, pct: 9.1,  color: '#f43f5e' },
  { category: 'Dairy',         revenue: 123500, pct: 6.7,  color: '#fb923c' },
]

// ── TOP PRODUCTS ──────────────────────────────────────────────────────────────
export const TOP_PRODUCTS = [
  { rank: 1,  name: 'Basmati Rice 5kg',      sku: 'GRC-001', category: 'Grocery',       unitsSold: 1240, revenue: 558000, stock: 80 },
  { rank: 2,  name: 'Maggi Noodles 70g',     sku: 'SNK-002', category: 'Snacks',        unitsSold: 3870, revenue: 54180,  stock: 420 },
  { rank: 3,  name: 'Red Label Tea 500g',    sku: 'BEV-002', category: 'Beverages',     unitsSold: 890,  revenue: 258100, stock: 55 },
  { rank: 4,  name: 'Amul Milk 1L',          sku: 'DAI-001', category: 'Dairy',         unitsSold: 2340, revenue: 159120, stock: 40 },
  { rank: 5,  name: 'Pantene Shampoo 340ml', sku: 'PER-003', category: 'Personal Care', unitsSold: 430,  revenue: 150070, stock: 38 },
  { rank: 6,  name: 'Ariel Liquid 1L',       sku: 'HOM-002', category: 'Home Care',     unitsSold: 410,  revenue: 127100, stock: 22 },
  { rank: 7,  name: 'Haldiram Bhujia 400g',  sku: 'SNK-004', category: 'Snacks',        unitsSold: 980,  revenue: 107800, stock: 65 },
  { rank: 8,  name: 'Sunflower Oil 1L',      sku: 'GRC-003', category: 'Grocery',       unitsSold: 570,  revenue: 102600, stock: 72 },
  { rank: 9,  name: 'Colgate 300g',          sku: 'PER-001', category: 'Personal Care', unitsSold: 820,  revenue: 94300,  stock: 110 },
  { rank: 10, name: 'Bisleri 1L',            sku: 'BEV-001', category: 'Beverages',     unitsSold: 4100, revenue: 82000,  stock: 320 },
]

// ── INVENTORY / STOCK TABLE ────────────────────────────────────────────────────
export const INVENTORY = [
  { _id: 'p1',  name: 'Basmati Rice 5kg',      sku: 'GRC-001', category: 'Grocery',       price: 450, stock: 80,  lowThreshold: 20, status: 'ok'  },
  { _id: 'p2',  name: 'Tata Salt 1kg',          sku: 'GRC-002', category: 'Grocery',       price: 24,  stock: 280, lowThreshold: 50, status: 'ok'  },
  { _id: 'p3',  name: 'Surf Excel 1kg',         sku: 'HOM-001', category: 'Home Care',     price: 195, stock: 8,   lowThreshold: 15, status: 'low' },
  { _id: 'p4',  name: 'Amul Milk 1L',           sku: 'DAI-001', category: 'Dairy',         price: 68,  stock: 40,  lowThreshold: 30, status: 'ok'  },
  { _id: 'p5',  name: "Lay's Classic 78g",      sku: 'SNK-001', category: 'Snacks',        price: 20,  stock: 180, lowThreshold: 40, status: 'ok'  },
  { _id: 'p6',  name: 'Colgate 300g',           sku: 'PER-001', category: 'Personal Care', price: 115, stock: 110, lowThreshold: 25, status: 'ok'  },
  { _id: 'p7',  name: 'Ariel Liquid 1L',        sku: 'HOM-002', category: 'Home Care',     price: 310, stock: 22,  lowThreshold: 20, status: 'low' },
  { _id: 'p8',  name: 'Maggi Noodles 70g',      sku: 'SNK-002', category: 'Snacks',        price: 14,  stock: 420, lowThreshold: 80, status: 'ok'  },
  { _id: 'p9',  name: 'Dettol Soap 75g',        sku: 'PER-002', category: 'Personal Care', price: 45,  stock: 0,   lowThreshold: 30, status: 'out' },
  { _id: 'p10', name: 'Sunflower Oil 1L',       sku: 'GRC-003', category: 'Grocery',       price: 180, stock: 72,  lowThreshold: 20, status: 'ok'  },
  { _id: 'p11', name: 'Bisleri 1L',             sku: 'BEV-001', category: 'Beverages',     price: 20,  stock: 320, lowThreshold: 60, status: 'ok'  },
  { _id: 'p12', name: 'Red Label Tea 500g',     sku: 'BEV-002', category: 'Beverages',     price: 290, stock: 55,  lowThreshold: 20, status: 'ok'  },
  { _id: 'p13', name: 'Britannia Bread',        sku: 'BAK-001', category: 'Bakery',        price: 55,  stock: 5,   lowThreshold: 15, status: 'low' },
  { _id: 'p14', name: 'Haldiram Bhujia 400g',   sku: 'SNK-004', category: 'Snacks',        price: 110, stock: 65,  lowThreshold: 20, status: 'ok'  },
  { _id: 'p15', name: 'Pantene Shampoo 340ml',  sku: 'PER-003', category: 'Personal Care', price: 349, stock: 38,  lowThreshold: 15, status: 'ok'  },
  { _id: 'p16', name: 'Paperboat Aamras 200ml', sku: 'BEV-003', category: 'Beverages',     price: 30,  stock: 160, lowThreshold: 40, status: 'ok'  },
  { _id: 'p17', name: 'Himalaya Face Wash',     sku: 'PER-004', category: 'Personal Care', price: 175, stock: 0,   lowThreshold: 10, status: 'out' },
  { _id: 'p18', name: 'Tata Tea Gold 250g',     sku: 'BEV-004', category: 'Beverages',     price: 135, stock: 7,   lowThreshold: 15, status: 'low' },
]

// ── STORE PERFORMANCE ─────────────────────────────────────────────────────────
export const STORES = [
  {
    id: 's1', name: 'NexusMart — Koramangala',
    location: 'Koramangala, Bengaluru',
    cashiers: 4, revenue: 784200, orders: 1638, avgOrder: 479,
    topProduct: 'Basmati Rice 5kg',
    growth: 14.2,
  },
  {
    id: 's2', name: 'NexusMart — Indiranagar',
    location: 'Indiranagar, Bengaluru',
    cashiers: 3, revenue: 612800, orders: 1279, avgOrder: 479,
    topProduct: 'Maggi Noodles 70g',
    growth: 8.7,
  },
  {
    id: 's3', name: 'NexusMart — Whitefield',
    location: 'Whitefield, Bengaluru',
    cashiers: 3, revenue: 445500, orders: 930, avgOrder: 479,
    topProduct: 'Red Label Tea 500g',
    growth: -3.1,
  },
]

// ── PAYMENT METHOD SPLIT ──────────────────────────────────────────────────────
export const PAYMENT_SPLIT = [
  { method: 'UPI',  pct: 48, amount: 884400, color: '#818cf8' },
  { method: 'Cash', pct: 31, amount: 571175, color: '#f59e0b' },
  { method: 'Card', pct: 21, amount: 386925, color: '#38bdf8' },
]

// ── EMPLOYEES ─────────────────────────────────────────────────────────────────
export const EMPLOYEES = [
  { id: 'e1', name: 'Priya Sharma',   email: 'priya.sharma@nexusmart.in',   role: 'admin',   store: 'All Stores',             status: 'active',   lastLogin: '2024-03-21T09:12:00Z', salesCount: null },
  { id: 'e2', name: 'Rahul Verma',    email: 'rahul.verma@nexusmart.in',    role: 'manager', store: 'NexusMart — Koramangala', status: 'active',   lastLogin: '2024-03-21T08:45:00Z', salesCount: null },
  { id: 'e3', name: 'Ananya Singh',   email: 'ananya.singh@nexusmart.in',   role: 'cashier', store: 'NexusMart — Koramangala', status: 'active',   lastLogin: '2024-03-21T09:00:00Z', salesCount: 312  },
  { id: 'e4', name: 'Karthik Rajan',  email: 'karthik.rajan@nexusmart.in',  role: 'cashier', store: 'NexusMart — Koramangala', status: 'active',   lastLogin: '2024-03-20T18:30:00Z', salesCount: 287  },
  { id: 'e5', name: 'Meera Nair',     email: 'meera.nair@nexusmart.in',     role: 'manager', store: 'NexusMart — Indiranagar',  status: 'active',   lastLogin: '2024-03-21T08:55:00Z', salesCount: null },
  { id: 'e6', name: 'Suresh Pillai',  email: 'suresh.pillai@nexusmart.in',  role: 'cashier', store: 'NexusMart — Indiranagar',  status: 'active',   lastLogin: '2024-03-21T09:05:00Z', salesCount: 198  },
  { id: 'e7', name: 'Divya Reddy',    email: 'divya.reddy@nexusmart.in',    role: 'cashier', store: 'NexusMart — Indiranagar',  status: 'inactive', lastLogin: '2024-03-18T14:20:00Z', salesCount: 143  },
  { id: 'e8', name: 'Arun Kumar',     email: 'arun.kumar@nexusmart.in',     role: 'manager', store: 'NexusMart — Whitefield',   status: 'active',   lastLogin: '2024-03-21T08:40:00Z', salesCount: null },
  { id: 'e9', name: 'Pooja Iyer',     email: 'pooja.iyer@nexusmart.in',     role: 'cashier', store: 'NexusMart — Whitefield',   status: 'active',   lastLogin: '2024-03-21T09:10:00Z', salesCount: 221  },
]

// ── RECENT ORDERS ─────────────────────────────────────────────────────────────
export const RECENT_ORDERS = [
  { id: 'ORD-214001', cashier: 'Ananya Singh',  store: 'Koramangala', items: 4, total: 892,  payMethod: 'upi',  time: '09:14 AM' },
  { id: 'ORD-214002', cashier: 'Karthik Rajan', store: 'Koramangala', items: 2, total: 138,  payMethod: 'cash', time: '09:11 AM' },
  { id: 'ORD-214003', cashier: 'Suresh Pillai', store: 'Indiranagar',  items: 6, total: 1247, payMethod: 'card', time: '09:09 AM' },
  { id: 'ORD-214004', cashier: 'Pooja Iyer',    store: 'Whitefield',   items: 3, total: 465,  payMethod: 'upi',  time: '09:07 AM' },
  { id: 'ORD-214005', cashier: 'Ananya Singh',  store: 'Koramangala', items: 1, total: 55,   payMethod: 'cash', time: '09:02 AM' },
  { id: 'ORD-214006', cashier: 'Karthik Rajan', store: 'Koramangala', items: 7, total: 2140, payMethod: 'upi',  time: '08:58 AM' },
  { id: 'ORD-214007', cashier: 'Suresh Pillai', store: 'Indiranagar',  items: 2, total: 330,  payMethod: 'card', time: '08:54 AM' },
]

// ── HOURLY HEATMAP ────────────────────────────────────────────────────────────
export const HOURLY_SALES = [
  { hour: '8AM',  mon: 12, tue: 15, wed: 10, thu: 18, fri: 22, sat: 35, sun: 28 },
  { hour: '9AM',  mon: 28, tue: 32, wed: 25, thu: 35, fri: 42, sat: 65, sun: 55 },
  { hour: '10AM', mon: 45, tue: 48, wed: 42, thu: 52, fri: 58, sat: 88, sun: 75 },
  { hour: '11AM', mon: 52, tue: 55, wed: 50, thu: 62, fri: 72, sat: 95, sun: 85 },
  { hour: '12PM', mon: 68, tue: 72, wed: 65, thu: 78, fri: 88, sat: 110, sun: 98 },
  { hour: '1PM',  mon: 75, tue: 78, wed: 72, thu: 85, fri: 95, sat: 120, sun: 105 },
  { hour: '2PM',  mon: 58, tue: 62, wed: 55, thu: 68, fri: 78, sat: 98,  sun: 88 },
  { hour: '3PM',  mon: 48, tue: 52, wed: 45, thu: 58, fri: 68, sat: 85,  sun: 75 },
  { hour: '4PM',  mon: 55, tue: 58, wed: 52, thu: 65, fri: 78, sat: 95,  sun: 82 },
  { hour: '5PM',  mon: 72, tue: 75, wed: 68, thu: 82, fri: 95, sat: 115, sun: 102 },
  { hour: '6PM',  mon: 85, tue: 88, wed: 80, thu: 95, fri: 112, sat: 135, sun: 118 },
  { hour: '7PM',  mon: 78, tue: 82, wed: 75, thu: 88, fri: 105, sat: 128, sun: 112 },
  { hour: '8PM',  mon: 55, tue: 58, wed: 52, thu: 62, fri: 75,  sat: 92,  sun: 80  },
  { hour: '9PM',  mon: 30, tue: 32, wed: 28, thu: 35, fri: 42,  sat: 55,  sun: 48  },
]
