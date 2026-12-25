import type { VisualVariant } from '../../../shared/types';
import { SafeImage } from './SafeImage';

interface ProjectVisualProps {
  imageUrl: string;
  visualVariant: VisualVariant;
  title: string;
  subtitle?: string;
  className?: string;
  eager?: boolean;
}

export function ProjectVisual({
  imageUrl,
  visualVariant,
  title,
  subtitle,
  className = 'w-full h-full',
  eager = false,
}: ProjectVisualProps) {
  if (imageUrl && (visualVariant === 'image' || imageUrl.startsWith('/api/uploads/') || imageUrl.startsWith('/src/assets/'))) {
    return (
      <SafeImage
        src={imageUrl}
        alt={title}
        eager={eager}
        className={`object-cover ${className}`}
      />
    );
  }

  // Intentional art-directed dark studio compositions for slots without raster photography
  if (visualVariant === 'timeline') {
    return (
      <div
        className={`relative overflow-hidden bg-[#0A0B10] p-6 flex flex-col justify-between ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_80%_15%,rgba(139,92,246,0.18),transparent_55%),radial-gradient(circle_at_15%_90%,rgba(56,189,248,0.14),transparent_50%)]"
        />
        <div className="relative flex items-center justify-between text-[11px] font-mono text-[#64748B] tabular-nums">
          <span>00:00:00</span>
          <span>00:02:14</span>
          <span>00:04:30</span>
        </div>
        <div className="relative space-y-2.5 my-4">
          <div className="flex gap-2">
            <div className="h-6 w-[28%] rounded-sm bg-[#8B5CF6]/35 border border-[#8B5CF6]/50" />
            <div className="h-6 w-[44%] rounded-sm bg-[#38BDF8]/25 border border-[#38BDF8]/40" />
            <div className="h-6 w-[24%] rounded-sm bg-white/10 border border-white/15" />
          </div>
          <div className="flex gap-2 pl-6">
            <div className="h-5 w-[36%] rounded-sm bg-white/8 border border-white/12" />
            <div className="h-5 w-[40%] rounded-sm bg-[#8B5CF6]/20 border border-[#8B5CF6]/35" />
          </div>
          <div className="flex gap-1.5 items-end h-8 pt-1">
            {Array.from({ length: 28 }).map((_, i) => {
              const h = 25 + ((i * 37) % 70);
              return (
                <div
                  key={i}
                  className="flex-1 rounded-[1px] bg-[#38BDF8]/45"
                  style={{ height: `${h}%` }}
                />
              );
            })}
          </div>
        </div>
        <div className="relative text-xs text-[#94A3B8] truncate">{subtitle || title}</div>
      </div>
    );
  }

  if (visualVariant === 'thumbnail-frame') {
    return (
      <div
        className={`relative overflow-hidden bg-[#0A0B10] p-6 flex flex-col justify-between ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_70%_40%,rgba(56,189,248,0.2),transparent_50%),radial-gradient(circle_at_20%_75%,rgba(139,92,246,0.22),transparent_55%)]"
        />
        <div className="relative grid grid-cols-3 gap-2 opacity-60">
          <div className="aspect-video rounded-sm border border-white/15 bg-white/[0.04]" />
          <div className="aspect-video rounded-sm border border-[#8B5CF6]/55 bg-[#8B5CF6]/15" />
          <div className="aspect-video rounded-sm border border-white/15 bg-white/[0.04]" />
        </div>
        <div className="relative mt-auto pt-4 flex items-end justify-between gap-4">
          <span className="font-display text-xl font-semibold tracking-tight text-white leading-tight line-clamp-2">
            {subtitle || '16:9 Grid Study'}
          </span>
          <span className="font-mono text-[11px] text-[#38BDF8] tabular-nums shrink-0">
            1280×720
          </span>
        </div>
      </div>
    );
  }

  if (visualVariant === 'ugc-storyboard') {
    return (
      <div
        className={`relative overflow-hidden bg-[#0A0B10] p-5 flex flex-col justify-between ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(139,92,246,0.2),transparent_50%),radial-gradient(circle_at_85%_85%,rgba(56,189,248,0.16),transparent_50%)]"
        />
        <div className="relative flex-1 grid grid-cols-3 gap-2.5 items-center">
          {['01 Hook', '02 Proof', '03 CTA'].map((step, idx) => (
            <div
              key={step}
              className={`h-full max-h-36 rounded-md border flex flex-col justify-between p-2.5 ${
                idx === 0
                  ? 'border-[#8B5CF6]/50 bg-[#8B5CF6]/10'
                  : idx === 1
                    ? 'border-[#38BDF8]/40 bg-[#38BDF8]/10'
                    : 'border-white/15 bg-white/[0.03]'
              }`}
            >
              <span className="font-mono text-[10px] text-[#94A3B8] tabular-nums">9:16</span>
              <span className="text-xs font-medium text-white">{step}</span>
            </div>
          ))}
        </div>
        <div className="relative pt-3 text-xs text-[#94A3B8] truncate">{subtitle || title}</div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#0A0B10] p-6 flex flex-col justify-between ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(135deg,rgba(139,92,246,0.14)_0%,transparent_45%,rgba(56,189,248,0.14)_100%)]"
      />
      <div className="relative grid grid-cols-4 gap-2">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className={`aspect-[4/5] rounded-sm border ${
              idx === 1 || idx === 6
                ? 'border-[#38BDF8]/45 bg-[#38BDF8]/12'
                : idx === 2
                  ? 'border-[#8B5CF6]/45 bg-[#8B5CF6]/12'
                  : 'border-white/10 bg-white/[0.02]'
            }`}
          />
        ))}
      </div>
      <div className="relative pt-3 flex items-center justify-between text-xs text-[#94A3B8]">
        <span className="truncate">{subtitle || title}</span>
        <span className="font-mono text-[11px] tabular-nums text-[#64748B] shrink-0">4:5 Grid</span>
      </div>
    </div>
  );
}
