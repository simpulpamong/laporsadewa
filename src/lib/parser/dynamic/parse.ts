/**
 * Dynamic report parser — config-driven (Firestore/admin), no hardcoded labels.
 * Extracts labeled sections from WhatsApp-style text using format.fields aliases.
 */
import type { ParsedReport } from '../whatsapp/parser';
import { parseIndonesianDate } from '../whatsapp/parser';

export interface DynamicFormatField {
  key: string; label: string; aliases?: string[]; required?: boolean;
  type?: 'text'|'time'|'date'|'datetime'|'number'|'multiline'|'location'|'photo'|'file'|'select'|'radio'|'checklist';
  placeholder?: string; options?: string[]; helper?: string;
}
export interface DynamicFormatConfig {
  template?: string; fields: DynamicFormatField[]; stopLabels?: string[];
  whatsappTemplate?: string; whatsappHeader?: string; whatsappFooter?: string; version?: number;
}

const MARK_OPEN = '\u0001'; const MARK_CLOSE = '\u0002';
const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTH_NAMES = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

/** Nilai kolom dari form admin: tanggal ISO & jam HH:mm dinormalisasi ke teks laporan. */
function normalizeClientValue(field: DynamicFormatField | undefined, raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  const type = field?.type;
  if (Array.isArray(raw)) {
    const items = raw.map((x) => String(x ?? '').trim()).filter(Boolean);
    return items.join(', ');
  }
  const value = String(raw).trim();
  if (!value) return '';
  if (type === 'date' || /tanggal|tgl|date/i.test(String(field?.key || ''))) {
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (iso) {
      const d = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
      return `${DAY_NAMES[d.getDay()]}, ${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
    }
  }
  if (type === 'time' || /jam|waktu|time|pukul/i.test(String(field?.key || ''))) {
    const m = /^(\d{1,2})[:.](\d{2})$/.exec(value);
    if (m) return `${String(Number(m[1])).padStart(2, '0')}.${m[2]} WIB`;
  }
  if (type === 'datetime') {
    const m = /^(\d{4}-\d{2}-\d{2})[T ](\d{1,2})[:.](\d{2})$/.exec(value);
    if (m) return `${m[1]} ${String(Number(m[2])).padStart(2, '0')}.${m[3]} WIB`;
  }
  if (type === 'checklist') {
    return value.split(/\s*[,;\n]\s*/).map((s) => s.trim()).filter(Boolean).join(', ');
  }
  return value;
}

function normalizeRaw(text: string): string {
  return String(text || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]*[•●▪‣◦][ \t]*/g, '\n') // bullet markers
    .replace(/[ \t]+[-–—][ \t]+/g, '\n') // dash list markers with spaces around
    .replace(/\n\s*[-–—](?!\d)\s*/g, '\n'); // "- Hari :" style key-value prefix (keep negative numbers)
}
function stripMarkup(text: string): string {
  return text
    .replace(/[*~`]/g, ' ')
    .replace(/(^|[^\p{L}\p{N}])_([^\p{L}\p{N}]|$)/gu, '$1 $2')
    .replace(/(^|[^\p{L}\p{N}])_/gu, '$1 ')
    .replace(/_([^\p{L}\p{N}]|$)/gu, ' $1');
}
function cleanDynamicText(text: string): string {
  return stripMarkup(normalizeRaw(text)).replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
function tidy(line: string, keepDot = false): string {
  let v = line
    .replace(/\s+/g, ' ')
    .replace(/^[\s.:;,–—]+/, '')
    .replace(/^-(?!\d)/, '') // strip leading dash/bullet but keep negative numbers
    .replace(/[\s;,]+$/, '');
  if (!keepDot) v = v.replace(/[\s.]+$/, '');
  return v.trim();
}
function linesOf(value = '', keepDot = false): string[] { return value.split('\n').map(l => tidy(l, keepDot)).filter(Boolean); }
const single = (value = '', keepDot = false) => linesOf(value, keepDot).join(' ');

function escRe(s: string) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function aliasPattern(alias: string): string {
  // allow flexible whitespace and optional punctuation in alias text
  const parts = alias.trim().split(/\s+/).filter(Boolean).map(escRe);
  return parts.join('\\s+');
}

function fieldSemantic(keyLabel: string): Set<string> {
  const k = keyLabel.toLowerCase();
  const s = new Set<string>();
  if (/hari/.test(k) && !/sehari/.test(k)) s.add('hari');
  if (/tanggal|tgl/.test(k)) s.add('tanggal');
  if (/laporan.?masuk|waktu.?masuk|jam.?masuk/.test(k)) s.add('laporan_masuk');
  if (/berangkat/.test(k)) s.add('berangkat');
  if (/tiba/.test(k) && !/kembali|mako/.test(k)) s.add('tiba');
  if (/mulai/.test(k)) s.add('mulai');
  if (/selesai/.test(k) && !/kembali/.test(k)) s.add('selesai');
  if (/kembali|mako/.test(k)) s.add('kembali');
  if ((/lokasi|alamat|tempat/.test(k)) && !(/tiba/.test(k) && /lokasi/.test(k))) s.add('lokasi');
  if (/gps|koordinat|lintang|bujur|latlng/.test(k)) s.add('gps');
  if (/jarak/.test(k)) s.add('jarak');
  if (/estimasi/.test(k)) s.add('estimasi');
  if (/yang.?melapor|melaporkan/.test(k)) s.add('yang_melaporkan');
  if (/pelapor|pemohon|pemberi.?informasi/.test(k) && !/yang.?melapor/.test(k)) s.add('pelapor');
  if (/personil|petugas|anggota/.test(k)) s.add('personil');
  if (/kronolog/.test(k)) s.add('kronologi');
  if (/tindakan|penanganan/.test(k)) s.add('tindakan');
  if (/rincian.?kegiatan|uraian.?kegiatan/.test(k)) s.add('rincian');
  if (/armada|kendaraan|unit/.test(k)) s.add('armada');
  if (/penyebab/.test(k)) s.add('penyebab');
  if (/korban/.test(k)) s.add('korban');
  if (/objek|jenis.?kejadian|jenis.?laporan/.test(k)) s.add('objek');
  if (/kerugian/.test(k)) s.add('kerugian');
  if (/kendala|hambatan/.test(k)) s.add('kendala');
  if (/pemilik/.test(k)) s.add('pemilik');
  if (/penghuni/.test(k)) s.add('penghuni');
  if (/luas|areal/.test(k)) s.add('luas');
  if (/harta.?terselamatkan/.test(k)) s.add('harta');
  if (/danru|regu|komandan/.test(k) && !/personil.?regu/.test(k)) s.add('danru');
  if (/^jenis$|^nopol$|^kondisi$/.test(k.trim())) s.add(k.trim());
  if (/^jam$|^waktu$/i.test(k.trim()) && !/estimasi/.test(k)) s.add('waktu');
  return s;
}

function expandFieldAliases(f: DynamicFormatField, allFields?: DynamicFormatField[]): string[] {
  const base = Array.from(new Set([f.label, ...(f.aliases || [])].filter(Boolean)));
  const extra: string[] = [];
  const kl = (f.key + ' ' + f.label).toLowerCase();
  const sem = fieldSemantic(kl);
  const isComposite = sem.size >= 2 || /\bdan\b|\//.test(kl);
  // if other fields exist with a specific semantic, don't steal their primary labels
  const others = (allFields || []).filter(o => o && o !== f && (o.key !== f.key || o.label !== f.label));
  const otherSems = others.map(o => ({ o, sem: fieldSemantic((o.key + ' ' + o.label).toLowerCase()) }));
  const hasOther = (tag: string) => otherSems.some(x => x.sem.has(tag) && x.sem.size <= (isComposite ? 10 : 1));

  const add = (...xs: string[]) => { for (const x of xs) if (x && !base.some(b => b.toLowerCase() === x.toLowerCase()) && !extra.some(b => b.toLowerCase() === x.toLowerCase())) extra.push(x); };

  // Hari & Tanggal: composite (hari+tanggal) vs specific
  if (sem.has('hari') && sem.has('tanggal')) {
    add('HARI DAN TANGGAL', 'HARI, TANGGAL', 'HARI, TANGGAL PELAKSANAAN', 'HARI DAN TANGGAL PELAKSANAAN', 'HARI DAN TANGGAL PELAKSANAANNYA', 'Hari Pelaksanaan dan Lokasi Kegiatan', 'Hari Pelaksanaan Dan Lokasi Kegiatan', 'HARI PELAKSANAAN DAN LOKASI KEGIATAN', 'Hari Tanggal', 'HARI/TANGGAL');
  } else if (sem.has('tanggal') && !sem.has('hari')) {
    add('Tanggal', 'TANGGAL', 'Tgl', 'TGL', 'Tanggal Pelaksanaan', 'TGL PELAKSANAAN');
    if (!hasOther('hari')) add('HARI DAN TANGGAL', 'HARI, TANGGAL', 'HARI, TANGGAL PELAKSANAAN', 'HARI DAN TANGGAL PELAKSANAAN', 'Hari/Tanggal');
  } else if (sem.has('hari') && !sem.has('tanggal')) {
    add('Hari', 'HARI', 'Hari Pelaksanaan', 'HARI PELAKSANAAN');
    if (!hasOther('tanggal')) add('HARI DAN TANGGAL', 'HARI, TANGGAL', 'HARI, TANGGAL PELAKSANAAN', 'HARI DAN TANGGAL PELAKSANAAN');
  }

  if (sem.has('laporan_masuk')) add('Laporan masuk', 'LAPORAN MASUK', 'Waktu masuk', 'WAKTU MASUK');
  if (sem.has('berangkat')) add('Waktu berangkat', 'WAKTU BERANGKAT', 'Berangkat', 'BERANGKAT');
  if (sem.has('tiba')) add('Tiba dilokasi', 'TIBA DILOKASI', 'Tiba di lokasi', 'Tiba Di Lokasi', 'TIBA DI LOKASI');
  if (sem.has('mulai')) add('Mulai Kegiatan', 'MULAI KEGIATAN', 'Mulai kegiatan');
  if (sem.has('selesai')) add('Selesai Kegiatan', 'SELESAI KEGIATAN', 'Selesai kegiatan');
  if (sem.has('kembali')) add('Kembali ke Mako', 'KEMBALI KE MAKO', 'TIBA KEMBALI DI MAKO', 'Tiba kembali di Mako', 'Tiba kembali ke Mako', 'TIBA KEMBALI KE MAKO');

  if (sem.has('lokasi') && !(isComposite && (sem.has('hari') || sem.has('tanggal')))) {
    add('LOKASI', 'Lokasi', 'Lokasi Kegiatan', 'LOKASI KEJADIAN', 'Alamat', 'ALAMAT', 'TEMPAT', 'TEMPAT KEJADIAN');
  }
  if (sem.has('gps')) add('GPS', 'Koordinat', 'Titik Koordinat', 'KOORDINAT');
  if (sem.has('jarak')) add('JARAK TEMPUH', 'Jarak tempuh', 'JARAK TEMPUH PERJALANAN');
  if (sem.has('estimasi')) add('ESTIMASI WAKTU PERJALANAN', 'Estimasi waktu perjalanan', 'ESTIMASI WAKTU', 'ESTIMAS WAKTU PERJALANAN');

  if (sem.has('yang_melaporkan')) add('Yang melaporkan', 'YANG MELAPORKAN');
  if (sem.has('pelapor')) add('PELAPOR / PEMOHON', 'PEMBERI INFORMASI ( PELAPOR / PEMOHON )', 'PEMBERI INFORMASI (PELAPOR / PEMOHON)', 'PEMBERI INFORMASI', 'PELAPOR/PEMOHON', 'PELAPOR', 'PEMOHON', 'Pelapor', 'Pemohon');

  if (sem.has('personil')) add('PERSONIL YANG TERLIBAT', 'Personil', 'Petugas', 'Personil regu', 'PERSONIL');
  if (sem.has('kronologi')) add('Kronologi', 'KRONOLOGI', 'KRONOLOGI KEJADIAN');
  if (sem.has('tindakan')) add('TINDAKAN', 'Tindakan', 'PENANGANAN');
  if (sem.has('rincian')) add('RINCIAN KEGIATAN', 'Rincian kegiatan', 'Rincian Kegiatan');
  if (sem.has('armada')) add('JUMLAH ARMADA YANG DIGUNAKAN', 'JUMLAH UNIT KENDARAKAN YANG DIGUNAKAN', 'JUMLAH UNIT KENDARAAN YANG DIGUNAKAN', 'Kendaraan', 'Jenis', 'Nopol', 'ARMADA', 'Jumlah Armada', 'Jumlah Unit Kendaraan');
  if (sem.has('penyebab')) add('Penyebab', 'PENYEBAB', 'PENYEBAB KEBAKARAN');
  if (sem.has('korban')) add('KORBAN', 'Korban');
  if (sem.has('objek')) add('OBJEK', 'Objek', 'JENIS KEJADIAN', 'OBJEK ODNK');
  if (sem.has('kerugian')) add('KERUGIAN', 'PERKIRAAN KERUGIAN', 'Kerugian');
  if (sem.has('kendala')) add('KENDALA', 'Kendala', 'HAMBATAN');
  if (sem.has('pemilik')) add('PEMILIK', 'Pemilik');
  if (sem.has('penghuni')) add('JUMLAH PENGHUNI', 'Penghuni', 'JUMLAH PENGHUNI RUMAH YANG TERDAMPAK');
  if (sem.has('luas')) add('LUAS AREA', 'Areal yang terbakar', 'AREAL YANG TERBAKAR', 'Luas area');
  if (sem.has('harta')) add('PERKIRAAN HARTA BENDA YANG TERSELAMATKAN', 'Harta benda yang terselamatkan');
  if (sem.has('danru')) add('DANRU', 'Regu', 'Komandan Regu', 'Ndanru', 'Danru');

  // generic time/jam fields (Piket: "Jam", Kendaraan: "Waktu")
  if ((sem.has('waktu') || /^jam$/i.test(f.label)) && !sem.has('estimasi') && !sem.has('laporan_masuk') && !sem.has('berangkat') && !sem.has('tiba') && !sem.has('mulai') && !sem.has('selesai') && !sem.has('kembali')) {
    add('Waktu', 'WAKTU', 'Jam', 'JAM');
  }

  return [...base, ...extra];
}

function markLabels(raw: string, fields: DynamicFormatField[]): string {
  let t = normalizeRaw(raw)
    .replace(/[ \t]*\b(GPS|KOORDINAT)\b(?=[ \t]*[:：]?[ \t]*[-+]?\d)/gi, '\n$1')
    // eslint-disable-next-line no-control-regex -- sentinel \x01/\u0001 is intentionally embedded by normalizeRaw()
    .replace(/(\bWIB\b)[ \t]*\n[ \t]*(?=[*\u0001])/gi, '$1 ')
    .replace(/([^\n])[ \t]{2,}(?=(PERSONIL(?:\s+YANG\s+TERLIBAT)?|JUMLAH\s+UNIT\s+KENDARA(?:AN|KAN)|JUMLAH\s+ARMADA|RINCIAN\s+KEGIATAN|YANG\s+MELAPORKAN|JUMLAH\s+PENGHUNI|PEMBERI\s+INFORMASI)\b)/gi, '$1\n');
  // neutralize common composite section headers not defined as fields BEFORE label matching
  const compositeHeaders = [
    'Hari\\s+Pelaksanaan\\s+[Dd]an\\s+Lokasi\\s+Kegiatan',
    'HARI\\s+PELAKSANAAN\\s+DAN\\s+LOKASI\\s+KEGIATAN',
  ];
  for (const cp of compositeHeaders) {
    if (fields.some(f => new RegExp(`^\\s*(?:${cp})\\s*$`, 'iu').test(f.label))) continue;
    t = t.replace(new RegExp(`\\*[ \\t]*(?:${cp})[ \\t]*[:：.,-]*[ \\t]*\\*(?:[ \\t]*[:：.,-]*)?`, 'giu'), `\n${MARK_OPEN}stopheader${MARK_CLOSE} `);
    t = t.replace(new RegExp(`(^|\\n)[ \\t]*[.#\\-–—*]*[ \\t]*(?:${cp})(?![\\p{L}\\p{N}])[ \\t]*[:：.,-]*[ \\t]*`, 'giu'), (_m, nl: string) => `${nl}\n${MARK_OPEN}stopheader${MARK_CLOSE} `);
  }
  const defs = fields.map(f => ({ key: f.key, patterns: expandFieldAliases(f, fields).map(aliasPattern).sort((a,b)=>b.length-a.length) }))
    .filter(d => d.patterns.length).sort((a, b) => Math.max(...b.patterns.map(p=>p.length)) - Math.max(...a.patterns.map(p=>p.length)));
  // bold labels (tolerate extra spaces/punctuation)
  for (const d of defs) {
    for (const p of d.patterns) {
      t = t.replace(new RegExp(`\\*[ \\t]*(?:${p})[ \\t]*[:：.,-]*[ \\t]*\\*(?:[ \\t]*[:：.,-]*)?`, 'giu'), `\n${MARK_OPEN}${d.key}${MARK_CLOSE} `);
      t = t.replace(new RegExp(`(^|\\n)[ \\t]*\\*[ \\t]*(?:${p})(?![\\p{L}\\p{N}])[ \\t]*[:：.,-]*[ \\t]*`, 'giu'), (_m, nl: string) => `${nl}\n${MARK_OPEN}${d.key}${MARK_CLOSE} `);
    }
  }
  // plain labels at line start
  for (const d of defs) {
    for (const p of d.patterns) {
      t = t.replace(new RegExp(`(^|\\n)[ \\t]*[.#\\-–—*]*[ \\t]*(?:${p})(?![\\p{L}\\p{N}])[ \\t]*[:：.,-]*[ \\t]*`, 'giu'), (_m, nl: string) => `${nl}\n${MARK_OPEN}${d.key}${MARK_CLOSE} `);
    }
  }
  // implicit GPS label boundary if not already marked and a gps-like field exists
  if (fields.some(f => /gps|koordinat/i.test(f.key + ' ' + f.label))) {
    const gpsKey = (fields.find(f => /gps|koordinat/i.test(f.key + ' ' + f.label)) || { key: 'gps' }).key;
    t = t.replace(new RegExp(`(^|\\n)[ \\t]*(?:GPS|KOORDINAT)(?![\\p{L}\\p{N}])[ \\t]*[:：.,-]*[ \\t]*(?=[-+\\d])`, 'giu'), (_m, nl: string) => `${nl}\n${MARK_OPEN}${gpsKey}${MARK_CLOSE} `);
  }
  // implicit structural boundaries (stop labels) to prevent content bleeding.
  // Add common known report labels as boundaries when NO configured field covers them,
  // so that even partial/incomplete format configs don't cause section bleeding.
  const fieldSems = fields.map(f => fieldSemantic((f.key + ' ' + f.label).toLowerCase()));
  const hasSem = (tag: string) => fieldSems.some(s => s.has(tag));
  const hasFieldMatching = (re: RegExp) => fields.some(f => re.test(f.key + ' ' + f.label));
  const stopDefs: Array<{key: string, pattern: string}> = [];
  const addStop = (cond: boolean, key: string, pattern: string) => { if (cond) stopDefs.push({ key, pattern }); };

  addStop(!hasFieldMatching(/yang.?melapor|melaporkan/i), 'stopmelaporkan', 'YANG\\s+MELAPORKAN|Yang\\s+melaporkan');
  addStop(!hasFieldMatching(/dokumentasi/i), 'stopdokumentasi', 'DOKUMENTASI(?:\\s+TERLAMPIR)?');
  addStop(!hasFieldMatching(/tembusan/i), 'stoptembusan', 'TEMBUSAN');
  addStop(!hasSem('objek') && !hasFieldMatching(/objek|jenis.?kejadian|objek.?odnk/i), 'stopobjek', 'OBJEK(?:\\s+ODNK)?|JENIS\\s+KEJADIAN');
  // time/activity milestones
  addStop(!hasSem('laporan_masuk'), 'stoplaporanmasuk', 'LAPORAN\\s+MASUK|Waktu\\s+masuk');
  addStop(!hasSem('berangkat'), 'stopberangkat', 'WAKTU\\s+BERANGKAT|Waktu\\s+berangkat|\\bBerangkat\\b');
  addStop(!hasSem('tiba'), 'stoptiba', 'TIBA\\s+DILOKASI|TIBA\\s+DI\\s+LOKASI|Tiba\\s+dilokasi|Tiba\\s+di\\s+lokasi');
  addStop(!hasSem('mulai'), 'stopmulai', 'MULAI\\s+KEGIATAN|Mulai\\s+kegiatan|Mulai\\s+Kegiatan');
  addStop(!hasSem('selesai'), 'stopselesai', 'SELESAI\\s+KEGIATAN|Selesai\\s+kegiatan|Selesai\\s+Kegiatan');
  addStop(!hasSem('kembali'), 'stopkembali', 'TIBA\\s+KEMBALI\\s+DI\\s+MAKO|TIBA\\s+KEMBALI\\s+KE\\s+MAKO|KEMBALI\\s+KE\\s+MAKO|Kembali\\s+ke\\s+Mako|Tiba\\s+kembali');
  // location & travel
  addStop(!hasSem('lokasi'), 'stoplokasi', 'LOKASI(?:\\s+KEJADIAN)?|Lokasi(?:\\s+kejadian)?|TEMPAT\\s+KEJADIAN|Tempat\\s+kejadian|ALAMAT');
  addStop(!hasSem('jarak'), 'stopjarak', 'JARAK\\s+TEMPUH(?:\\s+PERJALANAN)?|Jarak\\s+tempuh');
  addStop(!hasSem('estimasi'), 'stopestimasi', 'ESTIMASI\\s+WAKTU(?:\\s+PERJALANAN)?|Estimasi\\s+waktu|ESTIMAS\\s+WAKTU(?:\\s+PERJALANAN)?');
  // people & parties
  addStop(!hasSem('pelapor'), 'stoppelapor', 'PEMBERI\\s+INFORMASI(?:\\s*\\(?\\s*PELAPOR\\s*/?\\s*PEMOHON\\s*\\)?)?|PELAPOR\\s*/?\\s*PEMOHON|Nama\\s+pelapor');
  addStop(!hasSem('personil'), 'stoppersonil', 'PERSONIL\\s+YANG\\s+TERLIBAT|Personil\\s+yang\\s+terlibat|Personil\\s+regu|\\bPERSONIL\\b|\\bPetugas\\b');
  addStop(!hasSem('pemilik'), 'stoppemilik', 'PEMILIK|Pemilik');
  addStop(!hasSem('penghuni'), 'stoppenghuni', 'JUMLAH\\s+PENGHUNI(?:\\s+RUMAH\\s+YANG\\s+TERDAMPAK)?|Jumlah\\s+penghuni');
  // incident details
  addStop(!hasSem('korban'), 'stopkorban', 'KORBAN|Korban');
  addStop(!hasSem('kendala'), 'stopkendala', 'KENDALA|Kendala|HAMBATAN');
  addStop(!hasSem('penyebab'), 'stoppenyebab', 'PENYEBAB(?:\\s+KEBAKARAN)?|Penyebab(?:\\s+kebakaran)?');
  addStop(!hasSem('kronologi'), 'stopkronologi', 'KRONOLOGI(?:\\s+KEJADIAN)?|Kronologi(?:\\s+kejadian)?');
  addStop(!hasSem('kerugian'), 'stopkerugian', 'PERKIRAAN\\s+KERUGIAN|Kerugian');
  addStop(!hasSem('harta'), 'stopharta', 'PERKIRAAN\\s+HARTA\\s+BENDA\\s+YANG\\s+TERSELAMATKAN|Harta\\s+benda\\s+yang\\s+terselamatkan');
  addStop(!hasSem('luas'), 'stopluas', 'LUAS\\s+AREA|Areal\\s+yang\\s+terbakar|AREAL\\s+YANG\\s+TERBAKAR');
  addStop(!hasSem('tindakan') && !hasSem('rincian'), 'stoptindakan', 'TINDAKAN|Tindakan|PENANGANAN');
  addStop(!hasSem('rincian') && !hasSem('tindakan'), 'stoprincian', 'RINCIAN\\s+KEGIATAN|Rincian\\s+kegiatan|Rincian\\s+Kegiatan|Uraian\\s+kegiatan');
  addStop(!hasSem('armada'), 'stoparmada', 'JUMLAH\\s+UNIT\\s+KENDARA(?:AN|KAN)\\s+YANG\\s+DIGUNAKAN|JUMLAH\\s+ARMADA\\s+YANG\\s+DIGUNAKAN|Jumlah\\s+unit\\s+kendaraan');
  // date/time generic
  addStop(!(hasSem('tanggal') || hasSem('hari')), 'stoptanggal', 'HARI(?:\\s+DAN|,)?\\s+TANGGAL(?:\\s+PELAKSANAAN)?|Hari(?:\\s+dan|,)?\\s+tanggal|Hari/Tanggal');
  // always add penutup boundaries (these are never data fields)
  stopDefs.push({ key: 'stoppenutup', pattern: 'Pelaksanaan\\s+kegiatan\\s+tersebut' });
  stopDefs.push({ key: 'stoppenutup', pattern: 'Demikian\\s+(?:yang\\s+dapat\\s+)?kami\\s+(?:sampaikan|laporkan)' });
  stopDefs.push({ key: 'stoppenutup', pattern: 'Demikian\\s+yang\\s+dapat' });

  for (const s of stopDefs) {
    t = t.replace(new RegExp(`\\*[ \\t]*(?:${s.pattern})[ \\t]*[:：.,-]*[ \\t]*\\*(?:[ \\t]*[:：.,-]*)?`, 'giu'), `\n${MARK_OPEN}${s.key}${MARK_CLOSE} `);
    t = t.replace(new RegExp(`(^|\\n)[ \\t]*[.#\\-–—*]*[ \\t]*(?:${s.pattern})(?![\\p{L}\\p{N}])[ \\t]*[:：.,-]*[ \\t]*`, 'giu'), (_m, nl: string) => `${nl}\n${MARK_OPEN}${s.key}${MARK_CLOSE} `);
  }
  return t;
}

function splitSections(raw: string, fields: DynamicFormatField[]): Record<string, string> {
  const marked = stripMarkup(markLabels(raw, fields));
  const parts = marked.split(new RegExp(`${MARK_OPEN}([\\w-]+)${MARK_CLOSE}`));
  const sections: Record<string, string> = {};
  for (let i = 1; i < parts.length; i += 2) {
    const key = parts[i];
    const value = parts[i + 1] || '';
    if (!(key in sections)) sections[key] = value;
    else sections[key] = `${sections[key]}\n${value}`.trim();
  }
  return sections;
}

function normalizeTime(value: string): string {
  if (!value) return '';
  // tolerate "11 .22 wib", "11.25. wib", "13 .30wib", "10. .45 wib", "07:00 - 15:00wib" (take first)
  let s = String(value).replace(/wib|wita|wit/gi, ' ').replace(/\s+/g, ' ').trim();
  // fix malformed separators: "10 .30" -> "10.30", "10. 00" -> "10.00", "10. .45" -> "10.45"
  s = s.replace(/(\d)\s+[.:,]\s*(\d)/g, '$1.$2').replace(/(\d)[.:,]\s+[.:,]\s*(\d)/g, '$1.$2').replace(/(\d)[.:,]\s+(\d)/g, '$1.$2');
  const m = /(\d{1,2})\s*[.:,]\s*(\d{1,2})(?:\s*[.:,]\s*(\d{1,2}))?/.exec(s);
  if (m) return `${m[1].padStart(2,'0')}.${m[2].padStart(2,'0')} WIB`;
  const h = /(\d{1,2})\s*(?:jam|j)\b/i.exec(s);
  if (h) return `${h[1].padStart(2,'0')}.00 WIB`;
  // plain "07 00" rare
  const p = /^(\d{1,2})\s+(\d{2})\b/.exec(s);
  if (p) return `${p[1].padStart(2,'0')}.${p[2].padStart(2,'0')} WIB`;
  return single(value);
}
function parseGps(value: string): { latitude: string; longitude: string } {
  const raw = String(value || '').replace(/[°º⁰]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!raw) return { latitude: '', longitude: '' };
  const norm = (s: string) => s.replace(',', '.').replace(/^\+/, '');
  const valid = (latS: string, lngS: string) => {
    const la = Number(latS), lo = Number(lngS);
    if (!Number.isFinite(la) || !Number.isFinite(lo)) return false;
    if (Math.abs(la) > 90 || Math.abs(lo) > 180) return false;
    if (Math.abs(la) < 0.0001 && Math.abs(lo) < 0.0001) return false;
    // prefer Indonesia-ish coords or high-precision pairs
    if (la >= -11.5 && la <= 6.5 && lo >= 94.5 && lo <= 141.5) return true;
    return /[.,]\d{3,}/.test(latS) && /[.,]\d{3,}/.test(lngS);
  };

  // 1) Direction markers (including spaced decimals like "7. 92025 S. 111. 51157. E")
  const spacedNum = (s: string) => s.replace(/\s+/g, '').replace(',', '.');
  const mDir = /([-+]?\d+(?:[.,]\s*\d+)?)\s*([NSns])[.,;]?\s*[,.;\s/]+\s*([-+]?\d+(?:[.,]\s*\d+)?)\s*(?:[.,;]?\s*)?([EWew])\b/.exec(raw);
  if (mDir) {
    let lat = norm(spacedNum(mDir[1])); let lng = norm(spacedNum(mDir[3]));
    if (/s/i.test(mDir[2]) && !lat.startsWith('-')) lat = `-${lat}`;
    if (/w/i.test(mDir[4]) && !lng.startsWith('-')) lng = `-${lng}`;
    if (valid(lat, lng)) return { latitude: lat, longitude: lng };
  }

  // 2) Comma-decimal Indonesian style: "-7,8486004, 111,4169136"
  const commaDec = raw.match(/([-+]?\d{1,3}),(\d{3,})\s*[,;]\s*([-+]?\d{1,3}),(\d{3,})/);
  if (commaDec) {
    const lat = `${commaDec[1].replace(/^\+/, '')}.${commaDec[2]}`;
    const lng = `${commaDec[3].replace(/^\+/, '')}.${commaDec[4]}`;
    if (valid(lat, lng)) return { latitude: lat, longitude: lng };
  }

  // 3) Dot-decimal pairs
  const dotPairRe = /([-+]?\d{1,3}\.\d+)\s*[,;\s/]+\s*([-+]?\d{1,3}\.\d+)/g;
  let dp: RegExpExecArray | null;
  while ((dp = dotPairRe.exec(raw))) {
    const lat = dp[1].replace(/^\+/, ''); const lng = dp[2].replace(/^\+/, '');
    if (valid(lat, lng)) return { latitude: lat, longitude: lng };
  }

  // 4) Normalized pairs
  const normalized = raw
    .replace(/(\d)-(\d{4,7})\b/g, '$1.$2')
    .replace(/\b(\d{1,3})\s+(\d{5,7})\b/g, '$1.$2');
  const pairRe = /([-+]?\d{1,3}(?:[.,]\d+)?)\s*[,;\s/]+\s*([-+]?\d{1,3}(?:[.,]\d+)?)/g;
  let pair: RegExpExecArray | null;
  while ((pair = pairRe.exec(normalized))) {
    const lat = norm(pair[1]); const lng = norm(pair[2]);
    if (valid(lat, lng)) return { latitude: lat, longitude: lng };
  }

  // 5) Fallback decimal numbers
  const nums = normalized.match(/-?\d{1,3}[.,]\d{3,}/g) || [];
  for (let i = 0; i + 1 < nums.length; i++) {
    const lat = norm(nums[i]); const lng = norm(nums[i + 1]);
    if (valid(lat, lng)) return { latitude: lat, longitude: lng };
  }
  return { latitude: '', longitude: '' };
}

interface DynamicParseResult {
  values: Record<string, string>;
  missing: Array<{ key: string; label: string }>;
  parsed: ParsedReport;
  formatVersion?: number;
  derivedFields?: DynamicFormatField[];
}

/** Ekstrak definisi field dari template (baris berlabel "LABEL:"). Berguna sebagai fallback saat fields belum dikonfigurasi. */
export function extractFieldsFromTemplate(template: string): DynamicFormatField[] {
  const lines = String(template || '').split(/\r?\n/);
  const found: DynamicFormatField[] = [];
  const seen = new Set<string>();
  const add = (label: string) => {
    label = label.trim().replace(/\s+/g, ' ');
    // strip placeholders like [Hari] or trailing placeholder text after label-only lines
    label = label.replace(/\s*\[[^\]]*\].*$/, '').trim();
    if (!label || label.length < 2) return;
    // reject document titles / headers / boilerplate (not data fields)
    if (/^(kepada|yth|tembusan|dokumentasi terlampir|demikian yang|pelaksanaan kegiatan|lampiran|nomor|hal|perihal|assalamualaikum|bismillah)\b/i.test(label)) return;
    if (/^laporan\b/i.test(label) && !/laporan\s+masuk/i.test(label)) return; // titles like "LAPORAN PEMAKAIAN KENDARAAN", keep "LAPORAN MASUK"
    if (/^mohon\s+ijin\b/i.test(label)) return;
    if (/^berikut\s+kami\b/i.test(label)) return;
    if (/^hari\s+pelaksanaan\s+dan\s+lokasi\s+kegiatan\b/i.test(label)) return; // composite section header in piket formats (sub-fields follow)
    if (/^(di|-|ponorogo|1\.|2\.)$/i.test(label)) return;
    const key = label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/(^_|_$)/g, '').slice(0, 48);
    if (!key || key.length < 2 || seen.has(key)) return; seen.add(key);
    const lower = label.toLowerCase();
    let type: DynamicFormatField['type'] = 'text';
    if (/mulai|selesai|kembali|berangkat|tiba|laporan\s+masuk|waktu|jam|pukul/.test(lower) && !/estimasi/.test(lower)) type = 'time';
    else if (/kronolog|tindakan|uraian|rincian|kegiatan|kendala|personil|keterangan|catatan/.test(lower)) type = 'multiline';
    // mulai/selesai/kembali/tiba/laporan masuk are time-like in this domain
    if (/(mulai|selesai|kembali).*(kegiatan|mako)/i.test(lower) || /tiba.*lokasi/i.test(lower) || /laporan.*masuk/i.test(lower) || /waktu.*berangkat/i.test(lower)) type = 'time';
    // estimasi is text/description (e.g. "20 Menit"), not clock time
    if (/estimasi/.test(lower)) type = 'text';
    found.push({ key, label, aliases: [label, label.toUpperCase()], required: false, type });
  };
  const isLikelyLabel = (s: string) => {
    const t = s.trim();
    if (t.length < 2 || t.length > 65) return false;
    // reject values/placeholders
    if (/^\[/.test(t) || /^\d{1,2}[.:]\d{2}/.test(t)) return false;
    // reject obvious sentences/titles
    if (/^(kepada|yth|mohon\s+ijin|berikut\s+kami|demikian|pelaksanaan\s+kegiatan\s+tersebut)\b/i.test(t)) return false;
    // allow ALL CAPS, or Title-like short labels, or mixed known patterns
    const letters = t.replace(/[^A-Za-zÀ-ÿ]/g, '');
    if (!letters) return false;
    const upper = letters.replace(/[^A-ZÀ-Ý]/g, '').length;
    const ratio = upper / letters.length;
    if (ratio >= 0.6) return true; // mostly uppercase
    if (/^(hari|tanggal|tgl|lokasi|waktu|jam|pelapor|pemohon|objek|korban|kronologi|tindakan|rincian|personil|kendala|penyebab|pemilik|penghuni|armada|jarak|estimasi|jenis|nopol|kondisi|regu|danru|yang\s+melapor|melaporkan)\b/i.test(t)) return true;
    return false;
  };
  for (const raw of lines) {
    const cleaned = raw.replace(/[*_`~]/g, '');
    let any = false;
    // 1) All LABEL: or LABEL ： patterns anywhere on line
    const reColon = /([A-ZÀ-ÿ][A-Za-zÀ-ÿ0-9 /(),.&-]{1,60}?)\s*[:：]/g;
    let m: RegExpExecArray | null;
    while ((m = reColon.exec(cleaned))) {
      if (isLikelyLabel(m[1])) { add(m[1]); any = true; }
    }
    if (any) continue;
    // 2) Label-only line without colon (common: *Kronologi*, *TINDAKAN*, *OBJEK*)
    const trimmed = cleaned.trim();
    if (isLikelyLabel(trimmed) && !/[:：]/.test(trimmed) && trimmed.split(/\s+/).length <= 8) {
      add(trimmed);
    }
  }
  return found;
}

/**
 * Parse report text using a dynamic format config. Returns canonical ParsedReport-compatible
 * shape (for sheet row mapping) plus raw dynamic values.
 */
export function parseDynamic(rawText: string, format: DynamicFormatConfig, clientValues?: Record<string, unknown>): DynamicParseResult {
  let fields = Array.isArray(format?.fields) ? format.fields.filter(f => f && f.key && f.label) : [];
  let derived: DynamicFormatField[] | undefined;
  if (!fields.length && format?.template) {
    derived = extractFieldsFromTemplate(format.template);
    fields = derived;
  }
  // build sec with original fields for raw section values, but use expanded matching in markLabels already done
  const sec = splitSections(rawText, fields);
  const plain = cleanDynamicText(rawText);

  const values: Record<string,string> = {};
  // Nilai terstruktur dari form admin menang atas hasil parsing teks (sumber kebenaran kolom).
  if (clientValues && typeof clientValues === 'object') {
    const byKey = new Map(fields.map(f => [f.key, f]));
    for (const [rawKey, rawValue] of Object.entries(clientValues)) {
      const normalizedKey = String(rawKey || '').toLowerCase();
      if (!normalizedKey) continue;
      const field = byKey.get(normalizedKey);
      const normalized = normalizeClientValue(field, rawValue);
      if (normalized) values[field ? field.key : normalizedKey] = normalized;
    }
  }
  for (const f of fields) {
    // Prefer structured client form value (source of truth) over parsed text.
    const clientVal = String(values[f.key] ?? '').trim();
    const raw = clientVal || sec[f.key] || '';
    if (f.type === 'multiline') {
      const ls = linesOf(String(raw), true);
      values[f.key] = ls.length ? ls.join('\n') : clientVal;
    } else if (f.type === 'time') {
      values[f.key] = normalizeTime(raw) || clientVal;
    } else if (f.type === 'checklist') {
      const items = String(raw || '')
        .split(/\s*[,;\n]\s*/)
        .map((s) => tidy(s, false))
        .filter(Boolean);
      values[f.key] = items.join(', ');
    } else {
      let v = single(raw, false);
      // cleanup: generic jam/waktu field polluted by narrative text -> keep time/range if present
      const sem = fieldSemantic((f.key + ' ' + f.label).toLowerCase());
      const isGenericWaktu = (sem.has('waktu') || /^jam$/i.test(f.label)) && !sem.has('estimasi') && !sem.has('laporan_masuk') && !sem.has('berangkat') && !sem.has('tiba') && !sem.has('mulai') && !sem.has('selesai') && !sem.has('kembali');
      if (isGenericWaktu && v && v.length > 30) {
        const tr = v.match(/(\d{1,2}[.:,]\s*\d{2}\s*(?:WIB|wib|Wita|WITA)?\s*(?:[-–—/]+|s\.?\/?d\.?)\s*(?:\d{1,2}[.:,]\s*\d{2}\s*(?:WIB|wib|Wita|WITA)?|selesai))/i)
          || v.match(/(\d{1,2}[.:,]\s*\d{2}\s*(?:WIB|wib)(?:\s*\/\s*selesai)?)/i);
        if (tr) v = tr[1].replace(/\s+/g,' ').trim();
      }
      values[f.key] = v || clientVal;
    }
  }

  // Flexible getters: exact key(s) first, then semantic key match across sec/values
  const allKeys = Array.from(new Set([...Object.keys(sec), ...Object.keys(values), ...fields.map(f=>f.key)]));
  const findVal = (preds: Array<(k:string)=>boolean>, mode: 'single'|'block'|'time' = 'single'): string => {
    // exact semantic scan over known keys
    for (const k of allKeys) {
      if (!preds.some(p=>p(k))) continue;
      const raw = sec[k] ?? values[k] ?? '';
      const s = String(raw || '');
      if (!s.trim()) continue;
      if (mode === 'time') { const t = normalizeTime(s); if (t) return t; continue; }
      if (mode === 'block') { const ls = linesOf(s, true); if (ls.length) return ls.join('\n'); continue; }
      const v = single(s, false); if (v) return v;
    }
    return '';
  };
  const get = (...keys: string[]) => { for (const k of keys) { const v = sec[k] ?? values[k]; if (v && tidy(String(v))) return single(String(v)); } return ''; };
  const getB = (...keys: string[]) => { for (const k of keys) { const v = sec[k] ?? values[k]; if (v && linesOf(String(v), true).length) return linesOf(String(v), true).join('\n'); } return ''; };
  const getT = (...keys: string[]) => normalizeTime(get(...keys));
  const g = (keys: string[], preds: Array<(k:string)=>boolean>) => get(...keys) || findVal(preds, 'single');
  const gb = (keys: string[], preds: Array<(k:string)=>boolean>) => getB(...keys) || findVal(preds, 'block');
  const gt = (keys: string[], preds: Array<(k:string)=>boolean>) => getT(...keys) || findVal(preds, 'time');

  let hari = g(['hari','day','hari_pelaksanaan','hari_pelaksanaan_dan_lokasi_kegiatan'], [k=>/^hari(_pelaksanaan)?$/i.test(k)]);
  let tanggal = g(['tanggal','date','tgl','tgl_pelaksanaan','hari_tanggal','hariTanggal','tanggal_pelaksanaan','hari_dan_tanggal','hari_tanggal_pelaksanaan','hari_dan_tanggal_pelaksanaan'], [k=>/tanggal|tgl/i.test(k) && !/jam|waktu/i.test(k)]);
  // split combined "Hari, Tanggal" or "HARI DAN TANGGAL" / value that contains day name
  const splitHariTanggal = (v: string) => {
    const hm = /^(Minggu|Senin|Selasa|Rabu|Kamis|Jum'?at|Jumat|Sabtu)\s*[,/-]?\s*(.+)$/i.exec(String(v || '').trim());
    if (hm) return { h: hm[1].replace(/jum'?at/i,'Jumat'), t: hm[2].trim() };
    return null;
  };
  if (tanggal && !hari) { const sp = splitHariTanggal(tanggal); if (sp) { hari = sp.h; tanggal = sp.t; } }
  if (hari && !tanggal) { const sp = splitHariTanggal(hari); if (sp) { hari = sp.h; tanggal = sp.t; } }
  // key-value fallback from raw text (tolerant): "- Hari : kamis", "Tgl : 05 November 2026"
  if (!hari) { const m = /\b(?:Hari)\s*[:：]\s*([A-Za-zÀ-ÿ'’]+(?:\s*,[^\n]*)?)/i.exec(plain); if (m) { const sp = splitHariTanggal(m[1]); hari = sp?.h || m[1].replace(/,.*$/,'').trim(); if (sp?.t && !tanggal) tanggal = sp.t; } }
  if (!tanggal) { const m = /\b(?:Tgl|Tanggal)\s*[:：]\s*([^\n]+)/i.exec(plain); if (m) { const v = m[1].trim(); const sp = splitHariTanggal(v); tanggal = sp?.t || v; if (sp?.h && !hari) hari = sp.h; } }
  if (!tanggal) { const m = /(\d{1,2}\s+[A-Za-zÀ-ÿ.]+\s+\d{4}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/.exec(plain); if (m) tanggal = m[1]; }
  // clean "PELAKSANAAN ..." prefix contamination
  if (tanggal) tanggal = tanggal.replace(/^(pelaksanaannya?|pelaksanaan)\s*[:：,.-]?\s*/i, '').replace(/\s+/g,' ').trim();
  if (hari) { const dn = DAY_NAMES.find(d => d.toLowerCase() === hari.toLowerCase().replace(/'/g,"'")) || DAY_NAMES.find(d => hari.toLowerCase().startsWith(d.toLowerCase().slice(0,3))); if (dn) hari = dn; }
  const hariFinal = hari || (()=>{ const d=parseIndonesianDate(tanggal); return d ? DAY_NAMES[d.getDay()] : ''; })();

  // Sinkronkan nilai ter-resolve ke field dinamis agar validasi/penulisan kolom konsisten
  const syncValue = (keys: string[], value: string) => {
    if (!value) return;
    for (const k of keys) {
      if (!(k in values)) continue;
      const cur = String(values[k] || '').trim();
      if (!cur || /hari\s*pelaksanaan|lokasi\s*kegiatan|^pelaksanaan$/i.test(cur)) values[k] = value;
    }
  };
  syncValue(['hari','day','hari_pelaksanaan','hari_pelaksanaan_dan_lokasi_kegiatan'], hariFinal);
  syncValue(['tanggal','date','tgl','tgl_pelaksanaan','hari_tanggal','hariTanggal','tanggal_pelaksanaan','hari_dan_tanggal','hari_tanggal_pelaksanaan','hari_dan_tanggal_pelaksanaan'], tanggal);
  // also sync to any key containing tanggal/hari
  for (const k of Object.keys(values)) {
    if (/tanggal|tgl/i.test(k) && !/jam|waktu/i.test(k)) { const cur = String(values[k]||'').trim(); if (!cur || /^pelaksanaan/i.test(cur)) values[k] = tanggal || values[k]; }
  }

  // GPS / coordinates
  const lokasiFieldByType = fields.find(f => f.type === 'location');
  const lokasiVal = gb(['lokasi','alamat','location','lokasi_kejadian','tempat'], [k=>/^(lokasi|alamat|tempat)/i.test(k) && !/tiba/i.test(k)])
    || (lokasiFieldByType ? String(sec[lokasiFieldByType.key] ?? values[lokasiFieldByType.key] ?? '') : '');
  const gpsRaw = g(['gps','koordinat','latlng','koordinat_gps','titik_koordinat'], [k=>/gps|koordinat|latlng/i.test(k)]) || lokasiVal.match(/GPS\s*[:：]?\s*([^\n]+)/i)?.[1] || plain.match(/\bGPS\s*[:：]?\s*([^\n]+)/i)?.[1] || '';
  let gps = parseGps(gpsRaw);
  if (!gps.latitude && lokasiFieldByType) gps = parseGps(String(sec[lokasiFieldByType.key] ?? values[lokasiFieldByType.key] ?? ''));
  if (!gps.latitude) { const lat = g(['latitude','lat'], [k=>/^lat(itude)?$/i.test(k)]); const lng = g(['longitude','lng','long'], [k=>/^(lon|lng|longitude|bujur)/i.test(k)]); if (lat && lng) gps = parseGps(`${lat}, ${lng}`); }
  if (!gps.latitude) { const gmap = g(['google_maps','googleMaps','maps','link_maps'], [k=>/google.?maps|link.?maps/i.test(k)]); const gm = /[?@](-?\d+\.\d+),(-?\d+\.\d+)/.exec(gmap); if (gm) gps = { latitude: gm[1], longitude: gm[2] }; }
  if (!gps.latitude) gps = parseGps(lokasiVal || plain);
  const googleMaps = gps.latitude && gps.longitude ? `https://www.google.com/maps?q=${gps.latitude},${gps.longitude}` : (g(['google_maps','googleMaps','maps','link_maps'], [k=>/google.?maps|link.?maps/i.test(k)]) || '');

  // clean lokasi: remove inline GPS coords, "Alamat"/"GPS"/"Koordinat" sublabels
  const cleanLokasi = (val: string): string => {
    if (!val) return '';
    const isCoordLine = (l: string) => {
      const n = l.replace(/[°º⁰]/g,'').replace(/\s+/g,' ').trim();
      if (/^[-+]?\d{1,3}(?:[.,]\s*\d+)?\s*[NSns]?[.,;]?\s*[,.;\s/]+\s*[-+]?\d{1,3}(?:[.,]\s*\d+)?\s*(?:[.,;]?\s*)?[EWew]?[.,;]?\s*$/i.test(n)) return true;
      if (/^[-+]?\d{1,3}[.,]\d+\s*[,;\s/]+\s*[-+]?\d{1,3}[.,]\d+\s*$/i.test(n.replace(/\s+/g,''))) return true;
      // spaced direction format: "7. 92025 S. 111. 51157. E"
      if (/^\d{1,3}[.,]\s*\d+\s*[NSns][.,;]?\s*\d{1,3}[.,]\s*\d+\s*(?:[.,;]?\s*)?[EWew][.,;]?\s*$/i.test(n)) return true;
      return false;
    };
    let out = val
      .split('\n').map(l=>l.trim())
      .map(l => l.replace(/^(alamat|gps|koordinat)\b\s*[:：.-]*/i, '').trim())
      .filter(l => l && !/^(alamat|gps|koordinat)\b\s*[:：.-]*$/i.test(l))
      .filter(l => !isCoordLine(l))
      .join(' ')
      .replace(/[-+]?\d{1,3}[.,]\s*\d+\s*[NSns]?[.,;]?\s*[,.;\s/]+\s*[-+]?\d{1,3}[.,]\s*\d+\s*(?:[.,;]?\s*)?[EWew]?[.,;]?/gi, ' ')
      .replace(/\b(GPS|KOORDINAT)\b\s*[:：.-]*/gi, ' ')
      .replace(/\s{2,}/g, ' ').replace(/^(alamat|lokasi)\s*[:：.-]\s*/i, '').trim();
    if (!out) {
      const locRaw = val.replace(/[-+]?\d{1,3}[.,]\s*\d+\s*[NSns]?[.,;]?\s*[,.;\s/]+\s*[-+]?\d{1,3}[.,]\s*\d+\s*(?:[.,;]?\s*)?[EWew]?[.,;]?/gi, ' ')
        .replace(/\b(GPS|KOORDINAT|Alamat)\b\s*[:：.-]*/gi, ' ').replace(/\s+/g,' ').trim();
      if (locRaw && locRaw.length > 3) out = locRaw;
    }
    return out;
  };
  const lokasiClean = cleanLokasi(lokasiVal);

  const pelapor = g(['pelapor','pemberi_informasi','pemohon','nama_pelapor','yang_melapor','pelapor_pemohon'], [k=>/pemberi.?informasi|pelapor.?pemohon|^pemohon$/i.test(k) || (/pelapor/i.test(k) && !/yang.?melapor/i.test(k))]);
  const melaporkanBlock = gb(['yang_melaporkan','melaporkan','nama_danru','namaDanru','petugas_pelapor'], [k=>/yang.?melapor|melaporkan/i.test(k)]);
  const melaporkanLine = g(['yang_melaporkan','melaporkan','nama_danru','namaDanru','petugas_pelapor'], [k=>/yang.?melapor|melaporkan/i.test(k)]);
  const danruField = g(['danru','regu','komandan_regu'], [k=>/^(danru|ndand?ru|regu|komandan)/i.test(k)]);
  const personilVal = gb(['personil','personil_terlibat','anggota','petugas','personil_yang_terlibat'], [k=>/personil|anggota|petugas/i.test(k)]);
  const rincianVal = gb(['rincian_kegiatan','rincian','kegiatan','uraian_kegiatan'], [k=>/rincian|uraian.?kegiatan/i.test(k)]);
  const tindakanVal = gb(['tindakan','penanganan','upaya','tindakan_yang_dilakukan'], [k=>/tindakan|penanganan|upaya/i.test(k)]);
  const kronologiVal = gb(['kronologi','kronologi_kejadian','uraian','kejadian'], [k=>/kronolog/i.test(k)]);
  const armadaVal = gb(['armada','kendaraan','unit_kendaraan','sarana','jumlah_armada_yang_digunakan','jumlah_unit_kendaraan_yang_digunakan','jumlah_unit_kendarakan_yang_digunakan'], [k=>/armada|kendara|unit/i.test(k) && !/^jumlah/i.test(k) || /jumlah.*(armada|unit|kendara)/i.test(k)]);
  const melaporkanText = (melaporkanBlock || melaporkanLine || '').trim();
  const melaporkanFlat = melaporkanText.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
  const melaporkanLines = melaporkanText.split('\n').map(l=>l.trim()).filter(Boolean);
  const cm = /^(.*?)\s*(?:Komandan|Danru|Ndanru|Ndanru\s+Regu|Dandru)\s+(?:Regu\s+)?([A-Za-z0-9]+)\b/i.exec(melaporkanFlat)
    || /^(.*?)\s*(?:Komandan|Danru|Ndanru|Dandru)\b.*?\bRegu\s+([A-Za-z0-9]+)\b/i.exec(melaporkanFlat);
  const reguLetter = cm?.[2]
    || /\b(?:Komandan|Danru|Ndanru|Dandru)\s+(?:Regu\s+)?([A-Za-z0-9]+)\b/i.exec(melaporkanFlat)?.[1]
    || /\bRegu\s+([A-Za-z0-9]+)\b/.exec(`${personilVal}\n${rincianVal}\n${melaporkanFlat}`)?.[1]
    || /\bRegu\s+([A-Za-z0-9]+)\s+(?:Damkar|Satpol\s+PP)/i.exec(plain)?.[1]
    || /\bNdanru\s+([A-Za-z0-9]+)\b/i.exec(melaporkanFlat)?.[1]
    || '';
  const danru = danruField || (reguLetter ? (/^\d+$/.test(reguLetter) ? `Ndanru ${reguLetter}` : `Regu ${reguLetter.toUpperCase()}`) : '');
  let yangMelaporkan = cm ? tidy(cm[1], true) : '';
  if (!yangMelaporkan) {
    // prefer first line that is not itself a danru/regu descriptor
    const firstLine = melaporkanLines[0] || '';
    const secondLine = melaporkanLines[1] || '';
    if (/^(?:danru|ndanru|ndandru|komandan)\b/i.test(firstLine) && secondLine) yangMelaporkan = tidy(secondLine, true);
    else yangMelaporkan = tidy(firstLine, true);
  }
  // if name accidentally absorbed danru text, trim trailing danru part
  yangMelaporkan = yangMelaporkan.replace(/\s*(?:,?\s*)?(?:Komandan|Danru|Ndanru|Ndanru\s+Regu|Dandru)\b.*$/i, '').trim();
  const namaDanru = yangMelaporkan || tidy(melaporkanLines[0] || melaporkanFlat, true);

  // resolve canonical values
  const waktuLaporan = gt(['waktu_masuk','laporan_masuk','waktu_laporan','jam_laporan'], [k=>/laporan.?masuk|waktu.?masuk|jam.?laporan|waktu.?laporan/i.test(k)]);
  const waktuBerangkat = gt(['waktu_berangkat','berangkat','jam_berangkat'], [k=>/berangkat/i.test(k)]);
  const waktuTiba = gt(['waktu_tiba','tiba','tiba_di_lokasi','jam_tiba','tiba_dilokasi'], [k=>/tiba/i.test(k) && !/kembali|mako/i.test(k)]);
  const waktuMulai = gt(['waktu_mulai','mulai','mulai_penanganan','mulai_kegiatan'], [k=>/mulai/i.test(k)]);
  const waktuSelesai = gt(['waktu_selesai','selesai','selesai_penanganan','selesai_kegiatan'], [k=>/selesai/i.test(k) && !/kembali/i.test(k)]);
  const waktuKembali = gt(['waktu_kembali','kembali','tiba_kembali','tiba_kembali_di_mako','kembali_ke_mako'], [k=>/kembali|mako/i.test(k)]);
  const objekVal = g(['objek','jenis_kejadian','jenis_laporan','kategori_kejadian','header'], [k=>/^objek$/i.test(k) || /jenis.?kejadian|jenis.?laporan|objek.?odnk/i.test(k)]);
  const pemilikVal = g(['pemilik','owner','pemilik_objek'], [k=>/pemilik/i.test(k)]);
  const korbanVal = g(['korban','jumlah_korban'], [k=>/korban/i.test(k)]);
  const penyebabVal = g(['penyebab','dugaan_penyebab'], [k=>/penyebab/i.test(k)]);
  const kerugianVal = g(['kerugian','perkiraan_kerugian','taksiran_kerugian'], [k=>/kerugian/i.test(k)]);
  const hartaVal = g(['harta_terselamatkan','harta','aset_terselamatkan','perkiraan_harta_benda_yang_terselamatkan'], [k=>/harta|terselamat/i.test(k)]);
  const luasVal = g(['luas_area','luas','areal','areal_terbakar','luas_terbakar'], [k=>/luas|areal/i.test(k)]);
  const jarakVal = g(['jarak','jarak_tempuh','jarak_tempuh_perjalanan'], [k=>/jarak/i.test(k)]);
  const estimasiVal = g(['estimasi','estimasi_waktu','estimasi_perjalanan','estimasi_waktu_perjalanan','estimas_waktu_perjalanan'], [k=>/estimasi/i.test(k)]);
  const jumlahArmadaVal = g(['jumlah_unit','jumlah_armada','jumlahArmada','jumlah_kendaraan'], [k=>/jumlah.*(unit|armada|kendara)/i.test(k)]);
  const kendalaVal = gb(['kendala','hambatan'], [k=>/kendala|hambatan/i.test(k)]);
  const penghuniVal = g(['penghuni','jumlah_penghuni'], [k=>/penghuni/i.test(k)]);

  // Fallback: if a required/configured field is still empty, try to extract by its own label/aliases from text
  const fillFromText = (f: DynamicFormatField): string => {
    const aliases = Array.from(new Set([f.label, ...(f.aliases || [])])).filter(Boolean).sort((a,b)=>b.length-a.length);
    for (const a of aliases) {
      const tok = String(a || '').trim().replace(/[*_`~]/g,'').split(/[/(]/)[0].trim();
      if (tok.length < 3) continue;
      const esc = escRe(tok).replace(/\s+/g, '\\s+');
      // same line: Label: value
      const re1 = new RegExp(`(?:^|\\n)[ \\t]*[.#\\-–—*]*[ \\t]*${esc}(?![\\p{L}\\p{N}])[ \\t]*[:：.,-]*[ \\t]*([^\\n]{1,400})`, 'iu');
      const m1 = re1.exec(plain);
      if (m1) {
        const val = tidy(m1[1] || '');
        if (val && !/^[-\\s.•:：]+$/.test(val) && val.length >= 1) return f.type === 'multiline' ? val : (f.type === 'time' ? normalizeTime(val) || val : val);
      }
      // next line: Label\nvalue
      const re2 = new RegExp(`(?:^|\\n)[ \\t]*[.#\\-–—*]*[ \\t]*${esc}(?![\\p{L}\\p{N}])[ \\t]*[:：.,-]*[ \\t]*\\n+[ \\t]*([^\\n]{1,400})`, 'iu');
      const m2 = re2.exec(plain);
      if (m2) {
        const val = tidy(m2[1] || '');
        if (val && !/^[-\\s.•:：]+$/.test(val) && val.length >= 1) return f.type === 'multiline' ? val : (f.type === 'time' ? normalizeTime(val) || val : val);
      }
    }
    return '';
  };

  // Sync canonical/semantic values back into dynamic values for ALL fields (so required checks don't fail when data is present)
  for (const f of fields) {
    const cur = String(values[f.key] || '').trim();
    if (cur) continue;
    const sem = fieldSemantic((f.key + ' ' + f.label).toLowerCase());
    let candidate = '';
    if (sem.has('tanggal') && sem.has('hari')) candidate = [hariFinal, tanggal].filter(Boolean).join(', ');
    else if (sem.has('tanggal')) candidate = tanggal || hariFinal;
    else if (sem.has('hari')) candidate = hariFinal || tanggal;
    if (!candidate && sem.has('laporan_masuk')) candidate = waktuLaporan;
    if (!candidate && sem.has('berangkat')) candidate = waktuBerangkat;
    if (!candidate && sem.has('tiba')) candidate = waktuTiba;
    if (!candidate && sem.has('mulai')) candidate = waktuMulai;
    if (!candidate && sem.has('selesai')) candidate = waktuSelesai;
    if (!candidate && sem.has('kembali')) candidate = waktuKembali;
    if (!candidate && sem.has('lokasi') && !(sem.has('hari') && sem.has('tanggal'))) candidate = lokasiClean || lokasiVal;
    if (!candidate && sem.has('gps')) candidate = gps.latitude && gps.longitude ? `${gps.latitude}, ${gps.longitude}` : '';
    if (!candidate && sem.has('jarak')) candidate = jarakVal;
    if (!candidate && sem.has('estimasi')) candidate = estimasiVal;
    if (!candidate && sem.has('yang_melaporkan')) candidate = melaporkanText || yangMelaporkan || namaDanru;
    if (!candidate && sem.has('pelapor')) candidate = pelapor;
    if (!candidate && sem.has('personil')) candidate = personilVal;
    if (!candidate && sem.has('kronologi')) candidate = kronologiVal;
    if (!candidate && sem.has('tindakan')) candidate = tindakanVal;
    if (!candidate && sem.has('rincian')) candidate = rincianVal || tindakanVal;
    if (!candidate && sem.has('armada')) candidate = armadaVal;
    if (!candidate && sem.has('objek')) candidate = objekVal;
    if (!candidate && sem.has('korban')) candidate = korbanVal;
    if (!candidate && sem.has('penyebab')) candidate = penyebabVal;
    if (!candidate && sem.has('kendala')) candidate = kendalaVal;
    if (!candidate && sem.has('pemilik')) candidate = pemilikVal;
    if (!candidate && sem.has('penghuni')) candidate = penghuniVal;
    if (!candidate && sem.has('kerugian')) candidate = kerugianVal;
    if (!candidate && sem.has('luas')) candidate = luasVal;
    if (!candidate && sem.has('harta')) candidate = hartaVal;
    if (!candidate && sem.has('danru')) candidate = danru;
    if (!candidate && sem.has('jenis')) candidate = g(['jenis','jenis_kendaraan','type'], [k=>/^jenis$/i.test(k)]);
    if (!candidate && sem.has('nopol')) candidate = g(['nopol','no_polisi','nomor_polisi','plat','no_plat'], [k=>/nopol|plat|nomor.?polisi/i.test(k)]);
    if (!candidate && sem.has('kondisi')) candidate = g(['kondisi'], [k=>/^kondisi$/i.test(k)]);
    // generic waktu/jam field (not specific time slot)
    if (!candidate && (sem.has('waktu') || /^jam$/i.test(f.label)) && !sem.has('estimasi') && !sem.has('laporan_masuk') && !sem.has('berangkat') && !sem.has('tiba') && !sem.has('mulai') && !sem.has('selesai') && !sem.has('kembali')) {
      candidate = g(['jam','waktu','waktu_kegiatan'], [k=>/^(jam|waktu)$/i.test(k)]);
      if (!candidate) candidate = fillFromText(f);
      // if still polluted with lots of non-time text, try to extract time/range portion
      if (candidate && candidate.length > 40) {
        const tr = candidate.match(/(\d{1,2}[.:]\d{2}\s*(?:WIB|wib)?\s*(?:[-–—/sd.]+\s*)?\d{1,2}[.:]\d{2}\s*(?:WIB|wib)?)/i);
        if (tr) candidate = tr[1].replace(/\s+/g,' ').trim();
      }
    }
    // objek/jenis kegiatan fallback: extract from header patterns when label-based extraction missed
    if (!candidate && (sem.has('objek') || (/jenis.?kegiatan|jenis.?kejadian|jenis.?laporan/i.test(f.key + ' ' + f.label)))) {
      // try common embedded header forms
      const m1 = /(?:Pemadaman\s+Kebakaran|Penanganan\s+Kebakaran|Kebakaran)\s*(?:\([^)\n]{1,120}\))?/i.exec(plain);
      const m2 = /(?:Evakuasi|Pelepasan\s+Cincin|Penyelamatan|Penanganan\s+Hewan|Rescue|Pencarian)\b[^\n]{0,100}/i.exec(plain);
      // prefer kebakaran if explicitly mentioned, else evakuasi/rescue-like
      if (/kebakaran/i.test(plain) && m1) candidate = tidy(m1[0], true);
      else if (m2) candidate = tidy(m2[0], true);
      else if (m1) candidate = tidy(m1[0], true);
      // avoid grabbing boilerplate sentences
      if (candidate && /mohon\s+ijin\s+melaporkan|hasil\s+pelaksanaan|kepada|yth/i.test(candidate)) candidate = '';
    }
    // final fallback: extract from text by label/aliases
    if (!candidate) candidate = fillFromText(f);
    if (candidate && String(candidate).trim()) values[f.key] = String(candidate).trim();
  }

  // Final canonical resolution AFTER sync/fill: derive from synced values so custom-key formats are fully supported
  const fv = (pred: (sem: Set<string>, f: DynamicFormatField) => boolean, mode: 'single'|'block'|'time'='single'): string => {
    for (const f of fields) {
      const sem = fieldSemantic((f.key + ' ' + f.label).toLowerCase());
      if (!pred(sem, f)) continue;
      const v = String(values[f.key] || '').trim();
      if (!v) continue;
      if (mode === 'time') return normalizeTime(v) || v;
      if (mode === 'block') return v;
      return v;
    }
    return '';
  };
  // recompute allKeys to include any values filled during sync
  const allKeys2 = Array.from(new Set([...Object.keys(sec), ...Object.keys(values), ...fields.map(f=>f.key)]));
  const findVal2 = (preds: Array<(k:string)=>boolean>, mode: 'single'|'block'|'time' = 'single'): string => {
    for (const k of allKeys2) {
      if (!preds.some(p=>p(k))) continue;
      const raw = sec[k] ?? values[k] ?? '';
      const s = String(raw || '');
      if (!s.trim()) continue;
      if (mode === 'time') { const t = normalizeTime(s); if (t) return t; continue; }
      if (mode === 'block') { const ls = linesOf(s, true); if (ls.length) return ls.join('\n'); continue; }
      const v = single(s, false); if (v) return v;
    }
    return '';
  };
  const g2 = (keys: string[], preds: Array<(k:string)=>boolean>) => get(...keys) || findVal2(preds, 'single');
  const gb2 = (keys: string[], preds: Array<(k:string)=>boolean>) => getB(...keys) || findVal2(preds, 'block');
  const gt2 = (keys: string[], preds: Array<(k:string)=>boolean>) => getT(...keys) || findVal2(preds, 'time');

  const fWaktuLaporan = waktuLaporan || fv(s=>s.has('laporan_masuk'),'time') || gt2(['waktu_masuk','laporan_masuk','waktu_laporan','jam_laporan'], [k=>/laporan.?masuk|waktu.?masuk|jam.?laporan|waktu.?laporan/i.test(k)]);
  const fWaktuBerangkat = waktuBerangkat || fv(s=>s.has('berangkat'),'time') || gt2(['waktu_berangkat','berangkat','jam_berangkat'], [k=>/berangkat/i.test(k)]);
  const fWaktuTiba = waktuTiba || fv(s=>s.has('tiba'),'time') || gt2(['waktu_tiba','tiba','tiba_di_lokasi','jam_tiba','tiba_dilokasi'], [k=>/tiba/i.test(k) && !/kembali|mako/i.test(k)]);
  const fWaktuMulai = waktuMulai || fv(s=>s.has('mulai'),'time') || gt2(['waktu_mulai','mulai','mulai_penanganan','mulai_kegiatan','jam_mulai'], [k=>/mulai/i.test(k)]);
  const fWaktuSelesai = waktuSelesai || fv(s=>s.has('selesai'),'time') || gt2(['waktu_selesai','selesai','selesai_penanganan','selesai_kegiatan','jam_selesai'], [k=>/selesai/i.test(k) && !/kembali/i.test(k)]);
  const fWaktuKembali = waktuKembali || fv(s=>s.has('kembali'),'time') || gt2(['waktu_kembali','kembali','tiba_kembali','tiba_kembali_di_mako','kembali_ke_mako','jam_kembali'], [k=>/kembali|mako/i.test(k)]);

  const fLokasiVal = lokasiVal || fv(s=>s.has('lokasi') && !(s.has('hari') && s.has('tanggal')),'block') || gb2(['lokasi','alamat','location','lokasi_kejadian','tempat','tempat_kejadian'], [k=>/^(lokasi|alamat|tempat)/i.test(k) && !/tiba/i.test(k)]);
  const fLokasiClean = cleanLokasi(fLokasiVal || lokasiVal);

  const fObjek = objekVal || fv(s=>s.has('objek') || s.has('jenis') && !s.has('armada'),'single') || g2(['objek','jenis_kejadian','jenis_laporan','kategori_kejadian','header','jenis_kegiatan'], [k=>/^objek$/i.test(k) || /jenis.?kejadian|jenis.?laporan|objek.?odnk|jenis.?kegiatan/i.test(k)]);
  const fPelapor = pelapor || fv(s=>s.has('pelapor'),'single') || g2(['pelapor','pemberi_informasi','pemohon','nama_pelapor','yang_melapor','pelapor_pemohon'], [k=>/pemberi.?informasi|pelapor.?pemohon|^pemohon$/i.test(k) || (/pelapor/i.test(k) && !/yang.?melapor/i.test(k))]);
  const fPersonil = personilVal || fv(s=>s.has('personil'),'block') || gb2(['personil','personil_terlibat','anggota','petugas','personil_yang_terlibat'], [k=>/personil|anggota|petugas/i.test(k)]);
  const fRincian = rincianVal || fv(s=>s.has('rincian'),'block') || gb2(['rincian_kegiatan','rincian','kegiatan','uraian_kegiatan'], [k=>/rincian|uraian.?kegiatan/i.test(k)]);
  const fTindakan = tindakanVal || fv(s=>s.has('tindakan'),'block') || gb2(['tindakan','penanganan','upaya','tindakan_yang_dilakukan'], [k=>/tindakan|penanganan|upaya/i.test(k)]);
  const fKronologi = kronologiVal || fv(s=>s.has('kronologi'),'block') || gb2(['kronologi','kronologi_kejadian','uraian','kejadian'], [k=>/kronolog/i.test(k)]);
  const fArmada = armadaVal || fv(s=>s.has('armada'),'block') || gb2(['armada','kendaraan','unit_kendaraan','sarana','jumlah_armada_yang_digunakan','jumlah_unit_kendaraan_yang_digunakan'], [k=>/armada|kendara|unit/i.test(k) && !/^jumlah/i.test(k) || /jumlah.*(armada|unit|kendara)/i.test(k)]);
  const fPemilik = pemilikVal || fv(s=>s.has('pemilik'),'single') || g2(['pemilik','owner','pemilik_objek'], [k=>/pemilik/i.test(k)]);
  const fKorban = korbanVal || fv(s=>s.has('korban'),'single') || g2(['korban','jumlah_korban'], [k=>/korban/i.test(k)]);
  const fPenyebab = penyebabVal || fv(s=>s.has('penyebab'),'single') || g2(['penyebab','dugaan_penyebab'], [k=>/penyebab/i.test(k)]);
  const fKerugian = kerugianVal || fv(s=>s.has('kerugian'),'single') || g2(['kerugian','perkiraan_kerugian','taksiran_kerugian'], [k=>/kerugian/i.test(k)]);
  const fHarta = hartaVal || fv(s=>s.has('harta'),'single') || g2(['harta_terselamatkan','harta','aset_terselamatkan','perkiraan_harta_benda_yang_terselamatkan'], [k=>/harta|terselamat/i.test(k)]);
  const fLuas = luasVal || fv(s=>s.has('luas'),'single') || g2(['luas_area','luas','areal','areal_terbakar','luas_terbakar'], [k=>/luas|areal/i.test(k)]);
  const fJarak = jarakVal || fv(s=>s.has('jarak'),'single') || g2(['jarak','jarak_tempuh','jarak_tempuh_perjalanan'], [k=>/jarak/i.test(k)]);
  const fEstimasi = estimasiVal || fv(s=>s.has('estimasi'),'single') || g2(['estimasi','estimasi_waktu','estimasi_perjalanan','estimasi_waktu_perjalanan','estimas_waktu_perjalanan'], [k=>/estimasi/i.test(k)]);
  const fJumlahArmada = jumlahArmadaVal || g2(['jumlah_unit','jumlah_armada','jumlahArmada','jumlah_kendaraan'], [k=>/jumlah.*(unit|armada|kendara)/i.test(k)]);
  const fKendala = kendalaVal || fv(s=>s.has('kendala'),'block') || gb2(['kendala','hambatan'], [k=>/kendala|hambatan/i.test(k)]);
  const fPenghuni = penghuniVal || fv(s=>s.has('penghuni'),'single') || g2(['penghuni','jumlah_penghuni'], [k=>/penghuni/i.test(k)]);
  const fKeterangan = gb2(['keterangan','catatan'], [k=>/keterangan|catatan/i.test(k)]) || fKronologi;

  // If a configured field is semantically "jenis" (object type), prefer it for objek when objekVal empty
  const jenisFieldVal = fv(s=>s.has('jenis') && !s.has('armada'), 'single');

  const missing = fields.filter(f => f.required).filter(f => !String(values[f.key]||'').trim()).map(f => ({ key: f.key, label: f.label || f.key }));

  const parsed: ParsedReport = {
    nomorSpt: g2(['nomor_spt','nomorSpt','spt','no_spt'], [k=>/nomor.?spt|^spt$/i.test(k)]),
    lokasi: fLokasiClean,
    hari: hariFinal, tanggal,
    identitas: g2(['identitas'], [k=>/^identitas$/i.test(k)]) || fPemilik || fObjek || jenisFieldVal || fPelapor,
    pelapor: fPelapor,
    pemilik: fPemilik,
    objek: fObjek || jenisFieldVal,
    penghuni: fPenghuni,
    latitude: gps.latitude, longitude: gps.longitude, googleMaps,
    korban: fKorban,
    penyebab: fPenyebab,
    kronologi: fKronologi,
    tindakan: fTindakan,
    kerugian: fKerugian,
    hartaTerselamatkan: fHarta,
    luasArea: fLuas,
    jarakTempuh: fJarak,
    estimasiPerjalanan: fEstimasi,
    waktuLaporan: fWaktuLaporan,
    waktuBerangkat: fWaktuBerangkat,
    waktuTiba: fWaktuTiba,
    waktuMulai: fWaktuMulai,
    waktuSelesai: fWaktuSelesai,
    waktuKembali: fWaktuKembali,
    armada: (fArmada || '').replace(/\n/g, ', '),
    personil: fPersonil,
    danru, namaDanru: namaDanru || yangMelaporkan, yangMelaporkan: yangMelaporkan || namaDanru,
    jumlahArmada: fJumlahArmada,
    kendala: fKendala,
    rincianKegiatan: fRincian || fTindakan,
    keterangan: fKeterangan,
    missing: missing.map(m => m.key) as any,
  };
  (parsed as any).dynamic = values;
  (parsed as any).dynamicMissing = missing;
  return { values, missing, parsed, formatVersion: format?.version, derivedFields: derived };
}

/* Format nilai kolom → teks laporan                                           */
/* -------------------------------------------------------------------------- */

function formatIsoDateId(value: string): string {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || '').trim());
  if (!iso) return String(value || '').trim();
  const d = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  if (Number.isNaN(d.getTime())) return String(value).trim();
  return `${DAY_NAMES[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function formatTimeToken(value: string): string {
  const raw = String(value || '').trim();
  const m = /^(\d{1,2})[:.](\d{2})/.exec(raw.replace(/\s+/g, ''));
  if (m) return `${String(Number(m[1])).padStart(2, '0')}.${m[2]} WIB`;
  return raw;
}

export function formatFieldValue(field: { type?: string; key?: string }, raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  if (Array.isArray(raw)) return raw.map((x) => String(x ?? '').trim()).filter(Boolean).join(', ');
  const value = String(raw).trim();
  if (!value) return '';
  const type = field.type || 'text';
  const key = String(field.key || '').toLowerCase();
  if (type === 'date') return formatIsoDateId(value);
  if (type === 'time') return formatTimeToken(value);
  if (type === 'datetime') {
    const [d, t] = value.split(/[T ]+/);
    const parts = [d ? formatIsoDateId(d) : '', t ? formatTimeToken(t.slice(0, 5)) : ''].filter(Boolean);
    return parts.join(' pukul ');
  }
  if (/tanggal|tgl|date/.test(key) && /^\d{4}-\d{2}-\d{2}$/.test(value)) return formatIsoDateId(value);
  if (/jam|waktu|pukul|time/.test(key) && /^\d{1,2}[:.]\d{2}/.test(value)) return formatTimeToken(value);
  return value;
}

const TOKEN_RE = /\{\{\s*([\w.-]+)\s*\}\}|\{\s*([\w.-]+)\s*\}/g;

function renderTemplateTokens(template: string, values: Record<string, unknown>, meta?: Record<string, unknown>): string {
  const source = String(template || '');
  if (!source.trim()) return '';
  const flat: Record<string, unknown> = { ...(meta || {}), ...values };
  return source.replace(TOKEN_RE, (match, doubleToken?: string, singleToken?: string) => {
    const key = String(doubleToken || singleToken || '');
    if (!key) return match;
    if (!Object.prototype.hasOwnProperty.call(flat, key)) return match;
    const raw = flat[key];
    if (raw === null || raw === undefined) return '';
    if (Array.isArray(raw)) return raw.filter(Boolean).join(', ');
    return String(raw);
  }).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}


export function buildDynamicText(
  fields: DynamicFormatField[],
  values: Record<string, unknown>,
  template?: string,
  header = '',
  footer = '',
  meta?: Record<string, unknown>,
  whatsappTemplate?: string,
): string {
  const formatted: Record<string, string> = {};
  for (const field of fields) formatted[field.key] = formatFieldValue(field, values[field.key]);

  if (whatsappTemplate && String(whatsappTemplate).trim()) {
    const rendered = renderTemplateTokens(whatsappTemplate, formatted, meta);
    if (rendered) return rendered;
  }

  const body = fields
    .map((field) => {
      const value = formatted[field.key];
      return value ? `*${field.label}:* ${value}` : '';
    })
    .filter(Boolean)
    .join('\n');

  const replace = (source: string) => renderTemplateTokens(source, formatted);
  const prefix = replace(header);
  const suffix = replace(footer);

  // Jika format admin memiliki field, jangan bocorkan template mentah; teks dibangun dari field/header/footer.
  if (!body) {
    if (fields.length > 0) return [prefix, suffix].filter(Boolean).join('\n\n');
    return String(template || '').trim();
  }
  return [prefix, body, suffix].filter(Boolean).join('\n\n');
}


const MONTHS = MONTH_NAMES;
