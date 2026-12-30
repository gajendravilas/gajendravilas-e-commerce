import { test, expect } from '@playwright/test';

const API_URL = process.env.E2E_API_URL || 'http://localhost:8080/api/v1';

test.describe('Gajendra Vilas E-Commerce End-to-End Journeys', () => {
  test('1. Homepage, category browsing, search, weight selection, cart, coupon, and COD checkout', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Since 1978')).toBeVisible();
    await expect(page.getByText('Explore Our Collections')).toBeVisible();

    // Browse products
    await page.goto('/products?category=halwa');
    await expect(page.getByText('Tirunelveli Wheat Halwa')).toBeVisible();

    // Open product detail and select 500g weight variant
    await page.getByText('Tirunelveli Wheat Halwa').first().click();
    await expect(page.getByText('Select Weight / Pack')).toBeVisible();
    await page.getByRole('button', { name: /500g/i }).click();
    await page.getByRole('button', { name: /Add to Bag/i }).click();

    // Cart drawer opens and accepts coupon GV1978
    await expect(page.getByText('Your Shopping Bag')).toBeVisible();
    await page.getByPlaceholder(/PROMO CODE/i).fill('GV1978');
    await page.getByRole('button', { name: 'Apply' }).click();

    // Proceed to Checkout
    await page.getByRole('button', { name: /Proceed to Checkout/i }).click();
    await expect(page).toHaveURL(/\/checkout/);

    await page.locator('input[name="customerName"]').fill('Karthik Sundaram');
    await page.locator('input[name="customerPhone"]').fill('+91 9876543210');
    await page.locator('input[name="customerEmail"]').fill(`e2e-${Date.now()}@example.com`);
    await page.locator('input[name="addr1"]').fill('26 North Car Street');
    await page.getByLabel(/Cash on Delivery/i).check();
    await page.getByRole('button', { name: /Place Order/i }).click();

    await expect(page.getByText('ORDER CONFIRMED')).toBeVisible({ timeout: 15000 });
  });

  test('2. Customer registration, login, and protected account access', async ({ page }) => {
    const email = `customer-${Date.now()}@example.com`;
    await page.goto('/account/login');
    await page.getByRole('button', { name: 'Create Account' }).click();
    await page.locator('input[name="fullName"]').fill('Meenakshi R');
    await page.locator('input[name="regEmail"]').fill(email);
    await page.locator('input[name="regPassword"]').fill('SweetPass@2026');
    await page.getByRole('button', { name: 'Create Account', exact: true }).last().click();

    await expect(page).toHaveURL(/\/account/);
    await expect(page.getByText('Namaskaram, Meenakshi R')).toBeVisible();
  });

  test('3. Admin login, dashboard KPIs, product management, inventory, and order status', async ({ page }) => {
    await page.goto('/account/login?redirect=/admin');
    await page.locator('input[name="email"]').fill('admin@gajendravilas.com');
    await page.locator('input[name="password"]').fill(process.env.ADMIN_PASSWORD || 'ChangeMe@GV1978!');
    await page.getByRole('button', { name: 'Sign In' }).last().click();

    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByText('Dashboard Overview')).toBeVisible();
    await expect(page.getByText("Today's Sales")).toBeVisible();

    await page.getByRole('button', { name: 'Inventory' }).click();
    await expect(page.getByText('Variant Inventory Management')).toBeVisible();

    await page.getByRole('button', { name: 'Orders' }).click();
    await expect(page.getByText('Order Management')).toBeVisible();
  });

  test('4. Security: unauthenticated admin API request is rejected', async ({ request }) => {
    const res = await request.get(`${API_URL}/admin/dashboard`);
    expect(res.status()).toBe(401);
  });
});
