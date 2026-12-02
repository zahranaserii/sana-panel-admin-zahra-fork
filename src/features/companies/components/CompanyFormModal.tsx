import {
  agreementRule,
  normalizeLetters,
  normalizeText,
  organizationNameRule,
} from '@/utils/inputRules';
import { useQueryClient } from '@tanstack/react-query';
import { Form } from 'antd';
import { useMemo } from 'react';
import { toast } from 'sonner';

import {
  getCompaniesGetQueryKey,
  getCompaniesLookupQueryKey,
  getCompaniesSearchQueryKey,
  useBasicInfoSchemes,
  useCompaniesCreate,
  useCompaniesGet,
  useCompaniesUpdate,
} from '@/api/generated/facility';
import { FormItem } from '@/component/form';
import { DateInput, FileInput, SelectInput, TextInput } from '@/component/input';
import { FormModal } from '@/component/modal';
import { Switch } from '@/component/switch';
import { dayjs } from '@/utils/date';

import { type CompanyDetail, type CompanyFormValues } from '../types';

import { AgreementDownload } from './AgreementDownload';
import { PlanSelect } from './PlanSelect';

interface CompanyFormModalProps {
  open: boolean;
  /** شناسه شرکت برای ویرایش؛ خالی = ثبت شرکت جدید */
  companyId?: number | null;
  onClose: () => void;
}

/** قواعد اعتبارسنجی بک‌اند (CreateCompanyCommand / Company) */
const MIN_CONTRACT_DATE = dayjs.fromJalali(1400, 1, 1).toDate();
const MIN_ACCOUNT_OPENING_DATE = dayjs.fromJalali(1380, 1, 1).toDate();
const MAX_DATE = dayjs.fromJalali(1450, 12, 29).toDate();

const EMPTY_VALUES: Partial<CompanyFormValues> = { salaryFromSepah: false, planIds: [] };

const toFormValues = (detail: CompanyDetail): CompanyFormValues => ({
  schemeId: detail.schemeId,
  name: normalizeLetters(detail.name ?? ''),
  nationalId: normalizeText(detail.nationalId ?? ''),
  agreementNumber: normalizeText(detail.agreementNumber ?? ''),
  accountNumber: normalizeText(detail.accountNumber ?? ''),
  contractDate: detail.contractDate ?? '',
  accountOpeningDate: detail.accountOpeningDate ?? '',
  salaryFromSepah: Boolean(detail.salaryFromSepah),
  planIds: (detail.plans ?? []).map((plan) => plan.planId ?? 0),
  agreementFile: detail.agreementFile
    ? { id: String(detail.agreementFile.id), name: detail.agreementFile.fileName ?? '' }
    : null,
});

/** فایل فقط وقتی فایل جدید انتخاب شده باشد ارسال می‌شود */
const newFile = (value: CompanyFormValues['agreementFile']) =>
  value instanceof File ? value : undefined;

export const CompanyFormModal = ({ open, companyId, onClose }: CompanyFormModalProps) => {
  const queryClient = useQueryClient();
  const [form] = Form.useForm<CompanyFormValues>();
  const schemeId = Form.useWatch('schemeId', form);
  const isEdit = Boolean(companyId);

  const schemesQuery = useBasicInfoSchemes({
    query: { enabled: open },
  });

  const { data: detail, isFetching } = useCompaniesGet(companyId ?? 0, {
    query: { enabled: open && isEdit, gcTime: 0 },
  });

  const onSaved = (saved: CompanyDetail) => {
    if (companyId) queryClient.setQueryData(getCompaniesGetQueryKey(companyId), saved);
    void queryClient.invalidateQueries({ queryKey: getCompaniesSearchQueryKey() });
    void queryClient.invalidateQueries({ queryKey: getCompaniesLookupQueryKey() });
    toast.success(
      isEdit ? `اطلاعات «${saved.name}» به‌روزرسانی شد.` : `شرکت «${saved.name}» ثبت شد.`,
    );
  };

  const create = useCompaniesCreate({ mutation: { onSuccess: onSaved } });
  const update = useCompaniesUpdate({ mutation: { onSuccess: onSaved } });

  const submit = ({ agreementFile, schemeId: scheme, nationalId, ...values }: CompanyFormValues) =>
    companyId
      ? update.mutateAsync({
          id: companyId,
          data: {
            Name: values.name,
            AgreementNumber: values.agreementNumber,
            AccountNumber: values.accountNumber,
            ContractDate: values.contractDate,
            AccountOpeningDate: values.accountOpeningDate,
            SalaryFromSepah: values.salaryFromSepah,
            PlanIds: values.planIds,
            RowVersion: detail?.rowVersion ?? '',
            agreementFile: newFile(agreementFile),
          },
        })
      : create.mutateAsync({
          data: {
            SchemeId: scheme ?? 0,
            NationalId: nationalId,
            Name: values.name,
            AgreementNumber: values.agreementNumber,
            AccountNumber: values.accountNumber,
            ContractDate: values.contractDate,
            AccountOpeningDate: values.accountOpeningDate,
            SalaryFromSepah: values.salaryFromSepah,
            PlanIds: values.planIds,
            agreementFile: newFile(agreementFile),
          },
        });

  // باید memo شود تا با هر رندر، مقادیر در حال ویرایش فرم بازنویسی نشوند
  const initialValues = useMemo(
    () => (isEdit && detail ? toFormValues(detail) : EMPTY_VALUES),
    [isEdit, detail],
  );

  return (
    <FormModal<CompanyFormValues>
      form={form}
      title={isEdit ? 'ویرایش اطلاعات شرکت' : 'ثبت اطلاعات شرکت'}
      okText={isEdit ? 'ذخیره تغییرات' : 'ثبت شرکت'}
      open={open}
      width={860}
      columns={2}
      loading={isEdit && isFetching}
      initialValues={initialValues}
      validateInitialValues={isEdit && Boolean(detail)}
      onCancel={onClose}
      onSubmit={submit}
    >
      <FormItem
        name="schemeId"
        label="طرح کلان"
        required
        extra={isEdit ? 'طرح کلان بعد از ثبت شرکت قابل تغییر نیست.' : undefined}
      >
        <SelectInput
          disabled={isEdit}
          loading={schemesQuery.isFetching}
          onRetry={() => void schemesQuery.refetch()}
          options={schemesQuery.data?.map((scheme) => ({ value: scheme.id, label: scheme.title }))}
          // با تغییر طرح کلان، طرح‌های انتخاب‌شده (که به طرح قبلی تعلق داشتند) پاک می‌شوند
          onChange={() => form.setFieldValue('planIds', [])}
        />
      </FormItem>
      <FormItem
        name="name"
        normalize={normalizeLetters}
        label="نام شرکت"
        required
        rules={[
          { min: 3, max: 100, message: 'نام شرکت باید ۳ تا ۱۰۰ نویسه باشد.' },
          organizationNameRule,
        ]}
      >
        <TextInput maxLength={100} />
      </FormItem>
      <FormItem
        name="nationalId"
        normalize={normalizeText}
        label="شناسه ملی شرکت"
        required
        rules={[{ pattern: /^\d{11}$/, message: 'شناسه ملی شرکت باید ۱۱ رقم باشد.' }]}
        extra={isEdit ? 'شناسه ملی بعد از ثبت قابل ویرایش نیست.' : undefined}
      >
        <TextInput inputMode="numeric" maxLength={11} disabled={isEdit} />
      </FormItem>
      <FormItem
        name="agreementNumber"
        normalize={normalizeText}
        label="شماره تفاهم‌نامه منعقده"
        required
        rules={[
          { min: 3, max: 50, message: 'شماره تفاهم‌نامه باید ۳ تا ۵۰ نویسه باشد.' },
          agreementRule,
        ]}
      >
        <TextInput maxLength={50} />
      </FormItem>
      <FormItem
        name="accountNumber"
        normalize={normalizeText}
        label="شماره حساب شرکت"
        required
        rules={[{ pattern: /^\d{8,24}$/, message: 'شماره حساب باید ۸ تا ۲۴ رقم باشد.' }]}
      >
        <TextInput inputMode="numeric" maxLength={24} />
      </FormItem>
      <FormItem name="contractDate" label="تاریخ انعقاد قرارداد" required>
        <DateInput minDate={MIN_CONTRACT_DATE} maxDate={MAX_DATE} />
      </FormItem>
      <FormItem name="accountOpeningDate" label="روز افتتاح حساب سپرده" required>
        <DateInput minDate={MIN_ACCOUNT_OPENING_DATE} maxDate={MAX_DATE} />
      </FormItem>
      <FormItem name="salaryFromSepah" label="دریافت حقوق پرسنل از بانک سپه">
        <Switch checkedChildren="بله" unCheckedChildren="خیر" />
      </FormItem>
      <FormItem
        name="agreementFile"
        label="فایل تفاهم‌نامه"
        extra={detail?.agreementFile && <AgreementDownload companyId={companyId ?? 0} />}
      >
        <FileInput />
      </FormItem>
      <div className="md:col-span-2">
        <FormItem
          name="planIds"
          label="طرح‌های مندرج در قرارداد"
          required
          requiredMessage="حداقل یک طرح باید انتخاب شود."
        >
          <PlanSelect schemeId={schemeId} />
        </FormItem>
      </div>
    </FormModal>
  );
};
