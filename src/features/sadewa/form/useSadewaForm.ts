import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { splitChoices, type FormatConfig, type FormatField } from '@/engine/fieldCodec';
import { useApp } from '@/features/core/AppContext';
import { roleField } from '@/engine/answers';
import { configuredFields, effectiveFieldType, fieldOptions, visibleFormFields } from '@/engine/fields';
import {
  buildFormText,
  extractCoords,
  isFilledValue,
  serializeDynamicValues,
  summarizeValue,
  validateFormValues,
  valueAsText,
  valuesFrom,
  type FieldValue,
  type FieldValues,
  type ValidationIssue,
} from '@/engine/formValues';
import { loadForm, saveForm } from './savedForm';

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
  /** Pulihkan nilai kolom terstruktur, mis. dari draft server. */
  loadValues: (saved: Record<string, string>) => void;
  dynamicValues: () => Record<string, string>;
  buildText: (valuesOverride?: FieldValues) => string;
  focusField: (key: string) => void;
  issueFor: (key: string) => ValidationIssue | null;
}

function fieldsSignature(fields: FormatField[]): string {
  return fields
    .map(field => [
      field.key,
      field.label,
      effectiveFieldType(field),
      field.role || '',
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
  const { scope, formEpoch, updateCoords } = useApp();
  const template = initialTemplate.trim();
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [attempted, setAttempted] = useState(false);

  const effectiveFormat = useMemo<FormatConfig>(() => ({
    template,
    fields: configuredFields(format),
    version: format?.version || 1,
    whatsappTemplate: format?.whatsappTemplate,
    whatsappHeader: format?.whatsappHeader,
    whatsappFooter: format?.whatsappFooter,
  }), [template, format]);

  const fields = useMemo(() => effectiveFormat.fields, [effectiveFormat]);
  const formFields = useMemo(() => visibleFormFields(fields), [fields]);
  const locationField = useMemo(() => roleField(fields, 'lokasi'), [fields]);

  /* ── Isian: dimuat ulang saat subkategori, susunan kolom, atau reset berubah ── */
  const source = `${scope}#${formEpoch}#${useMemo(() => fieldsSignature(fields), [fields])}`;
  const [form, setForm] = useState(() => ({ source, values: loadForm(scope, fields) }));
  if (form.source !== source) {
    setForm({ source, values: loadForm(scope, fields) });
    setTouched({});
    setAttempted(false);
  }
  const { values } = form;
  const setValuesState = useCallback((change: (previous: FieldValues) => FieldValues) => {
    setForm(previous => ({ ...previous, values: change(previous.values) }));
  }, []);

  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
    // Format yang belum termuat tidak boleh menghapus isian yang tersimpan.
    if (fields.length) saveForm(scope, values);
  }, [scope, fields, values]);

  const buildText = useCallback((valuesOverride: FieldValues): string => (
    // Template tanpa isian bukan laporan, jadi form kosong menghasilkan teks kosong.
    fields.some(field => isFilledValue(valuesOverride[field.key]))
      ? buildFormText(fields, valuesOverride, template, effectiveFormat, { kategori: categoryName || '', subkategori: categoryName || '' })
      : ''
  ), [fields, template, effectiveFormat, categoryName]);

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
  }, [setValuesState]);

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

  const loadValues = useCallback((saved: Record<string, string>) => {
    setValuesState(() => valuesFrom(fields, saved));
    setTouched({});
    setAttempted(false);
  }, [fields, setValuesState]);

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

