/**
 * Isian form yang belum dikirim, disimpan di perangkat per subkategori.
 *
 * Yang disimpan adalah nilai tiap kolom, bukan teks laporan. Form yang belum
 * pernah diisi karena itu selalu terbuka kosong.
 */
import type { FormatField } from '@/engine/fieldCodec';
import { isFilledValue, valuesFrom, type FieldValues } from '@/engine/formValues';

const PREFIX = 'sadewa:v6:form:';

export function loadForm(scope: string, fields: FormatField[]): FieldValues {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(PREFIX + scope) || 'null');
    return valuesFrom(fields, saved && typeof saved === 'object' ? saved as FieldValues : null);
  } catch {
    return valuesFrom(fields, null);
  }
}

export function saveForm(scope: string, values: FieldValues) {
  try {
    if (Object.values(values).some(isFilledValue)) localStorage.setItem(PREFIX + scope, JSON.stringify(values));
    else localStorage.removeItem(PREFIX + scope);
  } catch { /* kuota penuh / mode privat */ }
}

export function clearForm(scope: string) {
  try {
    localStorage.removeItem(PREFIX + scope);
    // Sisa versi lama yang memulihkan isian dengan menebak dari teks laporan.
    sessionStorage.removeItem(`sadewa:v5:form:${scope}`);
  } catch { /* penyimpanan tidak tersedia */ }
}
