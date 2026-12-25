import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';

interface SiteHeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const WORK_LINKS = [
  { label: 'Video Editing', path: '/portfolio/video-editing' },
  { label: 'Thumbnail Design', path: '/portfolio/thumbnails' },
  { label: 'UGC Advertisements', path: '/portfolio/ugc-ads' },
];

export function SiteHeader({ currentPath, onNavigate }: SiteHeaderProps) {
  const [workOpen, setWorkOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setWorkOpen(false);
    setMobileOpen(false);
  }, [currentPath]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setWorkOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setWorkOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  const isWorkActive = currentPath.startsWith('/portfolio');

  const navLinkClass = (active: boolean) =>
    `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
      active
        ? 'text-white after:absolute after:inset-x-0 after:-bottom-1 after:h-[1.5px] after:bg-[#8B5CF6]'
        : 'text-[#94A3B8] hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#1E212B]/90 bg-[#050507]/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          Edit<span className="text-[#8B5CF6]">Pro</span>
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          <a
            href="/"
            aria-current={currentPath === '/' ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className={navLinkClass(currentPath === '/')}
          >
            Home
          </a>

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-expanded={workOpen}
              aria-haspopup="menu"
              onClick={() => setWorkOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 ${navLinkClass(isWorkActive)}`}
            >
              <span>Work</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  workOpen ? 'rotate-180 text-[#38BDF8]' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {workOpen && (
              <div
                role="menu"
                className="absolute left-0 top-full mt-3 w-56 rounded-xl border border-[#232736] bg-[#0E0F14] py-2 shadow-2xl"
              >
                {WORK_LINKS.map((item) => {
                  const active = currentPath === item.path;
                  return (
                    <a
                      key={item.path}
                      role="menuitem"
                      aria-current={active ? 'page' : undefined}
                      href={item.path}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(item.path);
                        setWorkOpen(false);
                      }}
                      className={`block px-4 py-2.5 text-sm whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[#8B5CF6]/12 text-white'
                          : 'text-[#CBD5E1] hover:bg-white/[0.04] hover:text-white'
                      }`}
                    >
                      {item.label}
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <a
            href="/resources"
            aria-current={currentPath === '/resources' ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/resources');
            }}
            className={navLinkClass(currentPath === '/resources')}
          >
            Resources
          </a>

          <a
            href="/blog"
            aria-current={currentPath.startsWith('/blog') ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className={navLinkClass(currentPath.startsWith('/blog'))}
          >
            Blog
          </a>

          <a
            href="/about"
            aria-current={currentPath === '/about' ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/about');
            }}
            className={navLinkClass(currentPath === '/about')}
          >
            About
          </a>
        </nav>

        {/* Zone 3: 1 primary action (+ mobile menu trigger) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#7C3AED] cursor-pointer whitespace-nowrap shrink-0"
          >
            Contact
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#232736] text-[#CBD5E1] md:hidden cursor-pointer hover:text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-b border-[#1E212B] bg-[#0B0C11] md:hidden">
          <nav aria-label="Mobile" className="mx-auto flex max-w-7xl flex-col px-5 py-4 space-y-1">
            {[
              { label: 'Home', path: '/' },
              { label: 'Video Editing Portfolio', path: '/portfolio/video-editing' },
              { label: 'Thumbnail Design Portfolio', path: '/portfolio/thumbnails' },
              { label: 'UGC Ads Portfolio', path: '/portfolio/ugc-ads' },
              { label: 'Free Editing Resources', path: '/resources' },
              { label: 'Tutorials & Blog', path: '/blog' },
              { label: 'About EditPro', path: '/about' },
              { label: 'Contact Us', path: '/contact' },
              { label: 'Admin Dashboard', path: '/admin' },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.path);
                  setMobileOpen(false);
                }}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  currentPath === item.path
                    ? 'bg-[#8B5CF6]/15 text-white'
                    : 'text-[#CBD5E1] hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
