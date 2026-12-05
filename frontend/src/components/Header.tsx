import { NavLink } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function Header() {
  const { totalItems } = useCart();

  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink to="/" className="brand-link">
          <span className="brand-name">Take Ownership</span>
          <span className="brand-tagline serif-accent">Refurbished, verified</span>
        </NavLink>

        <nav className="nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Store
          </NavLink>
          <NavLink
            to="/orders"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Order lookup
          </NavLink>
          <NavLink
            to="/admin/products"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Admin
          </NavLink>
          <NavLink to="/cart" className="cart-pill" aria-label="Cart">
            <ShoppingBag size={18} />
            <span>Cart</span>
            <span className="cart-count mono" data-testid="cart-count">
              {totalItems}
            </span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
