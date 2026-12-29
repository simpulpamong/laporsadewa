import { useMemo } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/cn';
import DatePickerField from '@/components/ui/DatePickerField';
import TimePickerField from '@/components/ui/TimePickerField';
import LocationPickerField from '@/components/ui/LocationPickerField';
import { splitChoices, type FormatField } from '@/engine/fieldCodec';
import { effectiveFieldType, fieldOptions, fieldPlaceholder } from '@/engine/fields';
import { joinDateTime, splitDateTime, valueAsText, type FieldValue } from '@/engine/formValues';
import TableField from './TableField';
import { fieldDomId, type SadewaFormController } from './useSadewaForm';

/* WA-themed input */
const INPUT_BASE = [
  'w-full rounded-xl border border-[var(--wa-sent-surface-border)] bg-[var(--wa-sent-surface)] text-[var(--wa-bubble-out-text)] text-[15px]',
  'px-[14px] py-3 outline-none transition-[border-color,box-shadow,background-color] duration-150 leading-[1.5]',
  'placeholder:text-[var(--wa-text-muted)]',
  'hover:border-[rgba(134,150,160,0.35)]',
  'focus:border-[var(--wa-accent)] focus:ring-4 focus:ring-[var(--wa-accent)]/10',
  'disabled:opacity-45 disabled:cursor-not-allowed',
].join(' ');

const INPUT_ERR = 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/10';

function inputCls(invalid: boolean, extra?: string) {
  return cn(INPUT_BASE, 'min-h-[50px]', invalid && INPUT_ERR, extra);
}

interface Props {
  field: FormatField;
  controller: SadewaFormController;
  disabled?: boolean;
}

function described(field: FormatField, invalid: boolean) {
  const base = fieldDomId(field.key);
  return [`${base}-helper`, invalid ? `${base}-error` : ''].filter(Boolean).join(' ');
}

export default function FieldControl({ field, controller, disabled = false }: Props) {
  const id          = fieldDomId(field.key);
  const type        = effectiveFieldType(field);
  const value       = controller.getValue(field.key);
  const issue       = controller.issueFor(field.key);
  const invalid     = Boolean(issue);
  const placeholder = fieldPlaceholder(field);
  const describedBy = described(field, invalid);
  const options     = useMemo(() => fieldOptions(field), [field]);

  const common = { id, name: field.key, disabled, 'aria-invalid': invalid || undefined, 'aria-describedby': describedBy };
  const onChange = (v: FieldValue) => controller.setValue(field.key, v);
  const onBlur   = () => controller.touchField(field.key);
  const cls      = inputCls(invalid);

  if (type === 'multiline') return (
    <textarea {...common} className={inputCls(invalid, 'resize-y py-3')} style={{ minHeight: 112 }}
      rows={4} value={valueAsText(value)} placeholder={placeholder}
      onChange={e => onChange(e.target.value)} onBlur={onBlur}
    />
  );

  if (type === 'number') return (
    <input {...common} className={cls} type="text" inputMode="decimal" autoComplete="off"
      value={valueAsText(value)} placeholder={placeholder}
      onChange={e => onChange(e.target.value)} onBlur={onBlur}
    />
  );

  if (type === 'date') return (
    <DatePickerField id={id} value={valueAsText(value)}
      onChange={v => { onChange(v); controller.touchField(field.key); }}
      placeholder={placeholder} ariaLabel={field.label} disabled={disabled}
    />
  );

  if (type === 'time') return (
    <TimePickerField id={id} value={valueAsText(value)}
      onChange={v => { onChange(v); controller.touchField(field.key); }}
      placeholder={placeholder} ariaLabel={field.label} disabled={disabled}
    />
  );

  if (type === 'datetime') {
    const { date, time } = splitDateTime(value);
    return (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1.3fr_1fr]">
        <DatePickerField id={id} value={date}
          onChange={v => { onChange(joinDateTime(v, time)); controller.touchField(field.key); }}
          placeholder="Tanggal" ariaLabel={`${field.label} — tanggal`} disabled={disabled}
        />
        <TimePickerField id={`${id}-time`} value={time}
          onChange={v => { onChange(joinDateTime(date, v)); controller.touchField(field.key); }}
          placeholder="Jam" ariaLabel={`${field.label} — jam`} disabled={disabled}
        />
      </div>
    );
  }

  if (type === 'location') return (
    <LocationPickerField id={id} value={valueAsText(value)}
      onChange={v => { onChange(v); controller.touchField(field.key); }}
      placeholder={placeholder} disabled={disabled}
    />
  );

  if (type === 'select') {
    const text = valueAsText(value);
    if (!options.length) return (
      <input {...common} className={cls} type="text" autoComplete="off"
        value={text} placeholder={placeholder}
        onChange={e => onChange(e.target.value)} onBlur={onBlur}
      />
    );
    return (
      <div className="relative">
        <select {...common} className={cn(cls, 'cursor-pointer appearance-none pr-10')}
          value={options.includes(text) ? text : ''}
          onChange={e => { onChange(e.target.value); controller.touchField(field.key); }}
          onBlur={onBlur}
        >
          <option value="">{placeholder}</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 grid h-[18px] w-[18px] -translate-y-1/2 place-items-center text-[var(--wa-text-muted)]" aria-hidden="true">
          <ChevronDown className="h-4 w-4" />
        </span>
      </div>
    );
  }

  if (type === 'radio') {
    const text = valueAsText(value);
    if (!options.length) return (
      <input {...common} className={cls} type="text" autoComplete="off"
        value={text} placeholder={placeholder}
        onChange={e => onChange(e.target.value)} onBlur={onBlur}
      />
    );
    return (
      <div className="flex flex-col gap-2" role="radiogroup" aria-label={field.label}>
        {options.map(o => {
          const checked = text === o;
          return (
            <button key={o} type="button" role="radio" aria-checked={checked} disabled={disabled}
              onClick={() => { onChange(checked ? '' : o); controller.touchField(field.key); }}
              className={cn(
                'flex min-h-[44px] w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[13px] font-medium leading-[1.45] transition-all',
                checked
                  ? 'border-[var(--wa-accent)]/50 bg-[rgba(var(--wa-accent-rgb),0.10)] text-[var(--wa-text)]'
                  : 'border-[var(--wa-border)] bg-[var(--wa-app-bg)]/30 text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)]',
                disabled && 'opacity-45 cursor-not-allowed',
              )}
            >
              <span className={cn(
                'mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border-[1.5px] transition-all',
                checked ? 'border-[var(--wa-accent)] bg-[var(--wa-accent)] text-white' : 'border-[var(--wa-text-muted)] bg-transparent',
              )} aria-hidden="true">
                {checked && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </span>
              <span className="min-w-0 break-words">{o}</span>
            </button>
          );
        })}
      </div>
    );
  }

  if (type === 'table') return (
    <TableField id={id} label={field.label} columns={options} value={valueAsText(value)} disabled={disabled}
      describedBy={describedBy} onChange={onChange} onBlur={onBlur}
    />
  );

  if (type === 'checklist') {
    const selected = splitChoices(value, options);
    if (!options.length) return (
      <input {...common} className={cls} type="text" autoComplete="off"
        value={valueAsText(value)} placeholder={placeholder}
        onChange={e => onChange(e.target.value)} onBlur={onBlur}
      />
    );
    return (
      <div className="flex flex-col gap-2" role="group" aria-label={field.label}>
        {options.map(o => {
          const checked = selected.includes(o);
          return (
            <button key={o} type="button" role="checkbox" aria-checked={checked} disabled={disabled}
              onClick={() => {
                const next = checked ? selected.filter(s => s !== o) : [...selected, o];
                onChange(next); controller.touchField(field.key);
              }}
              className={cn(
                'flex min-h-[44px] w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[13px] font-medium leading-[1.45] transition-all',
                checked
                  ? 'border-[var(--wa-accent)]/50 bg-[rgba(var(--wa-accent-rgb),0.10)] text-[var(--wa-text)]'
                  : 'border-[var(--wa-border)] bg-[var(--wa-app-bg)]/30 text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)]',
                disabled && 'opacity-45 cursor-not-allowed',
              )}
            >
              <span className={cn(
                'mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border-[1.5px] transition-all',
                checked ? 'border-[var(--wa-accent)] bg-[var(--wa-accent)] text-white' : 'border-[var(--wa-text-muted)] bg-transparent',
              )} aria-hidden="true">
                {checked && <Check className="h-3 w-3 text-white" strokeWidth={2.5} />}
              </span>
              <span className="min-w-0 break-words">{o}</span>
            </button>
          );
        })}
        {selected.length > 0 && (
          <p className="mt-0.5 inline-flex items-center gap-1.5 pl-0.5 text-[11px] text-[var(--wa-text-muted)]">
            <span className="inline-block h-1 w-1 rounded-full bg-[var(--wa-accent)]" />
            {selected.length} dari {options.length} dipilih
          </p>
        )}
      </div>
    );
  }

  return (
    <input {...common} className={cls}
      type="text" autoComplete="off" autoCapitalize="sentences"
      value={valueAsText(value)} placeholder={placeholder}
      onChange={e => onChange(e.target.value)} onBlur={onBlur}
    />
  );
}
