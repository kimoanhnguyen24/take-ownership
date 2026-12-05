import { Link, useLocation } from 'react-router-dom';
import type { Order } from '../types';
import { formatVnd } from '../utils/format';

export function ConfirmationPage() {
  const location = useLocation();
  const order = (location.state as { order?: Order } | null)?.order;

  if (!order) {
    return (
      <div className="container page-main">
        <div className="panel">
          <h1 className="page-title">Order confirmation</h1>
          <p>No recent order details found.</p>
          <Link to="/" className="btn btn-primary">
            Back to store
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-main">
      <div className="panel" style={{ maxWidth: 640, margin: '0 auto' }}>
        <span className="grade-badge grade-A" style={{ marginBottom: 12 }}>
          Order received
        </span>
        <h1 className="page-title">Thank you, {order.customer_name}</h1>
        <p className="page-subtitle">
          Order code:{' '}
          <strong className="mono" data-testid="order-code">
            {order.order_code}
          </strong>
        </p>

        <div style={{ marginBottom: 18 }}>
          {order.items.map((item, idx) => (
            <div key={idx} className="summary-row">
              <span>
                {item.product_name} × {item.quantity}
              </span>
              <span className="mono">{formatVnd(item.unit_price * item.quantity)}</span>
            </div>
          ))}
          <div className="summary-row">
            <span>Shipping</span>
            <span className="mono">{formatVnd(order.shipping_fee)}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span className="mono" data-testid="order-total">
              {formatVnd(order.total)}
            </span>
          </div>
        </div>

        <Link to="/" className="btn btn-primary">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
