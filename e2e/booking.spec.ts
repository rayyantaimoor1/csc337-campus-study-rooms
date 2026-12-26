import { expect, test, type Page } from '@playwright/test';

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

async function signIn(page: Page, username: string) {
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').fill('pass1234');
  await page.getByRole('button', { name: 'Sign in' }).click();
}

async function book(page: Page, start: string, end: string, purpose: string) {
  await page.getByLabel('Room', { exact: true }).selectOption('lib-101');
  await page.getByLabel('Date').fill(inDays(7));
  await page.getByLabel('Start time').selectOption(start);
  await page.getByLabel('End time').selectOption(end);
  await page.getByLabel('Purpose').fill(purpose);
  await page.getByRole('button', { name: 'Book room' }).click();
}

test('student1 logs in, creates a booking and sees it in the list', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fdashboard/);
  await signIn(page, 'student1');
  await expect(page).toHaveURL(/\/dashboard$/);

  await book(page, '10:00', '11:00', 'E2E group study');
  const row = page.getByRole('listitem').filter({ hasText: 'E2E group study' });
  await expect(row).toContainText('10:00 to 11:00');
  await expect(row).toContainText('pending');

  // Still there after a reload, so it came from the API and not only from the optimistic cache.
  await page.reload();
  await expect(row).toContainText('pending');

  // An overlapping slot is refused with the API's message, and its row is rolled back.
  await book(page, '10:30', '11:30', 'E2E overlap');
  await expect(page.getByRole('form').getByRole('alert')).toContainText('already booked from 10:00 to 11:00');
  await expect(page.getByRole('listitem').filter({ hasText: 'E2E overlap' })).toHaveCount(0);

  await page.goto('/staff');
  await expect(page).toHaveURL(/\/forbidden$/);
});
