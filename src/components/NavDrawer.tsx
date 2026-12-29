import { useEffect, useRef } from 'react';
import {
  ChevronRight,
  MessageCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { withBase } from '../types/store';
import { useDialogLightDismiss } from './dialogLightDismiss';

interface NavDrawerProps {
  open: boolean;
  base: string;
  totalProducts: number;
  totalKits: number;
  onClose: () => void;
  onNavigate: (hash: string) => void;
  onOpenQuiz: () => void;
  onOpenKits: () => void;
}

export function NavDrawer({
  open,
  base,
  totalProducts,
  totalKits,
  onClose,
  onNavigate,
  onOpenQuiz,
  onOpenKits,
}: NavDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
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

  const go = (hash: string) => {
    dialogRef.current?.close();
    setTimeout(() => onNavigate(hash), 80);
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as any)}
      className="drawer-left"
      aria-label="Menú de navegación"
    >
      <div className="flex h-full flex-col bg-white shadow-2xl border-r border-[#EFE6EC]">
        {/* Header con logo oficial */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFE6EC] bg-[#FDF2F7]">
          <img
            src={withBase(base, '/images/logo-hairco-light.webp')}
            alt="Hair Co."
            className="h-12 w-auto object-contain"
          />
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar menú"
            className="h-10 w-10 inline-flex items-center justify-center rounded-full bg-white border border-[#EFE6EC] text-[#5E1168] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Links */}
        <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5" aria-label="Menú móvil">
          <button
            type="button"
            onClick={() => go('#marcas')}
            className="w-full h-12 px-4 rounded-xl flex items-center justify-between text-[15px] font-semibold text-[#121212] hover:bg-[#FDF2F7] hover:text-[#5E1168] transition-colors cursor-pointer"
          >
            <span>Nuestras marcas</span>
            <ChevronRight className="h-4 w-4 text-[#E91E63]" />
          </button>
          <button
            type="button"
            onClick={() => go('#necesidades')}
            className="w-full h-12 px-4 rounded-xl flex items-center justify-between text-[15px] font-semibold text-[#121212] hover:bg-[#FDF2F7] hover:text-[#5E1168] transition-colors cursor-pointer"
          >
            <span>Comprar por necesidad</span>
            <ChevronRight className="h-4 w-4 text-[#E91E63]" />
          </button>
          <button
            type="button"
            onClick={() => {
              dialogRef.current?.close();
              setTimeout(onOpenKits, 80);
            }}
            className="w-full h-12 px-4 rounded-xl flex items-center justify-between text-[15px] font-semibold text-[#121212] hover:bg-[#FDF2F7] hover:text-[#5E1168] transition-colors cursor-pointer"
          >
            <span>Kits y dúos ({totalKits})</span>
            <ChevronRight className="h-4 w-4 text-[#E91E63]" />
          </button>
          <button
            type="button"
            onClick={() => go('#catalogo')}
            className="w-full h-12 px-4 rounded-xl flex items-center justify-between text-[15px] font-semibold text-[#121212] hover:bg-[#FDF2F7] hover:text-[#5E1168] transition-colors cursor-pointer"
          >
            <span>Catálogo completo ({totalProducts})</span>
            <ChevronRight className="h-4 w-4 text-[#E91E63]" />
          </button>

          <div className="pt-4">
            <button
              type="button"
              onClick={() => {
                dialogRef.current?.close();
                setTimeout(onOpenQuiz, 80);
              }}
              className="w-full rounded-2xl bg-[#FDF2F7] border border-[#F09BC2] p-4 text-left flex items-center gap-3 hover:border-[#E91E63] transition-colors cursor-pointer"
            >
              <span className="h-10 w-10 rounded-full bg-[#5E1168] text-white inline-flex items-center justify-center shrink-0">
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#5E1168]">Test Capilar 30s</p>
                <p className="text-xs text-[#6C636A]">Arma tu ritual ideal en 3 pasos</p>
              </div>
            </button>
          </div>
        </nav>

        {/* Bottom WhatsApp */}
        <div className="border-t border-[#EFE6EC] p-4 safe-pb bg-[#FAF8FA]">
          <a
            href="https://wa.me/34656554489?text=Hola%20Hair%20Co.,%20me%20gustar%C3%ADa%20asesor%C3%ADa%20capilar."
            target="_blank"
            rel="noopener noreferrer"
            className="h-12 w-full rounded-full bg-[#5E1168] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#E91E63] transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Asesoría por WhatsApp</span>
          </a>
          <p className="mt-2.5 text-center text-[11px] text-[#6C636A]">
            Palma de Mallorca · Envío a toda España
          </p>
        </div>
      </div>
    </dialog>
  );
}
