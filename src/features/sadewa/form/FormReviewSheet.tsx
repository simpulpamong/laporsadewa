import { useMemo, useState } from 'react';
import { Check, CircleAlert, Pencil, ClipboardCheck, Camera } from 'lucide-react';
import { cn } from '@/lib/cn';
import Sheet from '@/components/ui/Sheet';
import { WhatsAppIcon } from '@/components/ui/Icon';
import ProgressRing from '@/components/ui/ProgressRing';
import type { SadewaFormController } from './useSadewaForm';

type Filter = 'all' | 'missing';

interface Props {
  open: boolean;
  onClose: () => void;
  controller: SadewaFormController;
  onPreview: () => void;
  onContinue: () => void;
}

export default function FormReviewSheet({ open, onClose, controller, onPreview, onContinue }: Props) {
  const [filter, setFilter] = useState<Filter>(() => controller.missingRequired.length ? 'missing' : 'all');

  const missingCount = controller.checklist.filter(i => !i.filled).length;
  const items = useMemo(
    () => controller.checklist.filter(i => filter === 'missing' ? !i.filled : true),
    [controller.checklist, filter],
  );
  const complete = controller.missingRequired.length === 0 && controller.totalCount > 0;

  const jump = (key: string) => {
    onClose();
    setTimeout(() => controller.focusField(key), 160);
  };

  return (
    <Sheet
      open={open} onClose={onClose}
      title="Periksa Isian Formulir" kicker="Ringkasan sebelum kirim"
      icon={<ClipboardCheck className="w-3.5 h-3.5" />}
      size="lg"
      footer={
        <div className="flex items-center gap-2 w-full">
          <button
            type="button"
            onClick={onPreview}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--wa-border)] bg-[var(--wa-panel)] px-3.5 py-2 text-xs font-semibold text-[var(--wa-text)] transition-colors hover:bg-[var(--wa-list-hover)]"
          >
            <WhatsAppIcon width={13} height={13} /> Lihat Teks WA
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="wa-accent-btn ml-auto inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold shadow-sm transition-all active:scale-[0.98]"
          >
            <Camera className="w-3.5 h-3.5" /> Lanjut ke Foto
          </button>
        </div>
      }
    >
      {/* Banner progress */}
      <div className={cn(
        'flex items-center gap-4 p-4 rounded-2xl border mb-4',
        complete
          ? 'border-[var(--wa-success-border)] bg-[var(--wa-success-bg)]'
          : 'border-[var(--wa-warn-border)] bg-[var(--wa-warn-bg)]',
      )}>
        <ProgressRing value={controller.progress} size={52} stroke={5} tone={complete ? 'green' : 'amber'} />
        <div className="min-w-0">
          <p className={cn(
            'text-sm font-semibold',
            complete ? 'text-[var(--wa-success-text)]' : 'text-[var(--wa-warn-text)]',
          )}>
            {complete ? 'Formulir siap — lengkap dengan foto' : 'Ada kolom yang perlu dilengkapi'}
          </p>
          <p className="text-xs text-[var(--wa-text-muted)] mt-1">
            {controller.filledCount} dari {controller.totalCount} kolom terisi
            {controller.missingRequired.length > 0
              ? ` · ${controller.missingRequired.length} wajib belum diisi`
              : ' · semua kolom wajib lengkap'}
          </p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-[var(--wa-tab-bg)] mb-4" role="tablist">
        {(['all', 'missing'] as Filter[]).map(f => (
          <button
            key={f} type="button" role="tab" aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all',
              filter === f
                ? 'bg-[var(--wa-tab-active-bg)] text-[var(--wa-text)] shadow-sm'
                : 'text-[var(--wa-text-muted)] hover:text-[var(--wa-text)]',
            )}
          >
            {f === 'all' ? 'Semua' : 'Belum diisi'}
            <span className={cn(
              'px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none',
              filter === f
                ? 'bg-[rgba(var(--wa-accent-rgb),0.14)] text-[var(--wa-accent)]'
                : 'bg-[rgba(134,150,160,0.16)] text-[var(--wa-text-muted)]',
            )}>
              {f === 'all' ? controller.totalCount : missingCount}
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2.5 py-12 text-[var(--wa-text-muted)]">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-[var(--wa-success-bg)] text-[var(--wa-success-text)]">
            <Check className="w-7 h-7" />
          </span>
          <p className="text-sm font-medium">
            {filter === 'missing' ? 'Semua kolom sudah terisi' : 'Tidak ada kolom.'}
          </p>
        </div>
      ) : (
        <ul className="space-y-1.5">
          {items.map((item, i) => {
            const reqMissing = item.required && !item.filled;
            const issue = controller.issues.find(e => e.key === item.field.key);
            const ok = item.filled && !issue;
            return (
              <li key={item.field.key}>
                <button
                  type="button"
                  onClick={() => jump(item.field.key)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl border text-left transition-all',
                    ok
                      ? 'border-[var(--wa-border)] bg-[var(--wa-panel-header-2)] hover:bg-[var(--wa-list-hover)]'
                      : reqMissing || issue
                        ? 'border-[var(--wa-danger-border)] bg-[var(--wa-danger-bg)] hover:brightness-[0.98]'
                        : 'border-[var(--wa-border)] bg-[var(--wa-panel-header-2)] hover:bg-[var(--wa-list-hover)]',
                  )}
                >
                  <span className="shrink-0 text-[11px] font-bold text-[var(--wa-text-muted)] w-5 text-right tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[13px] font-semibold text-[var(--wa-text)] truncate">{item.field.label}</span>
                      {item.required && (
                        <span className="shrink-0 text-[10px] font-bold text-[var(--wa-warn-text)] bg-[var(--wa-warn-bg)] border border-[var(--wa-warn-border)] px-1.5 py-0.5 rounded-md leading-none">
                          Wajib
                        </span>
                      )}
                    </div>
                    <span className={cn(
                      'block text-xs mt-1 truncate',
                      issue || reqMissing
                        ? 'text-[var(--wa-danger-text)]'
                        : item.filled
                          ? 'text-[var(--wa-text-muted)]'
                          : 'text-[var(--wa-text-muted)] italic',
                    )}>
                      {issue
                        ? issue.message
                        : item.filled
                          ? item.preview
                          : reqMissing
                            ? 'Wajib diisi — belum lengkap'
                            : 'Belum diisi'}
                    </span>
                  </div>
                  <span className={cn(
                    'shrink-0 w-6 h-6 rounded-full flex items-center justify-center border',
                    ok
                      ? 'border-[var(--wa-success-border)] bg-[var(--wa-success-bg)] text-[var(--wa-success-text)]'
                      : reqMissing || issue
                        ? 'border-[var(--wa-danger-border)] bg-[var(--wa-danger-bg)] text-[var(--wa-danger-text)]'
                        : 'border-[var(--wa-border)] bg-[var(--wa-tab-active-bg)] text-[var(--wa-text-muted)]',
                  )}>
                    {ok
                      ? <Check className="w-3.5 h-3.5" />
                      : reqMissing || issue
                        ? <CircleAlert className="w-3.5 h-3.5" />
                        : <Pencil className="w-3 h-3" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Sheet>
  );
}
