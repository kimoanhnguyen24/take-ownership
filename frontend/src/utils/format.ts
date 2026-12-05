import type { CategorySlug, GradeCode } from '../types';

export const FREE_SHIPPING_THRESHOLD = 500_000;
export const STANDARD_SHIPPING_FEE = 30_000;

export function formatVnd(amount: number): string {
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formatted} ₫`;
}

export function calculateShippingPreview(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

export const GRADE_MEANINGS: Record<GradeCode, string> = {
  A: 'Like new',
  B: 'Light wear',
  C: 'Visible wear',
  Parts: 'For parts',
};

export const CATEGORY_LABELS: Record<CategorySlug, string> = {
  laptop: 'Laptop',
  'dien-thoai': 'Phone',
  'may-tinh-bang': 'Tablet',
  'phu-kien': 'Accessory',
};

export function validateCheckoutFields(fields: {
  name: string;
  phone: string;
  email: string;
  address: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!fields.name.trim()) {
    errors.name = 'Name is required';
  }
  if (!fields.phone.trim()) {
    errors.phone = 'Phone number is required';
  } else if (!/^0\d{9}$/.test(fields.phone.trim())) {
    errors.phone = 'Phone must be 10 digits starting with 0';
  }
  if (!fields.email.trim()) {
    errors.email = 'Email is required';
  } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fields.email.trim())) {
    errors.email = 'Invalid email address';
  }
  if (!fields.address.trim()) {
    errors.address = 'Address is required';
  }
  return errors;
}
