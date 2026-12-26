import type { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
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
}

/**
 * Satu kolom formulir: label, bantuan admin (bila ada), kontrol, dan pesan kesalahan.
 * Styling mandiri (Tailwind) dengan nuansa visual yang sama seperti form SADEWA.
 */
export default function FieldCard({ field, controller, children }: Props) {
  const type    = effectiveFieldType(field);
  const helper  = field.helper?.trim() ?? '';
  const issue   = controller.issueFor(field.key);
  const domId   = fieldDomId(field.key);
  const helpId  = helper ? `${domId}-helper` : undefined;
  const errorId = issue  ? `${domId}-error`  : undefined;
  const wide    = WIDE.has(type);

  return (
    <div
      id={fieldCardDomId(field.key)}
      className={cn('flex min-w-0 flex-col gap-1.5', wide && 'sm:col-span-2')}
      data-field-key={field.key}
      data-field-type={type}
      aria-describedby={[helpId, errorId].filter(Boolean).join(' ') || undefined}
    >
      <div className="flex min-h-[20px] items-start justify-between gap-2">
        <label
          htmlFor={domId}
          className="inline-flex items-baseline gap-1 text-[11px] font-bold uppercase tracking-[0.06em] text-slate-400 leading-[1.4]"
        >
          <span className="break-words">{field.label}</span>
          {field.required && (
            <span className="text-[13px] font-extrabold leading-none text-amber-400" title="Wajib diisi" aria-label="Wajib diisi">*</span>
          )}
        </label>
      </div>

      {helper && (
        <p id={helpId} className="m-0 text-[12px] leading-[1.55] text-slate-500">{helper}</p>
      )}

      <div className="min-w-0">{children}</div>

      {issue && (
        <p id={errorId} role="alert" className="mt-0.5 flex items-start gap-1.5 text-[12px] font-semibold leading-[1.45] text-rose-400">
          <CircleAlert className="mt-0.5 h-[13px] w-[13px] shrink-0" />
          <span>{issue.message}</span>
        </p>
      )}
    </div>
  );
}
