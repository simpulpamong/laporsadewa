import type { ReactNode } from 'react';
import { Check, CircleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { DynamicFormatField } from '@/lib/parser/dynamic/parse';
import { effectiveFieldType } from './fieldMeta';
import type { SadewaFormController } from './useSadewaForm';
import { fieldCardDomId, fieldDomId } from './useSadewaForm';

const WIDE = new Set(['multiline', 'radio', 'checklist', 'location', 'datetime']);

interface Props {
  field: DynamicFormatField;
  controller: SadewaFormController;
  children: ReactNode;
  index?: number;
}

export default function FieldCard({ field, controller, children, index = 0 }: Props) {
  const type    = effectiveFieldType(field);
  const helper  = field.helper?.trim() ?? '';
  const issue   = controller.issueFor(field.key);
  const domId   = fieldDomId(field.key);
  const helpId  = helper ? `${domId}-helper` : undefined;
  const errorId = issue  ? `${domId}-error`  : undefined;
  const wide    = WIDE.has(type);
  const filled  = controller.getText(field.key).trim().length > 0 || (Array.isArray(controller.getValue(field.key)) && (controller.getValue(field.key) as any[]).length > 0);

  return (
    <div
      id={fieldCardDomId(field.key)}
      className={cn(
        // Bubble pengirim: warna netral, ujung lancip di kanan atas seperti pesan terkirim WhatsApp
        'wa-bubble-sent wa-bubble-in flex min-w-0 w-full flex-col gap-1.5 px-3.5 py-2.5',
        wide && 'sm:col-span-2',
      )}
      style={{ animationDelay: `${Math.min(index, 12) * 18}ms` }}
      data-field-key={field.key}
      data-field-type={type}
      aria-describedby={[helpId, errorId].filter(Boolean).join(' ') || undefined}
    >
      <div className="flex items-start justify-between gap-2">
        <label
          htmlFor={domId}
          className="inline-flex items-baseline gap-1 text-[12.5px] font-semibold text-[var(--wa-bubble-out-accent)] leading-[1.35]"
        >
          <span className="break-words">{field.label}</span>
          {field.required && (
            <span className="text-[12px] font-bold leading-none text-[#f59f0b]" title="Wajib diisi" aria-label="Wajib diisi">*</span>
          )}
        </label>
        {filled ? (
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--wa-bubble-out-accent)]" aria-label="Sudah diisi" />
        ) : null}
      </div>

      {helper && (
        <p id={helpId} className="m-0 text-[11.5px] leading-[1.5] text-[var(--wa-bubble-out-muted)]">{helper}</p>
      )}

      <div className="min-w-0 pt-0.5">{children}</div>

      {issue && (
        <p id={errorId} role="alert" className="mt-0.5 flex items-start gap-1.5 text-[12px] font-medium leading-[1.45] text-[var(--wa-danger-text)]">
          <CircleAlert className="mt-0.5 h-[13px] w-[13px] shrink-0" />
          <span>{issue.message}</span>
        </p>
      )}
    </div>
  );
}
