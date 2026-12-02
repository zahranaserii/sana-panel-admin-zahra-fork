import { describe, expect, it } from 'vitest';

import { balanceDocumentFormData, toAspNetFormData } from './formData';

describe('toAspNetFormData', () => {
  it('sends object arrays with ASP.NET indexed keys and skips null values', () => {
    const file = new File(['x'], 'doc.pdf');
    const form = toAspNetFormData({
      Months: [
        { month: '1405/01', averageBalance: 1000 },
        { month: '1405/02', averageBalance: null },
      ],
      PlanIds: [1, 2],
      RowVersion: 'v1',
      DocumentDescription: undefined,
      files: [file],
    });

    expect([...form.keys()]).toEqual([
      'Months[0].month',
      'Months[0].averageBalance',
      'Months[1].month',
      'PlanIds',
      'PlanIds',
      'RowVersion',
      'files',
    ]);
    expect(form.get('Months[0].averageBalance')).toBe('1000');
    expect(form.getAll('PlanIds')).toEqual(['1', '2']);
    expect((form.get('files') as File).name).toBe('doc.pdf');
  });
});

it('gives each uploaded file a distinct section-prefixed UUID v4 and preserves its extension', () => {
  const file = new File(['report'], 'original.long.PDF', { type: 'application/pdf' });
  const result = balanceDocumentFormData({ files: [file, file] }).getAll('files') as File[];
  expect(result).toHaveLength(2);
  for (const uploaded of result) {
    expect(uploaded.name).toMatch(
      /^balance_document_[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.PDF$/,
    );
    expect(uploaded.size).toBe(file.size);
    expect(uploaded.type).toBe(file.type);
  }
  expect(result[0].name).not.toBe(result[1].name);
  expect(file.name).toBe('original.long.PDF');
});
