import { useEffect, useState } from 'react';
import { api } from '../api';
import { AdminNav } from '../components/AdminNav';
import type { Order, OrderStatus } from '../types';
import { formatVnd } from '../utils/format';

const STATUSES: OrderStatus[] = ['New', 'Shipping', 'Completed', 'Cancelled'];

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = async () => {
    const data = await api.getOrders();
    setOrders(data);
  };

  useEffect(() => {
    loadOrders().catch((err) => setError(err instanceof Error ? err.message : 'Failed to load'));
  }, []);

  const handleStatusChange = async (orderId: number, status: OrderStatus) => {
    setError(null);
    try {
      const updated = await api.updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status');
    }
  };

  return (
    <div className="container page-main">
      <h1 className="page-title">Admin · Orders</h1>
      <p className="page-subtitle">Newest orders first. Cancelling an order restores stock.</p>

      <AdminNav />

      {error && <div className="alert-banner">{error}</div>}

      <div className="panel table-wrap">
        {orders.length === 0 ? (
          <p style={{ margin: 0 }}>No orders yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Order code</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="mono" style={{ fontWeight: 600 }}>
                    {o.order_code}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{o.customer_name}</div>
                    <div className="mono" style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                      {o.customer_phone}
                    </div>
                  </td>
                  <td>
                    {o.items.map((i) => `${i.product_name} × ${i.quantity}`).join(', ')}
                  </td>
                  <td className="mono">{formatVnd(o.total)}</td>
                  <td>
                    <select
                      className="select"
                      value={o.status}
                      aria-label={`Status for ${o.order_code}`}
                      onChange={(e) => handleStatusChange(o.id, e.target.value as OrderStatus)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
