# Submission — Take Ownership Web Shop

## App URL
- Store: http://localhost:5173
- Admin: http://localhost:5173/admin/products
- Backend API: http://localhost:8000

## Team Members
- (Điền tên thành viên nhóm của bạn tại đây trước khi nộp)

## Extras Implemented
1. **Sort products**: Sort by price (low-to-high / high-to-low) and battery health (high-to-low / low-to-high).
2. **Persistent cart**: Cart state persists across browser refreshes via `localStorage`.
3. **Strict checkout validation**: Enforces 10-digit Vietnamese phone numbers starting with `0` and valid email format on both client and server.
4. **Admin product deletion**: Delete products in Admin with an inline confirmation prompt.
5. **Admin order status updates & stock restoration**: Update status (`New`, `Shipping`, `Completed`, `Cancelled`); moving an order to `Cancelled` restores its item quantities back to stock.
6. **Customer order lookup**: `/orders` page allows customers to look up their orders and statuses by phone number.
7. **Admin overview**: Displays total revenue (excluding cancelled orders), total order count, and low-stock alert count (`stock <= 3`).

## What Isn't Finished
- Nothing from the core requirements is unfinished; all 8 success criteria and 7 extras are implemented and verified.

## Extra Setup Steps
- None beyond the standard `npm install`, `npm run seed`, `npm run dev`, and `npm test` commands.
