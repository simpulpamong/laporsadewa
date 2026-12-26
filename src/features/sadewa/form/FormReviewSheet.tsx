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
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
          >
            <WhatsAppIcon width={13} height={13} /> Lihat Teks WA
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="ml-auto flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
          >
            <Camera className="w-3.5 h-3.5" /> Lanjut ke Foto
          </button>
        </div>
      }
    >
      {/* Banner progress */}
      <div className={cn(
        'flex items-center gap-4 p-4 rounded-xl border mb-4',
        complete
          ? 'border-emerald-700/40 bg-emerald-900/20'
          : 'border-amber-700/40 bg-amber-900/20',
      )}>
        <ProgressRing value={controller.progress} size={52} stroke={5} tone={complete ? 'green' : 'amber'} />
        <div className="min-w-0">
          <p className={cn('text-sm font-semibold', complete ? 'text-emerald-300' : 'text-amber-300')}>
            {complete ? 'Formulir siap — lengkap dengan foto' : 'Ada kolom yang perlu dilengkapi'}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            {controller.filledCount} dari {controller.totalCount} kolom terisi
            {controller.missingRequired.length > 0
              ? ` · ${controller.missingRequired.length} wajib belum diisi`
              : ' · semua kolom wajib lengkap'}
          </p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-slate-800 mb-4" role="tablist">
        {(['all', 'missing'] as Filter[]).map(f => (
          <button
            key={f} type="button" role="tab" aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors',
              filter === f
                ? 'bg-slate-700 text-slate-100'
                : 'text-slate-400 hover:text-slate-200',
            )}
          >
            {f === 'all' ? 'Semua' : 'Belum diisi'}
            <span className={cn(
              'px-1.5 py-0.5 rounded-full text-[10px] font-bold',
              filter === f ? 'bg-slate-600 text-slate-200' : 'bg-slate-700/50 text-slate-500',
            )}>
              {f === 'all' ? controller.totalCount : missingCount}
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-12 text-slate-500">
          <Check className="w-10 h-10 opacity-30" />
          <p className="text-sm text-slate-400">
            {filter === 'missing' ? 'Semua kolom sudah terisi ✓' : 'Tidak ada kolom.'}
          </p>
        </div>
      ) : (
        <ul className="space-y-1.5">
          {items.map((item, i) => {
            const reqMissing = item.required && !item.filled;
            const issue = controller.issues.find(e => e.key === item.field.key);
            return (
              <li key={item.field.key}>
                <button
                  type="button"
                  onClick={() => jump(item.field.key)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3.5 py-3 rounded-xl border text-left transition-all',
                    item.filled && !issue
                      ? 'border-slate-700/40 bg-slate-800/40 hover:bg-slate-800'
                      : reqMissing
                        ? 'border-rose-700/40 bg-rose-900/10 hover:bg-rose-900/20'
                        : 'border-slate-700/40 bg-slate-800/40 hover:bg-slate-800',
                  )}
                >
                  <span className="shrink-0 text-xs font-bold text-slate-500 w-5 text-right">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-slate-200 truncate">{item.field.label}</span>
                      {item.required && (
                        <span className="shrink-0 text-[10px] font-bold text-amber-400 bg-amber-900/30 px-1.5 py-0.5 rounded-md">Wajib</span>
                      )}
                    </div>
                    <span className={cn(
                      'block text-xs mt-0.5 truncate',
                      issue ? 'text-rose-400' : item.filled ? 'text-slate-400' : 'text-slate-500 italic',
                    )}>
                      {issue ? issue.message : item.filled ? item.preview : 'Belum diisi'}
                    </span>
                  </div>
                  <span className={cn(
                    'shrink-0 w-5 h-5 rounded-full flex items-center justify-center',
                    item.filled && !issue ? 'bg-emerald-500/20 text-emerald-400'
                      : issue ? 'bg-rose-500/20 text-rose-400'
                      : 'bg-slate-700/50 text-slate-400',
                  )}>
                    {item.filled && !issue
                      ? <Check className="w-3 h-3" />
                      : issue ? <CircleAlert className="w-3 h-3" />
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
