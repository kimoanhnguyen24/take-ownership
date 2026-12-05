import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { AdminNav } from '../components/AdminNav';
import { GradeBadge } from '../components/GradeBadge';
import type { AdminOverview, CategorySlug, GradeCode, MetaResponse, Product } from '../types';
import { CATEGORY_LABELS, formatVnd } from '../utils/format';

interface ProductFormState {
  name: string;
  category: CategorySlug;
  grade: GradeCode;
  battery: string;
  price: string;
  stock: string;
  image: string;
  description: string;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  category: 'laptop',
  grade: 'A',
  battery: '90',
  price: '5000000',
  stock: '1',
  image: '',
  description: '',
};

export function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [meta, setMeta] = useState<MetaResponse | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

  const loadAll = async () => {
    const [prods, ov, m] = await Promise.all([
      api.getProducts(),
      api.getAdminOverview(),
      api.getMeta(),
    ]);
    setProducts(prods);
    setOverview(ov);
    setMeta(m);
  };

  useEffect(() => {
    loadAll().catch((err) => setError(err instanceof Error ? err.message : 'Failed to load'));
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      category: p.category,
      grade: p.grade,
      battery: p.battery !== null ? String(p.battery) : '',
      price: String(p.price),
      stock: String(p.stock),
      image: p.image ?? '',
      description: p.description,
    });
    setError(null);
    setShowForm(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const payload = {
      name: form.name.trim(),
      category: form.category,
      grade: form.grade,
      battery: form.category === 'phu-kien' ? null : Number(form.battery),
      price: Number(form.price),
      stock: Number(form.stock),
      image: form.image || null,
      description: form.description.trim(),
    };
    try {
      if (editingId) {
        await api.updateProduct(editingId, payload);
      } else {
        await api.createProduct(payload);
      }
      setShowForm(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save product');
    }
  };

  const handleDelete = async (product: Product) => {
    try {
      await api.deleteProduct(product.id);
      setConfirmDelete(null);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete product');
    }
  };

  return (
    <div className="container page-main">
      <div className="meta-row" style={{ marginBottom: 12 }}>
        <div>
          <h1 className="page-title">Admin · Products</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            Manage inventory, grades, battery health and overview.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          + Add product
        </button>
      </div>

      <AdminNav />

      {overview && (
        <div className="stats-grid">
          <div className="panel">
            <div className="stat-label">Revenue (excluding cancelled)</div>
            <div className="stat-value mono">{formatVnd(overview.revenue)}</div>
          </div>
          <div className="panel">
            <div className="stat-label">Total orders</div>
            <div className="stat-value mono">{overview.order_count}</div>
          </div>
          <div className="panel">
            <div className="stat-label">Low stock (≤ 3)</div>
            <div className="stat-value mono">{overview.low_stock_products.length}</div>
          </div>
        </div>
      )}

      {error && <div className="alert-banner">{error}</div>}

      {showForm && (
        <form className="panel" onSubmit={handleSave} style={{ marginBottom: 24 }}>
          <h2 style={{ marginTop: 0 }}>{editingId ? 'Edit product' : 'Add product'}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label className="field-label" htmlFor="prod-name">Name</label>
              <input
                id="prod-name"
                className="input"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <label className="field-label" htmlFor="prod-category">Category</label>
              <select
                id="prod-category"
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as CategorySlug })}
              >
                {(meta?.categories ?? []).map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {CATEGORY_LABELS[c.slug] ?? c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="prod-grade">Condition grade</label>
              <select
                id="prod-grade"
                className="select"
                value={form.grade}
                onChange={(e) => setForm({ ...form, grade: e.target.value as GradeCode })}
              >
                <option value="A">A (Like new)</option>
                <option value="B">B (Light wear)</option>
                <option value="C">C (Visible wear)</option>
                <option value="Parts">Parts (For parts)</option>
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="prod-battery">
                Battery % {form.category === 'phu-kien' ? '(not used for accessories)' : ''}
              </label>
              <input
                id="prod-battery"
                type="number"
                className="input mono"
                min={0}
                max={100}
                disabled={form.category === 'phu-kien'}
                required={form.category !== 'phu-kien'}
                value={form.category === 'phu-kien' ? '' : form.battery}
                onChange={(e) => setForm({ ...form, battery: e.target.value })}
              />
            </div>

            <div>
              <label className="field-label" htmlFor="prod-price">Price (VND)</label>
              <input
                id="prod-price"
                type="number"
                className="input mono"
                min={0}
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>

            <div>
              <label className="field-label" htmlFor="prod-stock">Stock</label>
              <input
                id="prod-stock"
                type="number"
                className="input mono"
                min={0}
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </div>

            <div>
              <label className="field-label" htmlFor="prod-image">Photo (optional)</label>
              <select
                id="prod-image"
                className="select"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
              >
                <option value="">No photo</option>
                {(meta?.images ?? []).map((img) => (
                  <option key={img} value={img}>
                    {img}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="prod-desc">Description</label>
              <input
                id="prod-desc"
                className="input"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button type="submit" className="btn btn-primary">
              Save product
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {confirmDelete && (
        <div className="panel" style={{ marginBottom: 20 }}>
          <p style={{ marginTop: 0 }}>
            Delete <strong>{confirmDelete.name}</strong>? This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => handleDelete(confirmDelete)}
            >
              Confirm delete
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setConfirmDelete(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Grade</th>
              <th>Battery</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td style={{ fontWeight: 600 }}>{p.name}</td>
                <td>{CATEGORY_LABELS[p.category]}</td>
                <td>
                  <GradeBadge grade={p.grade} />
                </td>
                <td className="mono">{p.battery !== null ? `${p.battery}%` : '—'}</td>
                <td className="mono">{formatVnd(p.price)}</td>
                <td className="mono">{p.stock}</td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => openEdit(p)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setConfirmDelete(p)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
