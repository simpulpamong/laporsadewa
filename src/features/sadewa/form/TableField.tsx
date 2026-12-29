import { Plus, Trash2 } from 'lucide-react';
import { parseTable, serializeTable } from '@/engine/fieldCodec';

const MAX_ROWS = 50;

interface Props {
  id: string;
  label: string;
  columns: string[];
  value: string;
  disabled?: boolean;
  describedBy?: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}

/** Kolom tabel: jumlah baris bebas, kolomnya ditentukan admin. Tiap baris menjadi kartu di layar sempit. */
export default function TableField({ id, label, columns, value, disabled, describedBy, onChange, onBlur }: Props) {
  const headers = columns.length ? columns : ['Isi'];
  const parsed = parseTable(value, headers.length);
  const rows = parsed.length ? parsed : [headers.map(() => '')];
  const commit = (next: string[][]) => onChange(next.length ? serializeTable(next) : '');
  const setCell = (row: number, column: number, text: string) =>
    commit(rows.map((cells, r) => (r === row ? cells.map((cell, c) => (c === column ? text : cell)) : cells)));

  return (
    <div className="flex flex-col gap-2" role="group" aria-label={label} aria-describedby={describedBy}>
      {rows.map((cells, row) => (
        <div key={row} className="flex items-start gap-2 rounded-xl border border-[var(--wa-border)] bg-[var(--wa-app-bg)]/30 p-2.5">
          <span className="mt-2.5 w-5 shrink-0 text-center text-[12px] font-semibold tabular-nums text-[var(--wa-text-muted)]">{row + 1}</span>
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(130px,1fr))]">
            {headers.map((header, column) => (
              <label key={header} className="flex min-w-0 flex-col gap-1 text-[11.5px] font-medium text-[var(--wa-text-muted)]">
                {header}
                <input
                  id={row === 0 && column === 0 ? id : undefined}
                  type="text" autoComplete="off" autoCapitalize="sentences" disabled={disabled}
                  value={cells[column]}
                  onChange={event => setCell(row, column, event.target.value)}
                  onBlur={onBlur}
                  className="min-h-[42px] w-full rounded-lg border border-[var(--wa-sent-surface-border)] bg-[var(--wa-sent-surface)] px-3 py-2 text-[14.5px] text-[var(--wa-bubble-out-text)] outline-none focus:border-[var(--wa-accent)] focus:ring-4 focus:ring-[var(--wa-accent)]/10 disabled:opacity-45"
                />
              </label>
            ))}
          </div>
          <button
            type="button" disabled={disabled || (rows.length === 1 && !parsed.length)}
            onClick={() => commit(rows.filter((_, index) => index !== row))}
            aria-label={`Hapus baris ${row + 1}`}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-[var(--wa-danger-text)] hover:bg-[var(--wa-list-hover)] disabled:opacity-30"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button" disabled={disabled || rows.length >= MAX_ROWS}
        onClick={() => commit([...rows, headers.map(() => '')])}
        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--wa-border)] text-[13px] font-semibold text-[var(--wa-accent)] hover:bg-[var(--wa-list-hover)] disabled:opacity-40"
      >
        <Plus className="h-4 w-4" />Tambah baris
      </button>
    </div>
  );
}
