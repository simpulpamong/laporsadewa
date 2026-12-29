import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { splitChoices, type FormatConfig, type FormatField } from '@/engine/fieldCodec';
import { useApp } from '@/features/core/AppContext';
import {
  buildEffectiveFields,
  effectiveFieldType,
  fieldOptions,
  findLocationField,
  visibleFormFields,
} from '@/engine/fields';
import {
  buildFormText,
  createInitialValues,
  extractCoords,
  isFilledValue,
  mergeParsedText,
  normalizeFieldValue,
  serializeDynamicValues,
  summarizeValue,
  validateFormValues,
  valueAsText,
  type FieldValue,
  type FieldValues,
  type ValidationIssue,
} from '@/engine/formValues';

const FORM_SESSION_PREFIX = 'sadewa:v5:form:';

interface FormChecklistItem {
  field: FormatField;
  value: FieldValue | undefined;
  filled: boolean;
  required: boolean;
  type: ReturnType<typeof effectiveFieldType>;
  options: string[];
  preview: string;
}

export interface SadewaFormController {
  template: string;
  format: FormatConfig;
  fields: FormatField[];
  formFields: FormatField[];
  values: FieldValues;
  issues: ValidationIssue[];
  touched: Record<string, boolean>;
  attempted: boolean;
  checklist: FormChecklistItem[];
  filledCount: number;
  totalCount: number;
  missingRequired: ValidationIssue[];
  progress: number;
  previewText: string;
  locationField: FormatField | null;
  getText: (key: string) => string;
  getList: (key: string) => string[];
  getValue: (key: string) => FieldValue | undefined;
  setValue: (key: string, value: FieldValue) => void;
  touchField: (key: string) => void;
  validate: () => ValidationIssue[];
  revealIssues: () => ValidationIssue[];
  resetForm: (options?: { keepText?: boolean }) => void;
  clearForm: () => void;
  /** Pulihkan nilai kolom terstruktur, mis. dari draft server. */
  loadValues: (saved: Record<string, string>) => void;
  dynamicValues: () => Record<string, string>;
  buildText: (valuesOverride?: FieldValues) => string;
  focusField: (key: string) => void;
  issueFor: (key: string) => ValidationIssue | null;
}

function readFormSession(scope: string): FieldValues | null {
  if (!scope || typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(FORM_SESSION_PREFIX + scope);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed as FieldValues : null;
  } catch {
    return null;
  }
}

function writeFormSession(scope: string, values: FieldValues) {
  if (!scope || typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(FORM_SESSION_PREFIX + scope, JSON.stringify(values));
  } catch { /* kuota penuh / mode privat */ }
}

function removeFormSession(scope: string) {
  if (!scope || typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(FORM_SESSION_PREFIX + scope);
  } catch { /* abaikan */ }
}

function mergeSessionValues(fields: FormatField[], base: FieldValues, saved: FieldValues | null): FieldValues {
  const next = { ...base };
  if (!saved) return next;
  for (const field of fields) {
    if (!(field.key in saved)) continue;
    const value = normalizeFieldValue(field, saved[field.key]);
    if (isFilledValue(value) || effectiveFieldType(field) === 'checklist') {
      next[field.key] = value;
    }
  }
  return next;
}

function fieldsSignature(fields: FormatField[]): string {
  return fields
    .map(field => [
      field.key,
      field.label,
      effectiveFieldType(field),
      field.required ? '1' : '0',
      (field.options || []).join('~'),
      field.placeholder || '',
      field.helper || '',
    ].join(':'))
    .join('|');
}

export function useSadewaForm({
  template: initialTemplate = '',
  format = null,
  categoryName = '',
}: {
  template?: string;
  format?: FormatConfig | null;
  categoryName?: string;
}): SadewaFormController {
  const { scope, reportText, setReportText, ready, updateCoords } = useApp();
  const template = initialTemplate.trim();
  const [values, setValuesState] = useState<FieldValues>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [attempted, setAttempted] = useState(false);

  const effectiveFormat = useMemo<FormatConfig>(() => ({
    template,
    fields: buildEffectiveFields(template, format, scope),
    version: format?.version || 1,
    stopLabels: format?.stopLabels,
    whatsappTemplate: format?.whatsappTemplate,
    whatsappHeader: format?.whatsappHeader,
    whatsappFooter: format?.whatsappFooter,
  }), [template, format, scope]);

  const fields = useMemo(() => effectiveFormat.fields, [effectiveFormat]);
  const formFields = useMemo(() => visibleFormFields(fields), [fields]);
  const locationField = useMemo(() => findLocationField(fields), [fields]);
  const signature = useMemo(() => fieldsSignature(fields), [fields]);

  const valuesRef = useRef(values);
  const reportTextRef = useRef(reportText);
  const lastBuiltTextRef = useRef<string>('');
  const hydratingRef = useRef(false);
  const sessionScopeRef = useRef(scope);
  const readyRef = useRef(ready);
  const locationFieldRef = useRef(locationField);

  useEffect(() => {
    valuesRef.current = values;
    reportTextRef.current = reportText;
    readyRef.current = ready;
    locationFieldRef.current = locationField;
  }, [values, reportText, ready, locationField]);

  const buildText = useCallback((valuesOverride: FieldValues): string => buildFormText(
    fields,
    valuesOverride,
    template,
    effectiveFormat,
    { kategori: categoryName || '', subkategori: categoryName || '' },
  ), [fields, template, effectiveFormat, categoryName]);

  /* ── Inisialisasi saat subkategori / struktur kolom berubah ─────── */
  useEffect(() => {
    const defaults = createInitialValues(fields);
    const saved = readFormSession(scope);
    let next = mergeSessionValues(fields, defaults, saved);
    const existingText = String(reportTextRef.current || '').trim();

    // Teks laporan yang tersimpan (mis. dari server/draft) menjadi sumber
    // pemulihan ketika sesi form belum ada atau draft baru dimuat.
    if (existingText) {
      const parsedValues = mergeParsedText(fields, effectiveFormat, existingText, defaults);
      if (!saved) {
        next = parsedValues;
      } else {
        // Nilai sesi yang sudah terisi dipertahankan; nilai kosong diisi hasil parse.
        next = { ...parsedValues, ...next };
      }
    }

    hydratingRef.current = true;
    sessionScopeRef.current = scope;
    setValuesState(next);
    setTouched({});
    setAttempted(false);

    const hasMeaningful = fields.some((field) => isFilledValue(next[field.key]));
    const text = hasMeaningful ? buildText(next) : '';
    lastBuiltTextRef.current = text;
    if (ready && text !== reportTextRef.current) {
      setReportText(text);
    }
    queueMicrotask(() => {
      hydratingRef.current = false;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, signature, template, ready, effectiveFormat.version, effectiveFormat.whatsappTemplate, effectiveFormat.whatsappHeader, effectiveFormat.whatsappFooter]);

  /* ── Perubahan teks dari luar (draft dimuat / reset) ───────────── */
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- intentional sync from external report text */
    if (hydratingRef.current) return;
    const incoming = String(reportText || '');
    if (incoming === lastBuiltTextRef.current) return;

    const defaults = createInitialValues(fields);
    if (!incoming.trim()) {
      // Reset dari AppContext (setelah kirim / reset laporan).
      const cleared = createInitialValues(fields);
      hydratingRef.current = true;
      setValuesState(cleared);
      setTouched({});
      setAttempted(false);
      lastBuiltTextRef.current = incoming;
      removeFormSession(scope);
      queueMicrotask(() => { hydratingRef.current = false; });
      return;
    }

    // Draft / teks eksternal: parse ke kolom. Nilai default tanggal/jam tetap
    // dipertahankan hanya jika teks tidak memuat nilai untuk kolom itu.
    const parsed = mergeParsedText(fields, effectiveFormat, incoming, defaults);
    const hasMeaningful = fields.length > 0 && fields.some((field) => isFilledValue(parsed[field.key]));
    hydratingRef.current = true;
    setValuesState(parsed);
    setTouched({});
    setAttempted(false);
    lastBuiltTextRef.current = hasMeaningful ? incoming : '';
    if (!hasMeaningful && fields.length > 0) {
      // Teks lama/sampah template: bersihkan agar tidak terus memunculkan nilai hantu.
      removeFormSession(scope);
      if (incoming.trim()) setReportText('');
    }
    queueMicrotask(() => { hydratingRef.current = false; });
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportText]);

  /* ── Sinkronkan teks laporan setiap nilai berubah ──────────────── */
  useEffect(() => {
    if (hydratingRef.current) return;
    if (!ready) return;
    const text = buildText(values);
    lastBuiltTextRef.current = text;
    if (text !== reportTextRef.current) setReportText(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  /* ── Simpan progres form per subkategori ───────────────────────── */
  useEffect(() => {
    if (!ready) return;
    if (sessionScopeRef.current !== scope) return;
    const timer = window.setTimeout(() => writeFormSession(scope, values), 160);
    return () => window.clearTimeout(timer);
  }, [values, scope, ready]);

  /* ── Sinkronkan koordinat dari kolom lokasi ────────────────────── */
  const locationValue = useMemo(() => {
    if (!locationField) return '';
    return valueAsText(values[locationField.key]).trim();
  }, [locationField, values]);

  useEffect(() => {
    if (!locationField || !locationValue) return;
    const coords = extractCoords(locationValue);
    if (!coords) return;
    const lat = coords.lat.toFixed(6);
    const lng = coords.lng.toFixed(6);
    updateCoords({ lat, lng });
  }, [locationValue, locationField, updateCoords]);

  const issues = useMemo(() => validateFormValues(formFields, values), [formFields, values]);
  const issueMap = useMemo(() => {
    const map = new Map<string, ValidationIssue>();
    for (const issue of issues) if (!map.has(issue.key)) map.set(issue.key, issue);
    return map;
  }, [issues]);

  const missingRequired = useMemo(
    () => issues.filter(issue => issue.severity === 'required'),
    [issues],
  );

  const checklist = useMemo<FormChecklistItem[]>(() => formFields.map(field => {
    const value = values[field.key];
    const filled = isFilledValue(value);
    return {
      field,
      value,
      filled,
      required: Boolean(field.required),
      type: effectiveFieldType(field),
      options: fieldOptions(field),
      preview: summarizeValue(field, value),
    };
  }), [formFields, values]);

  const filledCount = checklist.filter(item => item.filled).length;
  const totalCount = checklist.length;
  const progress = totalCount > 0
    ? Math.round((filledCount / totalCount) * 100)
    : 100;

  const previewText = useMemo(() => buildText(values), [buildText, values]);

  const setValue = useCallback((key: string, value: FieldValue) => {
    setValuesState(previous => ({ ...previous, [key]: value }));
    setTouched(previous => (previous[key] ? previous : { ...previous, [key]: true }));
  }, []);

  const touchField = useCallback((key: string) => {
    setTouched(previous => (previous[key] ? previous : { ...previous, [key]: true }));
  }, []);

  const validate = useCallback((): ValidationIssue[] => {
    return validateFormValues(formFields, valuesRef.current);
  }, [formFields]);

  const revealIssues = useCallback((): ValidationIssue[] => {
    const next = validate();
    setAttempted(true);
    const allTouched: Record<string, boolean> = {};
    for (const field of formFields) allTouched[field.key] = true;
    setTouched(allTouched);
    return next;
  }, [formFields, validate]);

  const resetForm = useCallback((options?: { keepText?: boolean }) => {
    const next = createInitialValues(fields);
    hydratingRef.current = true;
    setValuesState(next);
    setTouched({});
    setAttempted(false);
    removeFormSession(scope);
    if (!options?.keepText) {
      lastBuiltTextRef.current = '';
      setReportText('');
    } else {
      const text = buildText(next);
      lastBuiltTextRef.current = text;
      setReportText(text);
    }
    queueMicrotask(() => { hydratingRef.current = false; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields, scope, setReportText]);

  const clearForm = useCallback(() => {
    const next = createInitialValues(fields);
    setValuesState(next);
    setTouched({});
    setAttempted(false);
    removeFormSession(scope);
    const text = buildText(next);
    lastBuiltTextRef.current = text;
    setReportText(text);
  }, [fields, scope, setReportText, buildText]);

  const loadValues = useCallback((saved: Record<string, string>) => {
    setValuesState(mergeSessionValues(fields, createInitialValues(fields), saved));
    setTouched({});
    setAttempted(false);
  }, [fields]);

  const dynamicValues = useCallback((): Record<string, string> => serializeDynamicValues(fields, valuesRef.current), [fields]);

  const focusField = useCallback((key: string) => {
    if (typeof document === 'undefined') return;
    const cardId = fieldCardDomId(key);
    const controlId = fieldDomId(key);
    const card = document.getElementById(cardId);
    const control = document.getElementById(controlId) as HTMLElement | null;
    // Focus first to keep mobile keyboard/user-activation where possible, then scroll.
    try { control?.focus?.({ preventScroll: true }); } catch { /* ignore */ }
    (card || control)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      try { control?.focus?.({ preventScroll: true }); } catch { /* ignore */ }
    }, 180);
    setTouched(previous => (previous[key] ? previous : { ...previous, [key]: true }));
  }, []);

  const issueFor = useCallback((key: string): ValidationIssue | null => {
    if (!attempted && !touched[key]) return null;
    return issueMap.get(key) || null;
  }, [attempted, touched, issueMap]);

  const getText = useCallback((key: string) => valueAsText(values[key]), [values]);
  const getList = useCallback((key: string) => {
    const value = values[key];
    return splitChoices(value, fields.find(field => field.key === key)?.options);
  }, [values, fields]);
  const getValue = useCallback((key: string) => values[key], [values]);

  return {
    template,
    format: effectiveFormat,
    fields,
    formFields,
    values,
    issues,
    touched,
    attempted,
    checklist,
    filledCount,
    totalCount,
    missingRequired,
    progress,
    previewText,
    locationField,
    getText,
    getList,
    getValue,
    setValue,
    touchField,
    validate,
    revealIssues,
    resetForm,
    clearForm,
    loadValues,
    dynamicValues,
    buildText,
    focusField,
    issueFor,
  };
}

export function fieldDomId(key: string): string {
  return `field-${String(key).replace(/[^a-zA-Z0-9_-]/g, '_')}`;
}

export function fieldCardDomId(key: string): string {
  return `field-card-${String(key).replace(/[^a-zA-Z0-9_-]/g, '_')}`;
}

