import { defineConfig } from 'orval';

/**
 * تولید سرویس‌ها، هوک‌های React Query و ماک MSW از فایل‌های OpenAPI پوشه openapi/.
 * اجرا: npm run api:generate
 *
 * پیش‌فرض: GET = useQuery و بقیه = useMutation؛ استثناها در OPERATIONS.
 */
const mutator = { path: './src/services/http/apiClient.ts', name: 'apiClient' };
/** بدنه multipart با قرارداد ASP.NET (آرایه شیء به‌صورت Months[0].month) */
const formData = { path: './src/services/http/formData.ts', name: 'toAspNetFormData' };

const common = (input: string, target: string) => ({
  input: {
    target: input,
    override: { transformer: './scripts/openapi/unwrap-envelope.mjs' },
  },
  output: {
    target,
    mode: 'tags-split' as const,
    client: 'react-query' as const,
    httpClient: 'axios' as const,
    clean: true,
    mock: {
      indexMockFiles: true,
      generators: [{ type: 'msw' as const, delay: 250, baseUrl: '*', locale: 'fa' as const }],
    },
    override: {
      mutator,
      formData,
      header: () => [
        'تولید خودکار با Orval از روی OpenAPI — دستی ویرایش نشود (npm run api:generate)',
      ],
      query: { version: 5 as const, signal: true },
      /** ماک‌ها همه فیلدها را پر کنند */
      mock: { required: true },
      operations: OPERATIONS,
    },
  },
  hooks: { afterAllFilesWrite: 'node scripts/openapi/postprocess-mocks.mjs' },
});

/** رفتار متفاوت با پیش‌فرض متد HTTP */
const uploadForm = (name: string) => ({ formData: { path: formData.path, name } });

const OPERATIONS = {
  Companies_Create: uploadForm('companyAgreementFormData'),
  Companies_Update: uploadForm('companyAgreementFormData'),
  Companies_CancelContract: uploadForm('contractCancellationFormData'),
  Companies_BalancesSave: uploadForm('balanceDocumentFormData'),
  Companies_BalanceDocumentsUpload: uploadForm('balanceDocumentFormData'),
  Personnel_Import: uploadForm('personnelImportFormData'),
  Personnel_Delete: uploadForm('personnelDeletionFormData'),
  Approvals_ManagerDecide: uploadForm('managerApprovalFormData'),
  Approvals_CreditDecide: uploadForm('creditApprovalFormData'),

  /** POST ولی فقط محاسبه/نمایش است و چیزی ذخیره نمی‌کند */
  Loans_Preview: { query: { useQuery: true, useMutation: false } },
  /** GET ولی اثر جانبی دارد (پایان نشست) */
  Authentication_Logout_Get: { query: { useQuery: false, useMutation: true } },
};

export default defineConfig({
  facility: common('./openapi/facility.json', './src/api/generated/facility'),
  admin: common('./openapi/admin.json', './src/api/generated/admin'),
});
