import type { AdPlacementConfig } from '../../../shared/types';
import { AdSlot } from '../ui/AdSlot';

interface SiteFooterProps {
  ads: AdPlacementConfig[];
  onNavigate: (path: string) => void;
}

export function SiteFooter({ ads, onNavigate }: SiteFooterProps) {
  const link = (label: string, path: string) => (
    <li key={path}>
      <a
        href={path}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(path);
        }}
        className="text-sm text-[#94A3B8] transition-colors hover:text-white"
      >
        {label}
      </a>
    </li>
  );

  return (
    <footer className="mt-24 border-t border-[#1E212B] bg-[#050507]">
      <div className="mx-auto max-w-7xl px-5 pt-12 sm:px-8 space-y-6">
        <AdSlot id="ad-mobile-banner" ads={ads} />
        <AdSlot id="ad-footer" ads={ads} />
      </div>

      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="font-display text-xl font-bold tracking-tight text-white"
            >
              Edit<span className="text-[#8B5CF6]">Pro</span>
            </a>
            <p className="max-w-xs text-sm leading-relaxed text-[#94A3B8]">
              An independent creative portfolio focused on video editing, YouTube thumbnails, UGC ad cuts, and free editing resources for creators.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">Portfolio</h2>
            <ul className="mt-4 space-y-2.5">
              {link('Video Editing Portfolio', '/portfolio/video-editing')}
              {link('Thumbnail Design Portfolio', '/portfolio/thumbnails')}
              {link('UGC Ads Portfolio', '/portfolio/ugc-ads')}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">Explore</h2>
            <ul className="mt-4 space-y-2.5">
              {link('Free Editing Resources', '/resources')}
              {link('Tutorials and Blog', '/blog')}
              {link('About EditPro', '/about')}
              {link('Contact Us', '/contact')}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">Legal &amp; Studio</h2>
            <ul className="mt-4 space-y-2.5">
              {link('Privacy Policy', '/privacy-policy')}
              {link('Terms and Conditions', '/terms')}
              {link('Disclaimer', '/disclaimer')}
              {link('Admin Dashboard', '/admin')}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-[#1E212B] pt-8 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} EditPro. Independent Creative Portfolio.</p>
          <p>Built with care for creators · Advertising slots clearly labeled.</p>
        </div>
      </div>
    </footer>
  );
}
