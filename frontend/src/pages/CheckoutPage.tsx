import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../context/CartContext';
import {
  calculateShippingPreview,
  formatVnd,
  validateCheckoutFields,
} from '../utils/format';

export function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const shipping = calculateShippingPreview(subtotal);
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="container page-main">
        <div className="panel">
          <p style={{ marginTop: 0 }}>Your cart is empty.</p>
          <Link to="/" className="btn btn-primary">
            Browse devices
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const fieldErrors = validateCheckoutFields({ name, phone, email, address });
    setErrors(fieldErrors);
    setSubmitError(null);
    if (Object.keys(fieldErrors).length > 0) return;

    setSubmitting(true);
    try {
      const order = await api.createOrder({
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        customer_email: email.trim(),
        customer_address: address.trim(),
        items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
      });
      clearCart();
      navigate('/confirmation', { state: { order } });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-main">
      <h1 className="page-title">Checkout</h1>
      <p className="page-subtitle">Pay on delivery. No online payment required.</p>

      <div className="cart-layout">
        <form className="panel" onSubmit={handleSubmit} noValidate>
          {submitError && <div className="alert-banner">{submitError}</div>}

          <div style={{ marginBottom: 14 }}>
            <label htmlFor="customer-name" className="field-label">
              Full name
            </label>
            <input
              id="customer-name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {errors.name && <div className="field-error">{errors.name}</div>}
          </div>

          <div style={{ marginBottom: 14 }}>
            <label htmlFor="customer-phone" className="field-label">
              Phone number (10 digits starting with 0)
            </label>
            <input
              id="customer-phone"
              className="input mono"
              placeholder="0901234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            {errors.phone && <div className="field-error">{errors.phone}</div>}
          </div>

          <div style={{ marginBottom: 14 }}>
            <label htmlFor="customer-email" className="field-label">
              Email
            </label>
            <input
              id="customer-email"
              type="email"
              className="input"
              placeholder="name@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <div className="field-error">{errors.email}</div>}
          </div>

          <div style={{ marginBottom: 18 }}>
            <label htmlFor="customer-address" className="field-label">
              Delivery address
            </label>
            <textarea
              id="customer-address"
              className="textarea"
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            {errors.address && <div className="field-error">{errors.address}</div>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Placing order...' : 'Place order'}
          </button>
        </form>

        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Order summary</h2>
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="summary-row">
              <span>
                {product.name} × {quantity}
              </span>
              <span className="mono">{formatVnd(product.price * quantity)}</span>
            </div>
          ))}
          <hr style={{ border: 'none', height: 1, background: 'var(--bg)', margin: '12px 0' }} />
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
        </div>
      </div>
    </div>
  );
}
