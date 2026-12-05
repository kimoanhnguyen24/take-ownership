import { expect, test } from '@playwright/test';

test('customer can browse, add to cart, checkout, and see order in admin', async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  await page.goto('/');
  await expect(page.locator('[data-testid^="product-card-"]')).toHaveCount(10);

  // Open Sạc USB-C 20 W (190.000 ₫)
  await page.getByTestId('product-card-d09').click();
  await expect(page.getByRole('heading', { name: 'Sạc USB-C 20 W' })).toBeVisible();

  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');

  await page.getByRole('link', { name: /Cart/ }).click();
  await expect(page.getByText('190.000 ₫').first()).toBeVisible();
  await expect(page.getByText('30.000 ₫')).toBeVisible();

  // Increase quantity to 3 (570.000 ₫ -> free shipping)
  await page.getByRole('button', { name: 'Increase Sạc USB-C 20 W' }).click();
  await page.getByRole('button', { name: 'Increase Sạc USB-C 20 W' }).click();
  await expect(page.getByTestId('qty-d09')).toHaveText('3');
  await expect(page.getByText('Free (0 ₫)')).toBeVisible();

  await page.getByRole('link', { name: 'Proceed to checkout' }).click();
  await page.getByLabel('Full name').fill('Tran Minh Khoa');
  await page.getByLabel(/Phone number/).fill('0901234567');
  await page.getByLabel('Email').fill('khoa@example.com');
  await page.getByLabel('Delivery address').fill('45 Nguyen Hue, District 1');
  await page.getByRole('button', { name: 'Place order' }).click();

  await expect(page.getByTestId('order-code')).toContainText('TO-');
  await expect(page.getByTestId('order-total')).toHaveText('570.000 ₫');
  const orderCode = (await page.getByTestId('order-code').innerText()).trim();

  // Verify order appears in Admin Orders
  await page.getByRole('link', { name: 'Admin' }).click();
  await page.getByRole('link', { name: 'Orders' }).click();
  await expect(page.getByText(orderCode)).toBeVisible();

  expect(consoleErrors).toEqual([]);
});
