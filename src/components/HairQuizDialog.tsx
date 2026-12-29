import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { formatEUR, withBase, type Product } from '../types/store';
import { useDialogLightDismiss } from './dialogLightDismiss';

interface HairQuizDialogProps {
  open: boolean;
  base: string;
  products: Product[];
  onClose: () => void;
  onAddMultiple: (products: Product[]) => void;
  onQuickView: (product: Product) => void;
}

const SCALP_OPTIONS = [
  {
    id: 'graso',
    label: 'Cuero cabelludo graso',
    desc: 'Se engrasa rápido en raíz o necesita lavados frecuentes.',
  },
  {
    id: 'mixto',
    label: 'Mixto o normal',
    desc: 'Raíz equilibrada con medias y puntas ligeramente secas.',
  },
  {
    id: 'seco',
    label: 'Seco o sensibilizado',
    desc: 'Falta de hidratación, frizz, tinte o uso de plancha.',
  },
] as const;

const GOAL_OPTIONS = [
  {
    id: 'crecimiento',
    label: 'Crecimiento y anticaída',
    desc: 'Cebolla, romero y tónicos que activan el folículo.',
  },
  {
    id: 'reparacion',
    label: 'Reparación intensiva',
    desc: 'Jalea real, plex o biorepolarización para fibra dañada.',
  },
  {
    id: 'alisado-antifrizz',
    label: 'Alisado y control frizz',
    desc: 'Suavidad prolongada y efecto espejo antiencrespamiento.',
  },
  {
    id: 'nutricion-brillo',
    label: 'Brillo espejo y nutrición',
    desc: 'Miel, argán y perfumes capilares seductores.',
  },
] as const;

export function HairQuizDialog({
  open,
  base,
  products,
  onClose,
  onAddMultiple,
  onQuickView,
}: HairQuizDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [scalp, setScalp] = useState<string>('');
  const [goal, setGoal] = useState<string>('');

  useDialogLightDismiss(dialogRef, onClose);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const recommendations = useMemo(() => {
    if (!scalp || !goal) return [];
    const scored = products
      .filter((p) => p.inStock && p.mainImage)
      .map((p) => {
        let score = 0;
        if (p.needs.includes(goal)) score += 6;
        if (p.scalpTypes.includes(scalp)) score += 3;
        if (p.isBestSeller) score += 2;
        if (p.isKit) score += 1.5;
        return { product: p, score };
      })
      .sort((a, b) => b.score - a.score);

    const picked: Product[] = [];
    const usedCats = new Set<string>();
    for (const item of scored) {
      if (picked.length >= 3) break;
      if (!usedCats.has(item.product.category)) {
        picked.push(item.product);
        usedCats.add(item.product.category);
      }
    }
    if (picked.length < 3) {
      for (const item of scored) {
        if (picked.length >= 3) break;
        if (!picked.some((x) => x.id === item.product.id)) {
          picked.push(item.product);
        }
      }
    }
    return picked;
  }, [products, scalp, goal]);

  const totalRitual = recommendations.reduce((sum, p) => sum + p.price, 0);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as any)}
      className="sheet-modal"
      aria-labelledby="quiz-dialog-title"
    >
      <div className="relative bg-white rounded-t-3xl md:rounded-3xl overflow-hidden shadow-2xl border border-[#EFE6EC] max-h-[92svh] flex flex-col">
        <div className="md:hidden flex justify-center pt-2.5 pb-1 bg-[#FDF2F7]">
          <span className="h-1 w-10 rounded-full bg-[#DFCFE0]" aria-hidden="true" />
        </div>

        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar test capilar"
          className="absolute top-3.5 right-3.5 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#5E1168] border border-[#EFE6EC] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="px-5 sm:px-8 pt-4 sm:pt-6 pb-4 bg-[#FDF2F7] border-b border-[#EFE6EC]">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E91E63]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Test Capilar · Paso {step} de 3</span>
          </div>
          <h1
            id="quiz-dialog-title"
            className="mt-1 font-editorial text-2xl sm:text-3xl font-bold text-[#5E1168] pr-10"
          >
            {step === 1 && '¿Cómo es tu cuero cabelludo?'}
            {step === 2 && '¿Qué buscas lograr hoy?'}
            {step === 3 && 'Tu rutina ideal Hair Co.'}
          </h1>
          <div className="mt-3 h-2 w-full rounded-full bg-white overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${(step / 3) * 100}%`,
                background: 'linear-gradient(90deg, #E91E63 0%, #5E1168 100%)',
              }}
            />
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-8 overflow-y-auto flex-1 safe-pb">
          {step === 1 && (
            <div className="grid sm:grid-cols-3 gap-3">
              {SCALP_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setScalp(opt.id);
                    setStep(2);
                  }}
                  className="text-left rounded-2xl p-4 sm:p-5 border-2 border-[#EFE6EC] bg-white hover:border-[#5E1168] hover:bg-[#FDF2F7]/50 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-bold text-base text-[#5E1168]">{opt.label}</span>
                    <ArrowRight className="h-4 w-4 text-[#E91E63] shrink-0" />
                  </div>
                  <p className="text-xs sm:text-sm text-[#6C636A] leading-relaxed">{opt.desc}</p>
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="grid sm:grid-cols-2 gap-3">
                {GOAL_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setGoal(opt.id);
                      setStep(3);
                    }}
                    className="text-left rounded-2xl p-4 sm:p-5 border-2 border-[#EFE6EC] bg-white hover:border-[#5E1168] hover:bg-[#FDF2F7]/50 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-bold text-base text-[#5E1168]">{opt.label}</span>
                      <ArrowRight className="h-4 w-4 text-[#E91E63] shrink-0" />
                    </div>
                    <p className="text-xs sm:text-sm text-[#6C636A] leading-relaxed">{opt.desc}</p>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E1168] hover:underline cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Volver
              </button>
            </div>
          )}

          {step === 3 && (
            <div>
              <p className="text-xs sm:text-sm text-[#6C636A] mb-4">
                3 productos reales recomendados para cuero cabelludo{' '}
                <strong className="text-[#5E1168]">{scalp}</strong> con foco en{' '}
                <strong className="text-[#5E1168]">
                  {GOAL_OPTIONS.find((g) => g.id === goal)?.label.toLowerCase()}
                </strong>
                .
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {recommendations.map((p, idx) => (
                  <div
                    key={p.id}
                    className="flex sm:flex-col gap-3 rounded-2xl bg-[#FAF8FA] border border-[#EFE6EC] p-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        dialogRef.current?.close();
                        onQuickView(p);
                      }}
                      className="relative h-20 w-20 sm:h-auto sm:w-full sm:aspect-square shrink-0 rounded-xl bg-white p-2 border border-[#EFE6EC] flex items-center justify-center cursor-pointer"
                    >
                      <span className="absolute top-1.5 left-1.5 rounded-full bg-[#5E1168] text-white px-2 py-0.5 text-[9px] font-bold uppercase">
                        Paso {idx + 1}
                      </span>
                      <img
                        src={withBase(base, p.mainImage)}
                        alt={p.name}
                        className="h-full w-full object-contain"
                      />
                    </button>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.09em] text-[#E91E63]">
                          {p.brand}
                        </p>
                        <h3 className="text-sm font-semibold text-[#121212] line-clamp-2 leading-snug">
                          {p.name}
                        </h3>
                      </div>
                      <p className="tabular-price text-base font-extrabold text-[#5E1168] mt-1">
                        {formatEUR(p.price)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-2xl bg-[#FDF2F7] border border-[#F09BC2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#E91E63]">
                    Rutina completa (3 productos)
                  </p>
                  <p className="tabular-price text-2xl font-extrabold text-[#5E1168]">
                    {formatEUR(totalRitual)}
                    {totalRitual >= 45 && (
                      <span className="ml-2 text-xs font-semibold text-[#121212]">
                        · Envío gratis
                      </span>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setScalp('');
                      setGoal('');
                    }}
                    className="h-11 px-4 rounded-full border border-[#DFCFE0] bg-white text-xs sm:text-sm font-semibold text-[#5E1168] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Rehacer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onAddMultiple(recommendations);
                      dialogRef.current?.close();
                    }}
                    className="flex-1 sm:flex-initial h-11 px-5 rounded-full bg-[#5E1168] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#E91E63] transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Añadir todo
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
