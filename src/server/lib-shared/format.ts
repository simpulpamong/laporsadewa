/** Utilitas format yang dipakai lintas fitur (konsisten untuk semua alur). */

function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

/** "26/09/2026 14:05:33" dalam zona WIB — untuk label & watermark. */
export function formatWib(date = new Date()): string {
  // Zona WIB dihitung eksplisit agar hasil sama di server maupun perangkat.
  const wib = new Date(date.getTime() + date.getTimezoneOffset() * 60_000 + 7 * 60 * 60_000);
  return `${pad2(wib.getDate())}/${pad2(wib.getMonth() + 1)}/${wib.getFullYear()} ${pad2(wib.getHours())}:${pad2(wib.getMinutes())}:${pad2(wib.getSeconds())}`;
}

/* -------------------------------------------------------------------------- */
/* Template pesan WhatsApp (per format laporan)                                */
/* -------------------------------------------------------------------------- */

interface WaTokenScope {
  /** Nilai kolom format (key → nilai mentah dari form). */
  values?: Record<string, unknown>;
  /** Token meta: reportId, jumlahFoto, folderUrl, tanggalSubmit, kategori, subkategori. */
  meta?: Record<string, unknown>;
}

const TOKEN_RE = /\{\{\s*([\w.-]+)\s*\}\}|\{\s*([\w.-]+)\s*\}/g;

/**
 * Render template WA. Token `{key}` maupun `{{key}}` diisi dari nilai kolom
 * (`values`) lalu token meta (`meta`). Token tanpa nilai tetap utuh supaya
 * kelalaian mudah terlihat saat pratinjau.
 */
export function renderWaTemplate(template: string, scope: WaTokenScope): string {
  const source = String(template || '').trim();
  if (!source) return '';
  const values = scope.values || {};
  const meta = scope.meta || {};
  return source.replace(TOKEN_RE, (match, doubleToken?: string, singleToken?: string) => {
    const key = String(doubleToken || singleToken || '');
    if (!key) return match;
    if (Object.prototype.hasOwnProperty.call(values, key)) {
      const raw = values[key];
      if (raw === null || raw === undefined) return '';
      return String(raw);
    }
    if (Object.prototype.hasOwnProperty.call(meta, key)) {
      const raw = meta[key];
      return raw === null || raw === undefined ? '' : String(raw);
    }
    return match;
  });
}
