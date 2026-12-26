import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { sectionCardClass } from '@/components/ui/SectionCard';
import { AppProvider } from '@/features/core/AppContext';
import SadewaReportPage from '@/features/sadewa/SadewaReportPage';
import type { CategoryDef } from '@/lib/constants';
import { fetchConfigSWR, findSubcategory, type DynamicFormat } from '@/lib/configCache';
import { getCategoryIdentity } from '@/lib/categoryLogo';
import NotFoundPage from './NotFoundPage';

function Shimmer({ className }: { className?: string }) {
  return <div className={cn('rounded-xl bg-slate-800 animate-shimmer', className)} />;
}

function PageSkeleton() {
  return (
    <div className="min-h-dvh flex flex-col bg-slate-950">
      <div className="border-b border-white/[0.06] bg-slate-950/95 h-14 flex items-center px-4 sm:px-6">
        <div className="max-w-5xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shimmer className="w-8 h-8 !rounded-lg" />
            <Shimmer className="w-28 h-4" />
            <Shimmer className="w-24 h-6 !rounded-full" />
          </div>
          <div className="flex gap-1">
            <Shimmer className="w-9 h-9 !rounded-lg" />
            <Shimmer className="w-9 h-9 !rounded-lg" />
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-6 space-y-5">
        <Shimmer className="w-40 h-4" />

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-5 items-start">
          <div className={cn(sectionCardClass, 'overflow-hidden')}>
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/[0.06] bg-slate-900/40">
              <Shimmer className="w-9 h-9 !rounded-xl" />
              <div className="flex-1 space-y-1.5">
                <Shimmer className="w-32 h-4" />
                <Shimmer className="w-20 h-3" />
              </div>
              <Shimmer className="w-20 h-8 !rounded-lg" />
            </div>
            <div className="px-5 py-3 border-b border-white/[0.04] flex gap-2">
              <Shimmer className="w-28 h-8" />
              <Shimmer className="w-24 h-8" />
              <Shimmer className="w-24 h-8 ml-auto" />
            </div>
            <div className="p-5">
              <div className="rounded-xl border border-white/[0.06] overflow-hidden">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className={cn('p-4', i > 0 && 'border-t border-white/[0.05]')}>
                    <Shimmer className="w-20 h-2.5 mb-2.5" />
                    <Shimmer className={i >= 4 ? 'h-24 w-full' : 'h-10 w-full'} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div className={cn(sectionCardClass, 'overflow-hidden')}>
              <div className="flex items-center gap-3 px-5 py-4 border-b border-white/[0.06] bg-slate-900/40">
                <Shimmer className="w-9 h-9 !rounded-xl" />
                <div className="flex-1 space-y-1.5">
                  <Shimmer className="w-36 h-4" />
                  <Shimmer className="w-24 h-3" />
                </div>
                <Shimmer className="w-16 h-7 !rounded-full" />
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Shimmer className="h-20" />
                  <Shimmer className="h-20" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[...Array(3)].map((_, i) => <Shimmer key={i} className="aspect-square" />)}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Shimmer className="h-12 !rounded-2xl" />
              <Shimmer className="h-12 !rounded-2xl" />
            </div>
            <Shimmer className="h-20 !rounded-2xl" />
          </div>
        </div>
      </div>

      <div className="border-t border-white/[0.05] bg-slate-950 px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex gap-3">
          <Shimmer className="w-11 h-11 !rounded-xl" />
          <Shimmer className="flex-1 h-11 !rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export default function CategoryPage() {
  const { category: slug } = useParams<{ category: string }>();
  const [state, setState] = useState<{
    status: 'loading' | 'ready' | 'notfound';
    cat?: CategoryDef;
    template?: string;
    format?: DynamicFormat | null;
  }>({ status: 'loading' });

  useEffect(() => {
    let off = false;
    (async () => {
      try {
        let cfg;
        try { cfg = await fetchConfigSWR({ force: true }); }
        catch { cfg = await fetchConfigSWR(); }
        if (off) return;
        const sub = findSubcategory(cfg, slug);
        if (!sub) { setState({ status: 'notfound' }); return; }
        const cat = cfg.categories.find(c => c.id === sub.categoryId);
        const identity = getCategoryIdentity({
          id: cat?.id,
          slug: `${cat?.slug ?? ''} ${sub.slug ?? ''}`.trim(),
          name: `${cat?.name ?? ''} ${sub.name ?? ''}`.trim(),
          description: `${cat?.description ?? ''} ${sub.description ?? ''}`.trim(),
        });
        const catDef: CategoryDef = {
          slug: sub.slug,
          name: sub.name,
          description: sub.description || cat?.description || '',
          href: `/${sub.slug}`,
          flow: 'sadewa',
          photoHint: 'Foto lokasi dan dokumentasi',
          image: sub.image || cat?.image || '/assets/sadewa.svg',
          parentCategory: cat ? { id: cat.id, name: cat.name, slug: cat.slug, image: cat.image } : undefined,
          watermarkLogo: identity.logo,
          watermarkBrand: identity.brand,
        };
        document.title = `SADEWA — ${sub.name}`;
        setState({ status: 'ready', cat: catDef, template: sub.format?.template || '', format: (sub.format as DynamicFormat) || null });
      } catch {
        if (!off) setState({ status: 'notfound' });
      }
    })();
    return () => { off = true; };
  }, [slug]);

  if (state.status === 'loading')  return <PageSkeleton />;
  if (state.status === 'notfound' || !state.cat) return <NotFoundPage />;

  return (
    <AppProvider scope={state.cat.slug} category={state.cat}>
      <SadewaReportPage template={state.template ?? ''} format={state.format} />
    </AppProvider>
  );
}
