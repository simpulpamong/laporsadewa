import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { clearForm, loadForm, saveForm } from '../src/features/sadewa/form/savedForm';

const memory = () => {
  const data = new Map<string, string>();
  return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v); }, removeItem: (k: string) => { data.delete(k); } };
};
let local = memory(); let session = memory();
beforeEach(() => { local = memory(); session = memory(); Object.assign(globalThis, { localStorage: local, sessionStorage: session }); });

const fields = [
  { key: 'tempat', label: 'Lokasi', type: 'text' as const }, { key: 'alat', label: 'Alat', type: 'checklist' as const, options: ['Helm, rompi', 'Sepatu'] },
  { key: 'mulai', label: 'Mulai', type: 'time' as const },
];
const empty = { tempat: '', alat: [], mulai: '' };

test('form yang belum pernah diisi selalu terbuka kosong', () => {
  session.setItem('sadewa:v5:form:kebakaran', JSON.stringify({ tempat: 'Nilai hantu' }));
  assert.deepEqual(loadForm('kebakaran', fields), empty);
  saveForm('kebakaran', empty);
  assert.equal(local.data.size, 0, 'form kosong tidak disimpan');
  local.setItem('sadewa:v6:form:kebakaran', 'rusak{');
  assert.deepEqual(loadForm('kebakaran', fields), empty);
});

test('isian yang benar-benar diketik kembali utuh, terpisah per subkategori', () => {
  const values = { tempat: 'Lokasi: Pasar', alat: ['Helm, rompi'], mulai: '07:30' };
  saveForm('kebakaran', values);
  assert.deepEqual(loadForm('kebakaran', fields), values);
  assert.deepEqual(loadForm('piket', fields), empty);
  clearForm('kebakaran');
  assert.deepEqual(loadForm('kebakaran', fields), empty);
});

test('kolom yang dihapus admin tidak ikut muncul', () => {
  saveForm('kebakaran', { tempat: 'Pasar', lama: 'X' });
  assert.deepEqual(loadForm('kebakaran', fields), { ...empty, tempat: 'Pasar' });
});
