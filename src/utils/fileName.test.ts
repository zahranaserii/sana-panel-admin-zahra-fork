import { expect, it } from 'vitest';

import { displayFileName } from './fileName';

it.each([
  ['1234567890.pdf', '1234567890.pdf'],
  ['company_agreement_123.PDF', 'company_ag….PDF'],
  ['1234567890abc', '1234567890…'],
  ['scan.final.pdf', 'scan.final.pdf'],
])('formats %s for display', (input, expected) => {
  expect(displayFileName(input)).toBe(expected);
});
