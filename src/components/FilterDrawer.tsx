import { useEffect, useRef } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Taxonomy } from '../types/store';
import { useDialogLightDismiss } from './dialogLightDismiss';

interface FilterDrawerProps {
  open: boolean;
  taxonomy: Taxonomy;
  selectedBrand: string;
  selectedNeed: string;
  selectedCategory: string;
  onlyKits: boolean;
  resultCount: number;
  onClose: () => void;
  onBrandChange: (brand: string) => void;
  onNeedChange: (need: string) => void;
  onCategoryChange: (cat: string) => void;
  onOnlyKitsChange: (val: boolean) => void;
  onClearAll: () => void;
}

export function FilterDrawer({
  open,
  taxonomy,
  selectedBrand,
  selectedNeed,
  selectedCategory,
  onlyKits,
  resultCount,
  onClose,
  onBrandChange,
  onNeedChange,
  onCategoryChange,
  onOnlyKitsChange,
  onClearAll,
}: FilterDrawerProps) {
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

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as any)}
      className="drawer-right"
      aria-labelledby="filter-drawer-title"
    >
      <div className="flex h-full flex-col bg-white shadow-2xl border-l border-[#EFE6EC]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFE6EC] bg-[#FDF2F7]">
          <div className="flex items-center gap-2 text-[#5E1168]">
            <SlidersHorizontal className="h-5 w-5" />
            <h1 id="filter-drawer-title" className="text-lg font-bold">
              Filtrar catálogo
            </h1>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar filtros"
            className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-white border border-[#EFE6EC] text-[#5E1168] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Solo Kits */}
          <label className="flex items-center justify-between rounded-2xl border border-[#EFE6EC] bg-[#FAF8FA] p-4 cursor-pointer">
            <div>
              <p className="text-sm font-bold text-[#121212]">Solo Kits y Dúos</p>
              <p className="text-xs text-[#6C636A]">{taxonomy.totalKits} rutinas completas</p>
            </div>
            <input
              type="checkbox"
              checked={onlyKits}
              onChange={(e) => onOnlyKitsChange(e.target.checked)}
              className="h-5 w-5 accent-[#5E1168] cursor-pointer"
            />
          </label>

          {/* Necesidad */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[#5E1168] mb-3">
              Necesidad capilar
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNeedChange('ALL')}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedNeed === 'ALL'
                    ? 'bg-[#5E1168] border-[#5E1168] text-white'
                    : 'bg-white border-[#DFCFE0] text-[#4A4449]'
                }`}
              >
                Todas
              </button>
              {taxonomy.needs.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onNeedChange(selectedNeed === n.id ? 'ALL' : n.id)}
                  className={`rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedNeed === n.id
                      ? 'bg-[#5E1168] border-[#5E1168] text-white'
                      : 'bg-white border-[#DFCFE0] text-[#4A4449] hover:border-[#E91E63]'
                  }`}
                >
                  {n.shortLabel} ({n.count})
                </button>
              ))}
            </div>
          </div>

          {/* Marca */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[#5E1168] mb-3">
              Marca
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onBrandChange('ALL')}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedBrand === 'ALL'
                    ? 'bg-[#E91E63] border-[#E91E63] text-white'
                    : 'bg-white border-[#DFCFE0] text-[#4A4449]'
                }`}
              >
                Todas
              </button>
              {taxonomy.brands.map((b) => (
                <button
                  key={b.name}
                  type="button"
                  onClick={() => onBrandChange(selectedBrand === b.name ? 'ALL' : b.name)}
                  className={`rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedBrand === b.name
                      ? 'bg-[#E91E63] border-[#E91E63] text-white'
                      : 'bg-white border-[#DFCFE0] text-[#4A4449] hover:border-[#5E1168]'
                  }`}
                >
                  {b.name} ({b.count})
                </button>
              ))}
            </div>
          </div>

          {/* Categoría */}
          <div>
            <label
              htmlFor="filter-category-select"
              className="block text-xs font-bold uppercase tracking-[0.12em] text-[#5E1168] mb-2.5"
            >
              Tipo de producto
            </label>
            <select
              id="filter-category-select"
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#DFCFE0] bg-white px-3.5 text-sm font-medium text-[#121212] focus:outline-none focus:border-[#5E1168]"
            >
              <option value="ALL">Todas las categorías</option>
              {taxonomy.categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.count})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="border-t border-[#EFE6EC] p-4 safe-pb bg-white flex items-center gap-3">
          <button
            type="button"
            onClick={onClearAll}
            className="h-12 px-4 rounded-full border border-[#DFCFE0] text-sm font-semibold text-[#5E1168] hover:bg-[#FDF2F7] cursor-pointer"
          >
            Limpiar
          </button>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="flex-1 h-12 rounded-full bg-[#5E1168] text-white text-sm font-bold hover:bg-[#E91E63] transition-colors cursor-pointer tabular-price"
          >
            Ver {resultCount} producto{resultCount === 1 ? '' : 's'}
          </button>
        </div>
      </div>
    </dialog>
  );
}
