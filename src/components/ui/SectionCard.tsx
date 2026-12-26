import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export const sectionCardClass =
  'rounded-2xl border border-white/[0.07] bg-slate-900/70 backdrop-blur-sm shadow-xl shadow-black/20';

const sectionCardHeaderClass =
  'flex items-center gap-[11px] px-[18px] py-[15px] border-b border-white/[0.07] bg-slate-900/40';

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
      <div className={cn('w-[34px] h-[34px] rounded-[10px] flex items-center justify-center shrink-0', iconClassName)}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <h2 className="text-[15px] font-bold text-slate-100 leading-tight">{title}</h2>
        {subtitle && <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function SectionCardBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex flex-col gap-3.5 p-[18px]', className)}>{children}</div>;
}
