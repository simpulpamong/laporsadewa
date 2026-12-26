/** Hilangkan seluruh tag HTML dari teks bebas. */
export function stripTags(value: unknown): string {
  return String(value ?? '').replace(/<[^>]*>/g, '');
}

/** Escape HTML entities untuk penyisipan aman ke template string. */
export function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
