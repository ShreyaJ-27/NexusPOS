# NexusPOS — Full Stack Integration

## Project Structure
```
project/
├── backend/           → Express + MongoDB API       (port 5000)
├── frontend/          → POS Terminal (Member 1)     (port 3000)
└── admin-dashboard/   → Admin Dashboard (Member 3)  (port 3001)
```

---

## Quick Start

### Step 1 — Start MongoDB
Make sure MongoDB is running locally:
```bash
# macOS
brew services start mongodb-community

# Windows — MongoDB Compass or run mongod.exe

# Ubuntu
sudo systemctl start mongod
```

### Step 2 — Start Backend
```bash
cd backend
npm install
npm run seed        # ← seeds 16 products + admin + cashier user
npm run dev         # → http://localhost:5000
```

### Step 3 — Start POS Frontend
```bash
cd frontend
npm install
npm run dev         # → http://localhost:3000
```

### Step 4 — Start Admin Dashboard
```bash
cd admin-dashboard
npm install
npm run dev         # → http://localhost:3001
```

---

## Login Credentials

| Role    | Email                      | Password    | Access           |
|---------|----------------------------|-------------|------------------|
| Admin   | admin@nexusmart.in         | admin123    | Full access      |
| Cashier | cashier@nexusmart.in       | cashier123  | POS only         |

---

## API Endpoints (Backend)

| Method | Route                        | Auth     | Description                    |
|--------|------------------------------|----------|--------------------------------|
| POST   | /api/auth/register           | None     | Create user                    |
| POST   | /api/auth/login              | None     | Get JWT token                  |
| GET    | /api/products                | None     | All products (paginated)       |
| GET    | /api/products/search?keyword | None     | Search by name/sku/category    |
| GET    | /api/products/low-stock      | None     | Products with stock < 10       |
| GET    | /api/products/barcode/:code  | None     | Lookup by barcode              |
| POST   | /api/products/create         | Admin    | Create product                 |
| POST   | /api/products/bulk-price     | Admin    | Update multiple prices         |
| PUT    | /api/products/:id            | Admin    | Update product                 |
| DELETE | /api/products/:id            | Admin    | Delete product                 |
| POST   | /api/orders/create           | None     | Create order + decrement stock |
| GET    | /api/orders                  | None     | All orders (populated)         |
| GET    | /api/reports/dashboard       | None     | Full dashboard stats           |
| GET    | /api/reports/sales?date=     | None     | Sales for a specific date      |

---

## How Full Integration Works

```
[MongoDB Database]
       ↕ Mongoose
[Express Backend :5000]
       ↕ axios
[POS Frontend :3000]  ←──localStorage bridge──→  [Admin Dashboard :3001]
```

### Flow 1: POS Sale → Backend → Admin

1. Cashier adds products to cart, clicks "Confirm Payment"
2. `PaymentModal` calls `POST /api/orders/create`
   - Backend validates stock, decrements each product's `stock` field in MongoDB
   - Returns populated order
3. Order is also written to `localStorage` bridge
4. Admin Dashboard `RecentOrders` component reads bridge → shows order with green "live" badge
5. Admin Dashboard `Dashboard` calls `GET /api/reports/dashboard` every 30s → stats update

### Flow 2: Admin Price Change → POS

1. Admin opens Pricing page → `GET /api/products` loads all products
2. Admin edits prices → clicks Save
3. `POST /api/products/bulk-price` updates prices in MongoDB
4. Simultaneously writes to `localStorage` bridge
5. POS `ProductSearch` subscribes to bridge → shows new price with ⚡ badge instantly

### Flow 3: Offline Mode

If backend is offline:
- POS loads `MOCK_PRODUCTS` from `api.js` and works normally
- Orders are saved to in-memory `MOCK_ORDERS` and localStorage bridge
- Admin Dashboard shows demo data with "Backend offline" status badge
- Everything reconnects automatically when backend comes back up

---

## What was fixed in Backend

| File | Problem | Fix |
|------|---------|-----|
| `userModel.js` | `module.exports` written twice → crashes on startup | Removed duplicate |
| `productController.js` | `getSalesByDate` exported, then `module.exports` overwritten → only last export worked | Cleaned up exports |
| `authMiddleware.js` | Only accepted raw token, not `Bearer <token>` | Now supports both formats |
| `reportController.js` | Only returned 4 basic fields | Added `todayRevenue`, `paymentSplit`, `dailyRevenue`, `topProducts` |
| `productController.js` | Search only matched `name` | Now searches `name`, `sku`, `category` |

## What was added to Backend

- `POST /api/products/bulk-price` — Admin pricing page
- `src/seed.js` — Seeds 16 products + 2 users
- Pagination on `GET /api/orders`
- Populated product names in order response

---

## Environment Variables

### backend/.env
```
MONGO_URI=mongodb://localhost:27017/retailsync
PORT=5000
JWT_SECRET=your_secret_key_here
```

### frontend/.env
```
VITE_API_URL=http://localhost:5000/api
```

### admin-dashboard/.env
```
VITE_API_URL=http://localhost:5000/api
```
