import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { calculateShippingPreview, formatVnd } from '../utils/format';

export function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const shipping = calculateShippingPreview(subtotal);
  const total = subtotal + shipping;

  return (
    <div className="container page-main">
      <h1 className="page-title">Your cart</h1>
      <p className="page-subtitle">Free shipping on orders from 500.000 ₫.</p>

      {items.length === 0 ? (
        <div className="panel">
          <p style={{ marginTop: 0 }}>Your cart is empty.</p>
          <Link to="/" className="btn btn-primary">
            Browse devices
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="panel table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Line total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map(({ product, quantity }) => (
                  <tr key={product.id}>
                    <td>
                      <Link to={`/products/${product.id}`} style={{ fontWeight: 600 }}>
                        {product.name}
                      </Link>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                        Stock: {product.stock}
                      </div>
                    </td>
                    <td className="mono">{formatVnd(product.price)}</td>
                    <td>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          aria-label={`Decrease ${product.name}`}
                        >
                          -
                        </button>
                        <span className="mono" data-testid={`qty-${product.id}`}>
                          {quantity}
                        </span>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={quantity >= product.stock}
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          aria-label={`Increase ${product.name}`}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="mono">{formatVnd(product.price * quantity)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removeItem(product.id)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="panel">
            <h2 style={{ marginTop: 0 }}>Summary</h2>
            <div className="summary-row">
              <span>Subtotal</span>
              <span className="mono">{formatVnd(subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className="mono">{shipping === 0 ? 'Free (0 ₫)' : formatVnd(shipping)}</span>
            </div>
            <div className="summary-row summary-total">
              <span>Total</span>
              <span className="mono">{formatVnd(total)}</span>
            </div>

            <Link
              to="/checkout"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 16 }}
            >
              Proceed to checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
