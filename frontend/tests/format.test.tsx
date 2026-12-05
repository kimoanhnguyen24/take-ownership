import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BatteryBar } from '../src/components/BatteryBar';
import { GradeBadge } from '../src/components/GradeBadge';
import {
  calculateShippingPreview,
  formatVnd,
  validateCheckoutFields,
} from '../src/utils/format';

describe('formatVnd and shipping preview', () => {
  it('formats VND with dot separators', () => {
    expect(formatVnd(190000)).toBe('190.000 ₫');
    expect(formatVnd(14900000)).toBe('14.900.000 ₫');
  });

  it('applies free shipping from 500,000 VND', () => {
    expect(calculateShippingPreview(190000)).toBe(30000);
    expect(calculateShippingPreview(500000)).toBe(0);
  });

  it('validates checkout fields', () => {
    const emptyErrors = validateCheckoutFields({
      name: '',
      phone: '123',
      email: 'bad',
      address: '',
    });
    expect(emptyErrors.name).toBeDefined();
    expect(emptyErrors.phone).toBeDefined();
    expect(emptyErrors.email).toBeDefined();
    expect(emptyErrors.address).toBeDefined();

    const validErrors = validateCheckoutFields({
      name: 'Nguyen Van A',
      phone: '0901234567',
      email: 'a@example.com',
      address: '123 Le Loi',
    });
    expect(Object.keys(validErrors)).toHaveLength(0);
  });
});

describe('GradeBadge and BatteryBar', () => {
  it('renders grade badge with meaning when requested', () => {
    render(<GradeBadge grade="A" showMeaning />);
    expect(screen.getByText(/Grade A/)).toBeInTheDocument();
    expect(screen.getByText(/Like new/)).toBeInTheDocument();
  });

  it('renders battery percentage and handles null for accessories', () => {
    const { rerender } = render(<BatteryBar battery={89} />);
    expect(screen.getByText('89%')).toBeInTheDocument();

    rerender(<BatteryBar battery={null} />);
    expect(screen.getByText('No battery')).toBeInTheDocument();
  });
});
