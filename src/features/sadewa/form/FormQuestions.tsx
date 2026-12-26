import FieldCard from './FieldCard';
import FieldControl from './FieldControl';
import type { SadewaFormController } from './useSadewaForm';

interface Props {
  controller: SadewaFormController;
  disabled?: boolean;
}

export default function FormQuestions({ controller, disabled = false }: Props) {
  const { formFields } = controller;
  if (!formFields.length) return null;

  return (
    <div className="flex flex-col gap-2.5">
      {formFields.map((field, index) => (
        <div key={field.key} className="min-w-0 w-full">
          <FieldCard field={field} controller={controller} index={index}>
            <FieldControl field={field} controller={controller} disabled={disabled} />
          </FieldCard>
        </div>
      ))}
    </div>
  );
}
