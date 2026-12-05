import { useState, type FormEvent } from 'react';
import { api } from '../api';
import type { Order } from '../types';
import { formatVnd } from '../utils/format';

export function OrderLookupPage() {
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await api.getOrders(phone.trim());
      setOrders(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lookup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page-main">
      <h1 className="page-title">Order lookup</h1>
      <p className="page-subtitle">Enter your phone number to check your order status.</p>

      <form
        className="panel"
        onSubmit={handleSearch}
        style={{ display: 'flex', gap: 12, marginBottom: 20, maxWidth: 520 }}
      >
        <input
          className="input mono"
          placeholder="0901234567"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          aria-label="Phone number"
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <div className="alert-banner">{error}</div>}

      {orders !== null && (
        <div className="panel table-wrap">
          {orders.length === 0 ? (
            <p style={{ margin: 0 }}>No orders found for this phone number.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Order code</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>{o.order_code}</td>
                    <td>{new Date(o.created_at).toLocaleString()}</td>
                    <td>
                      {o.items.map((i) => `${i.product_name} × ${i.quantity}`).join(', ')}
                    </td>
                    <td className="mono">{formatVnd(o.total)}</td>
                    <td>
                      <span className="grade-badge grade-B">{o.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
