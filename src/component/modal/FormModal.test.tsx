import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { fullNameRule } from '@/utils/inputRules';

import { FormItem } from '../form';
import { TextInput } from '../input';

import { FormModal } from './FormModal';

it('shows invalid saved values after loading and clears the error when corrected', async () => {
  const onSubmit = vi.fn();
  const values = { fullName: 'علی123' };
  const modal = (loading: boolean) => (
    <FormModal
      open
      validateInitialValues
      loading={loading}
      initialValues={values}
      onSubmit={onSubmit}
    >
      <FormItem name="fullName" label="نام" rules={[fullNameRule]}>
        <TextInput />
      </FormItem>
    </FormModal>
  );
  const { rerender } = render(modal(true));
  rerender(modal(false));
  expect(await screen.findByText(fullNameRule.message)).toBeInTheDocument();
  expect(screen.getByLabelText('نام')).toHaveValue(values.fullName);
  fireEvent.change(screen.getByLabelText('نام'), { target: { value: 'علی' } });
  await waitFor(() => expect(screen.queryByText(fullNameRule.message)).not.toBeInTheDocument());
  expect(onSubmit).not.toHaveBeenCalled();
});
