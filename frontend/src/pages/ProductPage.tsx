import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { BatteryBar } from '../components/BatteryBar';
import { GradeBadge } from '../components/GradeBadge';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';
import { CATEGORY_LABELS, formatVnd } from '../utils/format';

export function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addedNotice, setAddedNotice] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api
      .getProduct(id)
      .then((data) => {
        setProduct(data);
        setQuantity(1);
        setError(null);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="container page-main"><div className="panel">Loading...</div></div>;
  }

  if (error || !product) {
    return (
      <div className="container page-main">
        <div className="panel">
          <p>{error ?? 'Product not found'}</p>
          <Link to="/" className="btn btn-secondary">Back to store</Link>
        </div>
      </div>
    );
  }

  const handleAdd = () => {
    addItem(product, quantity);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2500);
  };

  return (
    <div className="container page-main">
      <div style={{ marginBottom: 16 }}>
        <Link to="/" className="btn btn-secondary btn-sm">
          ← Back to store
        </Link>
      </div>

      <div className="panel detail-layout">
        <div>
          {product.image ? (
            <img src={`/${product.image}`} alt={product.name} className="detail-image" />
          ) : (
            <div
              className="detail-image"
              style={{ height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              No photo
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="meta-row">
            <GradeBadge grade={product.grade} showMeaning />
            <span style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>
              {CATEGORY_LABELS[product.category]}
            </span>
          </div>

          <h1 className="page-title" style={{ marginBottom: 0 }}>{product.name}</h1>

          <div className="product-price mono" style={{ fontSize: '1.6rem' }}>
            {formatVnd(product.price)}
          </div>

          <div>
            <div className="field-label">Battery health</div>
            <BatteryBar battery={product.battery} />
          </div>

          <p style={{ margin: 0 }}>{product.description}</p>

          <div className="mono" style={{ fontSize: '0.95rem' }}>
            Stock: {product.stock > 0 ? `${product.stock} available` : 'Sold out'}
          </div>

          {product.stock > 0 ? (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <label htmlFor="qty-picker" className="field-label" style={{ marginBottom: 0 }}>
                Quantity
              </label>
              <input
                id="qty-picker"
                type="number"
                className="input mono"
                style={{ width: 90 }}
                min={1}
                max={product.stock}
                value={quantity}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isNaN(val)) {
                    setQuantity(Math.max(1, Math.min(product.stock, val)));
                  }
                }}
              />
              <button type="button" className="btn btn-primary" onClick={handleAdd}>
                Add to cart
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn-secondary" disabled>
              Sold out
            </button>
          )}

          {addedNotice && (
            <div
              style={{
                background: 'var(--bg)',
                padding: '10px 14px',
                borderRadius: 10,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>Added to cart.</span>
              <Link to="/cart" className="btn btn-info btn-sm">
                View cart
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
