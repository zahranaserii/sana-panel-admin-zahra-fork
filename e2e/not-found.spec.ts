import { expect, test } from '@playwright/test';

for (const signedIn of [false, true]) {
  test(`unknown route outside the panel layout (signed in: ${signedIn})`, async ({
    page,
    context,
    baseURL,
  }) => {
    if (signedIn) {
      await context.addCookies([
        { name: 'sana_token', value: 'mock-token-admin', url: new URL('/', baseURL).origin },
      ]);
    }
    await page.goto('/unknown/nested-page');
    await expect(page.getByRole('heading', { name: 'صفحه پیدا نشد' })).toBeVisible();
    await expect(page.getByRole('navigation')).toHaveCount(0);
    await page.getByRole('button', { name: 'بازگشت به خانه' }).click();
    await expect(page).toHaveURL(new URL(signedIn ? '/' : '/login', baseURL).href);
  });
}
