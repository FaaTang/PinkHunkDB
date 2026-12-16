import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const dataGridSource = readFileSync(new URL('./DataGrid.tsx', import.meta.url), 'utf8');

describe('DataGrid auto commit i18n guards', () => {
  it('keeps auto commit failure toast keys and stays silent on success', () => {
    expect(dataGridSource).toContain("translateDataGrid('data_grid.message.auto_commit_failed', { detail:");
    expect(dataGridSource).toContain("translateDataGrid('data_grid.message.commit_partial_success'");
    expect(dataGridSource).not.toContain("translateDataGrid('data_grid.message.auto_commit_success')");
    expect(dataGridSource).not.toContain("translateDataGrid('data_grid.message.transaction_committed')");
    expect(dataGridSource).not.toContain("'自动提交成功'");
    expect(dataGridSource).not.toContain("'Auto commit succeeded'");
    expect(dataGridSource).not.toContain('`自动提交失败: ${res.message}`');
  });
});
