import { expect, test, type Page } from '@playwright/test';

import { changeInitialAdminPassword, completeMockOtp } from './helpers/auth';

const login = async (page: Page, errors: string[]) => {
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`);
  });
  await page.goto('/login');
  await page.getByLabel('نام کاربری').fill('admin');
  await page.getByLabel('رمز عبور').fill('admin');
  await page.getByLabel('کد امنیتی').fill('24125');
  await page.getByRole('button', { name: /ورود/ }).click();
  await changeInitialAdminPassword(page);
  await completeMockOtp(page);
  await expect(page.getByRole('navigation')).toBeVisible();
};

const go = (page: Page, href: string) => page.locator(`nav a[href="${href}"]`).click();

/** با بیشتر از یک شرکت فعال، شرکت خودکار انتخاب نمی‌شود */
const pickCompany = async (page: Page, name: string) => {
  const option = page.locator(
    '.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option',
    { hasText: name },
  );
  // تا رسیدن لیست شرکت‌ها، باز شدن کشویی ممکن است اثر نکند
  await expect(async () => {
    await page.getByRole('combobox', { name: 'انتخاب شرکت' }).click();
    await option.click({ timeout: 2000 });
  }).toPass({ timeout: 20_000 });
};

test('main pages work on the backend models (mock) without errors', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  await login(page, errors);

  // companies
  await go(page, '/companies');
  await expect(page.getByRole('cell', { name: 'شرکت فناوران پارس' })).toBeVisible();
  await expect(page.getByText(/لغوشده در/)).toBeVisible();
  const editCompany = page
    .getByRole('row', { name: /فناوران پارس/ })
    .getByRole('button', { name: /ویرایش/ });
  await editCompany.click();
  const companyDialog = page.getByRole('dialog');
  await expect(page.getByLabel('نام شرکت')).toHaveValue('شرکت فناوران پارس');
  await companyDialog.locator('input[type=file]').setInputFiles({
    name: 'abcdefghijk.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4'),
  });
  await expect(companyDialog.getByText('abcdefghij….pdf', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'ذخیره تغییرات' }).click();
  await expect(page.getByText(/به‌روزرسانی شد/)).toBeVisible();
  await expect(companyDialog).toBeHidden();
  await editCompany.click();
  await expect(companyDialog.getByText('company_ag….pdf', { exact: true })).toBeVisible();
  await companyDialog.getByRole('button', { name: 'انصراف' }).click();
  await expect(companyDialog).toBeHidden();
  await pickCompany(page, 'شرکت فناوران پارس');
  await expect(page.getByText('مستندات ثبت‌شده میانگین موجودی')).toBeVisible();
  await expect(page.getByRole('cell', { name: 'نامه-میانگ….pdf' })).toBeVisible();

  // staff
  await go(page, '/staff');
  await pickCompany(page, 'شرکت فناوران پارس');
  await expect(page.getByRole('cell', { name: 'علی محمدی' })).toBeVisible();
  // فردی که در وام استفاده شده قفل است
  await expect(
    page.getByRole('row', { name: /علی محمدی/ }).getByRole('button', { name: /ویرایش/ }),
  ).toBeDisabled();
  await page
    .getByRole('row', { name: /سارا نوری/ })
    .getByRole('button', { name: /ویرایش/ })
    .click();
  const nationalCode = page.getByRole('dialog').getByLabel('کد ملی');
  await expect(nationalCode).toHaveValue('0056789017');
  await nationalCode.fill('0056789012');
  await expect(page.getByText('کد ملی معتبر نیست')).toBeVisible();
  await nationalCode.fill('۰۰۵۶۷۸۹۰۱۷');
  await expect(nationalCode).toHaveValue('0056789017');
  await page.getByRole('button', { name: 'ذخیره تغییرات' }).click();
  await expect(page.getByText(/ویرایش شد/)).toBeVisible();

  // credit
  await go(page, '/credit');
  await pickCompany(page, 'شرکت فناوران پارس');
  await expect(page.getByText('مانده اعتبار ماه').first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText('درخواست‌های وام این شرکت')).toBeVisible();

  // credit approvals
  await go(page, '/credit-approve');
  await expect(page.getByRole('cell', { name: 'مریم کریمی' })).toBeVisible({ timeout: 20_000 });
  await page
    .getByRole('row', { name: /مریم کریمی/ })
    .getByRole('button', { name: /^check تأیید$/ })
    .click();
  await page.getByRole('dialog').getByLabel('مرحله پس از تأیید').click();
  await page
    .locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option')
    .first()
    .click();
  await page.getByRole('button', { name: 'ثبت تصمیم' }).click();
  await expect(page.getByText(/درخواست تأیید شد/)).toBeVisible();
  await expect(
    page.getByRole('row', { name: /مریم کریمی/ }).getByRole('button', { name: /تغییر مرحله/ }),
  ).toBeVisible();

  // dashboard
  await go(page, '/dashboard');
  await expect(page.getByText('رتبه‌بندی شرکت‌ها')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('button', { name: /خروجی شرکت‌ها$/ })).toBeVisible();

  // base info
  await go(page, '/base-info');
  await expect(page.getByRole('cell', { name: 'نگین میثاق' })).toBeVisible({ timeout: 20_000 });

  expect(errors).toEqual([]);
});

test('invalid personnel search is blocked for a direct URL and a submitted form', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    { name: 'sana_token', value: 'mock-token-admin', url: new URL('/staff', baseURL).origin },
  ]);
  const endpoint = 'Companies/1/Personnel';
  await page.addInitScript((path) => localStorage.setItem('mock-fail-once', path), endpoint);
  await page.goto('/staff?companyId=1&q=bad%3C');
  const search = page.getByPlaceholder('جستجو...');
  await expect(page.getByText(/جستجو حداکثر ۳۰ کاراکتر است/)).toBeVisible();
  await search.fill('bad>');
  await page.getByRole('button', { name: /^(?:search )?جستجو$/ }).click();
  await expect(page).toHaveURL(/q=bad%3C/i);
  expect(await page.evaluate(() => localStorage.getItem('mock-fail-once'))).toBe(endpoint);
  await search.fill('۱۰۱');
  await page.getByRole('button', { name: /^(?:search )?جستجو$/ }).click();
  await expect(page).toHaveURL(/q=101/);
  await page.getByRole('button', { name: /تلاش مجدد/ }).click();
  await expect(page.getByRole('cell', { name: '101', exact: true })).toBeVisible();
});
