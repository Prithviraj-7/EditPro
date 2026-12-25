import type { AdPlacementConfig, AdPlacementId } from '../../../shared/types';
import { findAdPlacement } from '../../config/adsConfig';

interface AdSlotProps {
  id: AdPlacementId;
  ads: AdPlacementConfig[];
  className?: string;
}

const SLOT_HEIGHT_CLASS: Record<AdPlacementId, string> = {
  'ad-header-top': 'min-h-[76px] md:min-h-[90px]',
  'ad-home-banner': 'min-h-[96px] md:min-h-[108px]',
  'ad-home-resources-banner': 'min-h-[96px] md:min-h-[108px]',
  'ad-home-bottom': 'min-h-[90px] md:min-h-[102px]',
  'ad-portfolio-top': 'min-h-[82px] md:min-h-[96px]',
  'ad-sidebar': 'min-h-[250px]',
  'ad-content-middle': 'min-h-[104px] md:min-h-[118px]',
  'ad-about-middle': 'min-h-[90px] md:min-h-[102px]',
  'ad-mobile-banner': 'min-h-[82px]',
  'ad-footer': 'min-h-[84px] md:min-h-[96px]',
};

/**
 * Modular, non-intrusive Adsterra-ready advertisement container.
 * Uses clean placeholder markup with zero fake scripts or publisher IDs.
 * Respects per-slot enable/disable flags and desktop/mobile visibility settings.
 */
export function AdSlot({ id, ads, className = '' }: AdSlotProps) {
  const slot = findAdPlacement(ads, id);
  if (!slot || !slot.enabled) {
    return null;
  }

  let visibilityClass = '';
  if (slot.desktopVisible && !slot.mobileVisible) {
    visibilityClass = 'hidden md:block';
  } else if (!slot.desktopVisible && slot.mobileVisible) {
    visibilityClass = 'block md:hidden';
  } else if (!slot.desktopVisible && !slot.mobileVisible) {
    return null;
  }

  return (
    <aside
      id={slot.id}
      data-ad-placement={slot.id}
      aria-label={`Advertisement placeholder: ${slot.label}`}
      className={`${visibilityClass} ${className}`}
    >
      <div className="mx-auto w-full rounded-xl border border-dashed border-[#242838] bg-[#0B0C11] px-5 py-4 transition-colors">
        <div className="flex items-center justify-between gap-4 text-[11px] tracking-wide text-[#64748B]">
          <span>Advertisement</span>
          <span className="font-mono tabular-nums">{slot.dimensionsHint}</span>
        </div>
        <div
          className={`mt-2 flex flex-col items-center justify-center rounded-lg border border-[#1A1D27] bg-[#08090D] px-4 py-3 text-center ${SLOT_HEIGHT_CLASS[id]}`}
        >
          <p className="text-sm font-medium text-[#CBD5E1]">{slot.label}</p>
          <p className="mt-1 max-w-md text-xs text-[#64748B]">
            Reserved responsive placement · Ready for approved Adsterra integration
          </p>
        </div>
      </div>
    </aside>
  );
}
