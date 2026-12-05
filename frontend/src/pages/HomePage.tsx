import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { BatteryBar } from '../components/BatteryBar';
import { GradeBadge } from '../components/GradeBadge';
import type { MetaResponse, Product } from '../types';
import { CATEGORY_LABELS, formatVnd } from '../utils/format';

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<MetaResponse | null>(null);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [grade, setGrade] = useState('');
  const [sort, setSort] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getMeta().then(setMeta).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .getProducts({ q, category, grade, sort })
      .then((data) => {
        if (!cancelled) {
          setProducts(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load products');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [q, category, grade, sort]);

  return (
    <div className="container page-main">
      <h1 className="page-title">Checked refurbished devices</h1>
      <p className="page-subtitle">
        Every device shows its cosmetic grade and measured battery health.
      </p>

      <div className="panel filters-bar">
        <input
          type="search"
          className="input"
          placeholder="Search by device name..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search products"
        />

        <select
          className="select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {(meta?.categories ?? []).map((c) => (
            <option key={c.slug} value={c.slug}>
              {CATEGORY_LABELS[c.slug] ?? c.name}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          aria-label="Filter by grade"
        >
          <option value="">All grades</option>
          {(meta?.grades ?? []).map((g) => (
            <option key={g.code} value={g.code}>
              Grade {g.code}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort products"
        >
          <option value="">Default order</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="battery_desc">Battery: high to low</option>
          <option value="battery_asc">Battery: low to high</option>
        </select>
      </div>

      {error && <div className="alert-banner">{error}</div>}

      {loading ? (
        <div className="panel">Loading devices...</div>
      ) : products.length === 0 ? (
        <div className="panel">No devices match your filters.</div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <Link
              key={product.id}
              to={`/products/${product.id}`}
              className="product-card"
              data-testid={`product-card-${product.id}`}
            >
              <div className="product-thumb-wrap">
                {product.image ? (
                  <img
                    src={`/${product.image}`}
                    alt={product.name}
                    className="product-thumb"
                  />
                ) : (
                  <span style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                    No photo
                  </span>
                )}
                {product.stock === 0 && <span className="sold-out-pill">Sold out</span>}
              </div>

              <div className="product-card-body">
                <div className="meta-row">
                  <GradeBadge grade={product.grade} />
                  <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    {CATEGORY_LABELS[product.category]}
                  </span>
                </div>

                <h2 className="product-card-title">{product.name}</h2>
                <BatteryBar battery={product.battery} />

                <div className="meta-row" style={{ marginTop: 'auto' }}>
                  <span className="product-price mono">{formatVnd(product.price)}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    {product.stock > 0 ? `${product.stock} in stock` : 'Sold out'}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
