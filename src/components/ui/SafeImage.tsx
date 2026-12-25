import { useState } from 'react';
import { Film } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}

export function SafeImage({ src, alt, className = '', eager = false }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#0E0F14] bg-[radial-gradient(circle_at_25%_20%,rgba(139,92,246,0.16),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(56,189,248,0.12),transparent_55%)] text-[#94A3B8] ${className}`}
      >
        <Film className="h-7 w-7 text-[#8B5CF6]/70" strokeWidth={1.5} aria-hidden="true" />
        <span className="mt-2 px-4 text-center text-xs tracking-wide text-[#94A3B8] line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
