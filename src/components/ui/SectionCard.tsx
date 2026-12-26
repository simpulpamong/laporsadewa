import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export const sectionCardClass =
  'rounded-2xl border border-[var(--wa-border)] bg-[var(--wa-panel)] shadow-[var(--wa-shadow)]';

const sectionCardHeaderClass =
  'flex items-center gap-[11px] px-[18px] py-[14px] border-b border-[var(--wa-border)] bg-[var(--wa-panel)]';

interface SectionCardProps {
  children: ReactNode;
  className?: string;
  id?: string;
}

export function SectionCard({ children, className, id }: SectionCardProps) {
  return (
    <section id={id} className={cn(sectionCardClass, 'overflow-hidden', className)}>
      {children}
    </section>
  );
}

interface SectionCardHeaderProps {
  icon: ReactNode;
  iconClassName?: string;
  title: string;
  subtitle?: ReactNode;
  action?: ReactNode;
}

export function SectionCardHeader({ icon, iconClassName, title, subtitle, action }: SectionCardHeaderProps) {
  return (
    <div className={sectionCardHeaderClass}>
      <div className={cn('w-[34px] h-[34px] rounded-full flex items-center justify-center shrink-0 bg-[rgba(var(--wa-accent-rgb),0.12)] text-[var(--wa-accent)]', iconClassName)}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <h2 className="text-[15px] font-semibold text-[var(--wa-text)] leading-tight">{title}</h2>
        {subtitle && <p className="text-[12px] text-[var(--wa-text-muted)] mt-0.5 leading-snug">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function SectionCardBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex flex-col gap-3.5 p-[18px]', className)}>{children}</div>;
}
