import { NavLink } from 'react-router-dom';

export function AdminNav() {
  return (
    <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
      <NavLink
        to="/admin/products"
        className={({ isActive }) => `btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
      >
        Products
      </NavLink>
      <NavLink
        to="/admin/orders"
        className={({ isActive }) => `btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
      >
        Orders
      </NavLink>
    </div>
  );
}
