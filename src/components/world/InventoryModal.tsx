import { BatteryCharging, Cpu, FileText, KeyRound, Package, X } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import type { TranslationPack } from '../../i18n/translations';
import type { InventoryItem } from '../../types/game';

interface InventoryModalProps {
  open: boolean;
  t: TranslationPack;
  items: InventoryItem[];
  onUseItem: (itemId: string) => void;
  onClose: () => void;
}

export function InventoryModal({ open, t, items, onUseItem, onClose }: InventoryModalProps) {
  if (!open) return null;

  const getCategoryIcon = (cat: InventoryItem['category']) => {
    if (cat === 'device') return <Cpu className="h-4 w-4 text-[#EA7338]" aria-hidden="true" />;
    if (cat === 'keyItem')
      return <KeyRound className="h-4 w-4 text-[#DCE2EC]" aria-hidden="true" />;
    if (cat === 'clue') return <FileText className="h-4 w-4 text-[#7FE0D6]" aria-hidden="true" />;
    return <BatteryCharging className="h-4 w-4 text-[#3BB2A8]" aria-hidden="true" />;
  };

  const getCategoryLabel = (cat: InventoryItem['category']) => {
    if (cat === 'device') return t.inventory.deviceTag;
    if (cat === 'keyItem') return t.inventory.keyItemTag;
    if (cat === 'clue') return t.inventory.clueTag;
    return t.inventory.consumableTag;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inventory-title"
      data-hud-control="true"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#050608]/84 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl border border-[#2C3340] bg-[#0B0D12] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#1D222B] pb-4">
          <div className="flex items-center gap-2.5">
            <Package className="h-5 w-5 text-[#D95D24]" aria-hidden="true" />
            <div>
              <h2
                id="inventory-title"
                className="font-display text-xl font-bold tracking-wide text-[#F4F6F9]"
              >
                {t.inventory.title}
              </h2>
              <p className="mt-0.5 text-xs text-[#9CA5B4]">{t.inventory.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            aria-label={t.inventory.close}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center border border-[#282E38] bg-[#13171E] text-[#9CA5B4] hover:border-[#EA7338] hover:text-[#DCE2EC]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 max-h-[55vh] space-y-2.5 overflow-y-auto pr-1">
          {items.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#7E8796]">{t.inventory.empty}</p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 border border-[#1E2430] bg-[#101319] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-[#282E38] bg-[#161B23]">
                    {getCategoryIcon(item.category)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-sm font-semibold text-[#F4F6F9]">
                        {item.name}
                      </h3>
                      <span className="font-mono-tech text-xs text-[#EA7338]">
                        x{item.quantity}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#9CA5B4]">{item.description}</p>
                    <p className="mt-1 font-mono-tech text-[10px] tracking-wider text-[#6D7685] uppercase">
                      {getCategoryLabel(item.category)}
                    </p>
                  </div>
                </div>

                {item.usable && item.quantity > 0 && (
                  <button
                    type="button"
                    onClick={() => onUseItem(item.id)}
                    className="min-h-[40px] shrink-0 bg-[#D95D24] px-3.5 py-1.5 text-xs font-semibold text-[#07080A] hover:bg-[#EA7338] whitespace-nowrap"
                  >
                    {t.inventory.useItem}
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#1D222B] pt-4">
          <span className="font-mono-tech text-[11px] text-[#7E8796]">I / TAB</span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            className="min-h-[44px] border border-[#282E38] bg-[#13171E] px-5 py-2 text-xs font-medium text-[#DCE2EC] hover:border-[#EA7338]"
          >
            {t.inventory.close}
          </button>
        </div>
      </div>
    </div>
  );
}
