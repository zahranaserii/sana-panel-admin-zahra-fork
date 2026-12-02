import { fileExtension } from '../../utils/fileName';

const appendValue = (formData: FormData, key: string, value: unknown, section?: string) => {
  if (value === undefined || value === null) return;
  if (value instanceof Blob) {
    if (section) {
      const extension = value instanceof File ? fileExtension(value.name) : '';
      formData.append(key, value, section + '_' + crypto.randomUUID() + extension);
    } else {
      formData.append(key, value);
    }
  } else if (Array.isArray(value)) {
    // آرایه ساده (عدد، متن، فایل) با کلید تکراری؛ آرایه شیء با اندیس: Months[0].month
    value.forEach((item, index) =>
      item !== null && typeof item === 'object' && !(item instanceof Blob)
        ? appendValue(formData, `${key}[${index}]`, item, section)
        : appendValue(formData, key, item, section),
    );
  } else if (typeof value === 'object') {
    Object.entries(value).forEach(([field, item]) =>
      appendValue(formData, `${key}.${field}`, item, section),
    );
  } else {
    formData.append(key, String(value as string | number | boolean));
  }
};

/**
 * mutator بدنه multipart سرویس‌های تولیدشده، با قرارداد Model Binding فرم در ASP.NET.
 * Orval آیتم‌های شیء داخل آرایه را JSON می‌فرستد که بک‌اند ([FromForm]) آن را نمی‌خواند.
 * مقدار null/undefined ارسال نمی‌شود (در بک‌اند null می‌شود).
 */
export const toAspNetFormData = (body?: object, section?: string): FormData => {
  const formData = new FormData();
  Object.entries(body ?? {}).forEach(([key, value]) => appendValue(formData, key, value, section));
  return formData;
};

export const companyAgreementFormData = (body?: object) =>
  toAspNetFormData(body, 'company_agreement');
export const contractCancellationFormData = (body?: object) =>
  toAspNetFormData(body, 'contract_cancellation');
export const balanceDocumentFormData = (body?: object) =>
  toAspNetFormData(body, 'balance_document');
export const personnelImportFormData = (body?: object) =>
  toAspNetFormData(body, 'personnel_import');
export const personnelDeletionFormData = (body?: object) =>
  toAspNetFormData(body, 'personnel_deletion');
export const managerApprovalFormData = (body?: object) =>
  toAspNetFormData(body, 'manager_approval');
export const creditApprovalFormData = (body?: object) => toAspNetFormData(body, 'credit_approval');
