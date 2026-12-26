import { cn } from '@/lib/cn';
import FieldCard from './FieldCard';
import FieldControl from './FieldControl';
import { effectiveFieldType } from './fieldMeta';
import type { SadewaFormController } from './useSadewaForm';

const WIDE_TYPES = new Set(['multiline', 'radio', 'checklist', 'location', 'datetime']);

interface Props {
  controller: SadewaFormController;
  disabled?: boolean;
}

export default function FormQuestions({ controller, disabled = false }: Props) {
  const { formFields } = controller;
  if (!formFields.length) return null;

  return (
    <div className="grid grid-cols-1 gap-x-[13px] gap-y-[15px] sm:grid-cols-2">
      {formFields.map(field => {
        const wide = WIDE_TYPES.has(effectiveFieldType(field));
        return (
          <div key={field.key} className={cn('min-w-0', wide && 'sm:col-span-2')}>
            <FieldCard field={field} controller={controller}>
              <FieldControl field={field} controller={controller} disabled={disabled} />
            </FieldCard>
          </div>
        );
      })}
    </div>
  );
}
