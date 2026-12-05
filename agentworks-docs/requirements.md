# Requirements Analysis — Take Ownership Web Shop

**Detail level:** Lean  
**Intent check:** Build a local full-stack refurbished electronics web shop (Store + Admin) with Python/FastAPI + SQLite (SQLAlchemy Core) backend and React/TypeScript/Vite frontend, seeded from `seed/seed-products.json` and styled per `docs/BRAND.md`.

## Functional Requirements

### Store
- **FR-01 Product catalog & home grid:** Display products with photo, name, formatted price (`190.000 ₫`), condition grade badge (`A`, `B`, `C`, `Parts`), and battery percentage number (or N/A for accessories). Sold-out items (`stock == 0`) show "Sold out".
- **FR-02 Search & filters:** Case-insensitive search by product name; filter by category (`laptop`, `dien-thoai`, `may-tinh-bang`, `phu-kien`) and grade (`A`, `B`, `C`, `Parts`); sort by price or battery (extra).
- **FR-03 Product detail:** Show photo, description, price, condition grade with meaning, battery bar + percentage, stock count, quantity picker (1..stock), and add-to-cart button (disabled if sold out).
- **FR-04 Cart:** Persistent item count in header (sum of quantities); view/update quantities (capped at stock), remove lines, view subtotal, shipping (`0 ₫` if subtotal >= `500.000 ₫`, else `30.000 ₫`), and total. Persist cart across browser refreshes (`localStorage`).
- **FR-05 Checkout & confirmation:** Form requiring name, phone (10 digits starting with `0`), email (`name@domain.com`), and address. Validate required fields and format; create order on backend, decrement stock atomically, clear cart, and display confirmation with order code and total.
- **FR-06 Order lookup (extra):** Allow customers to look up orders by phone number.

### Admin
- **FR-07 Overview (extra):** Show revenue (sum of non-cancelled orders including shipping), total order count, and low-stock products (`stock <= 3`).
- **FR-08 Products management:** List all products with grade and battery; add new product (optional photo from `seed/images/` or none) and edit existing product; delete product with confirmation (extra).
- **FR-09 Orders management:** List orders newest first with order code, customer, total, and status (`New`, `Shipping`, `Completed`, `Cancelled`); update order status, restoring stock when moved to `Cancelled` (extra).

## Non-Functional & Constraints
- **Stack:** Python 3.12 (`uv`), FastAPI, SQLAlchemy Core (no raw SQL), SQLite; React + TypeScript + Vite (`frontend/`); Vitest, pytest, Playwright (`channel: 'chrome'`).
- **Commands:** `npm install`, `npm run dev`, `npm run seed`, `npm test` at repo root.
- **Offline-ready:** Runs locally with `npm run dev` (except Google Fonts).
- **Brand:** Instrument Sans, Instrument Serif, JetBrains Mono; Sea Green `#06D6A0`, Marigold `#FFC145`, Coral `#F78C6B`, Cerulean `#118AB2`, Raspberry `#EF476F`, Midnight `#073B4C`, background `#F0F4F5`.
