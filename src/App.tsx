import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { AdPlacementConfig, ContentPost, PortfolioProject } from '../shared/types';
import { FALLBACK_AD_CONFIG } from './config/adsConfig';
import { resolveRouteMeta } from './config/routes';
import { api } from './lib/api';
import { applySeoMeta } from './lib/seo';
import { SiteFooter } from './components/layout/SiteFooter';
import { SiteHeader } from './components/layout/SiteHeader';
import { AdSlot } from './components/ui/AdSlot';
import { CaseStudyModal } from './components/ui/CaseStudyModal';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { LegalPages } from './pages/LegalPages';
import { PortfolioPage } from './pages/PortfolioPage';
import { ResourcesPage } from './pages/ResourcesPage';

function normalizePath(raw: string): string {
  const clean = (raw || '/').split('?')[0] || '/';
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean;
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => normalizePath(window.location.pathname));
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [posts, setPosts] = useState<ContentPost[]>([]);
  const [ads, setAds] = useState<AdPlacementConfig[]>(FALLBACK_AD_CONFIG);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const loadBootstrap = useCallback(async () => {
    try {
      setLoadError('');
      const data = await api.bootstrap();
      setProjects(data.projects);
      setPosts(data.posts);
      setAds(data.ads);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load EditPro content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPop = () => setPathname(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Update SEO metadata whenever route changes
  useEffect(() => {
    const meta = resolveRouteMeta(pathname);
    applySeoMeta(meta);
  }, [pathname]);

  const navigate = useCallback((nextPath: string) => {
    const target = normalizePath(nextPath);
    if (target !== normalizePath(window.location.pathname)) {
      window.history.pushState({}, '', target);
    }
    setPathname(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenResource = useCallback(
    (post: ContentPost) => {
      navigate(`/blog/${post.slug}`);
    },
    [navigate],
  );

  const renderMainContent = () => {
    if (loading && pathname !== '/admin') {
      return (
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 space-y-6">
          <div className="h-10 w-72 animate-pulse rounded-lg bg-[#0E0F14]" />
          <div className="grid gap-6 md:grid-cols-2">
            <div className="aspect-[16/10] animate-pulse rounded-2xl bg-[#0E0F14]" />
            <div className="aspect-[16/10] animate-pulse rounded-2xl bg-[#0E0F14]" />
          </div>
        </div>
      );
    }

    if (loadError && pathname !== '/admin') {
      return (
        <div className="mx-auto max-w-xl px-5 py-24 text-center">
          <h1 className="font-display text-2xl font-semibold text-white">Unable to Load Content</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">{loadError}</p>
          <button
            type="button"
            onClick={loadBootstrap}
            className="mt-6 rounded-lg bg-[#8B5CF6] px-5 py-2.5 text-sm font-medium text-white cursor-pointer"
          >
            Try Again
          </button>
        </div>
      );
    }

    if (pathname === '/') {
      return (
        <HomePage
          projects={projects}
          posts={posts}
          ads={ads}
          onNavigate={navigate}
          onSelectProject={setSelectedProject}
          onOpenResource={handleOpenResource}
        />
      );
    }

    if (pathname === '/portfolio/video-editing' || pathname === '/portfolio') {
      return (
        <PortfolioPage
          defaultCategory="video-editing"
          pageTitle="Video Editing Portfolio"
          pageDescription="Selected documentary cuts, creator video essays, sound-designed trailers, and calm pacing studies edited frame by frame."
          projects={projects}
          ads={ads}
          onSelectProject={setSelectedProject}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/portfolio/thumbnails') {
      return (
        <PortfolioPage
          defaultCategory="thumbnails"
          pageTitle="Thumbnail Design Portfolio"
          pageDescription="High-contrast YouTube thumbnail designs and reusable composition systems built to stay sharp on mobile and dark-mode feeds."
          projects={projects}
          ads={ads}
          onSelectProject={setSelectedProject}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/portfolio/ugc-ads') {
      return (
        <PortfolioPage
          defaultCategory="ugc-ads"
          pageTitle="UGC Advertisement Portfolio"
          pageDescription="Hook-first product showcases, ad storyboards, and social media creative systems tailored for modern short-form feeds."
          projects={projects}
          ads={ads}
          onSelectProject={setSelectedProject}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/resources') {
      return (
        <ResourcesPage posts={posts} ads={ads} onOpenResource={handleOpenResource} />
      );
    }

    if (pathname === '/blog' || pathname.startsWith('/blog/')) {
      const slug = pathname.startsWith('/blog/')
        ? decodeURIComponent(pathname.slice('/blog/'.length))
        : null;
      return <BlogPage posts={posts} ads={ads} selectedSlug={slug} onNavigate={navigate} />;
    }

    if (pathname === '/about') {
      return <AboutPage ads={ads} onNavigate={navigate} />;
    }

    if (pathname === '/contact') {
      return <ContactPage ads={ads} onNavigate={navigate} />;
    }

    if (pathname === '/privacy-policy') {
      return <LegalPages page="privacy" onNavigate={navigate} />;
    }

    if (pathname === '/terms') {
      return <LegalPages page="terms" onNavigate={navigate} />;
    }

    if (pathname === '/disclaimer') {
      return <LegalPages page="disclaimer" onNavigate={navigate} />;
    }

    if (pathname === '/admin') {
      return (
        <AdminPage
          projects={projects}
          posts={posts}
          ads={ads}
          onRefreshData={loadBootstrap}
          onToast={showToast}
        />
      );
    }

    // Fallback to Home
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <p className="text-sm text-[#38BDF8]">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">Page Not Found</h1>
        <p className="mt-3 text-sm text-[#94A3B8]">
          The page you requested could not be found. Return to the EditPro homepage to keep exploring.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-6 rounded-lg bg-[#8B5CF6] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#7C3AED] cursor-pointer"
        >
          Go Home
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050507] text-[#F8FAFC]">
      <SiteHeader currentPath={pathname} onNavigate={navigate} />

      {/* Top Advertisement Placement separated cleanly below navigation */}
      {pathname !== '/admin' && (
        <div className="mx-auto w-full max-w-7xl px-5 pt-6 sm:px-8">
          <AdSlot id="ad-header-top" ads={ads} />
        </div>
      )}

      <main className="flex-1">{renderMainContent()}</main>

      {pathname !== '/admin' && <SiteFooter ads={ads} onNavigate={navigate} />}

      <CaseStudyModal
        project={selectedProject}
        projects={projects}
        onClose={() => setSelectedProject(null)}
        onSelect={setSelectedProject}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-[#2D3242] bg-[#14161E] px-4 py-3 text-sm text-white shadow-2xl"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-[#94A3B8] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
