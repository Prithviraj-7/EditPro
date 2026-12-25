import { ArrowRight, ArrowUpRight, BookOpen, Download, Film, Image as ImageIcon, Layers } from 'lucide-react';
import type { AdPlacementConfig, ContentPost, PortfolioProject } from '../../shared/types';
import { PROJECT_CATEGORY_LABELS } from '../config/routes';
import { AdSlot } from '../components/ui/AdSlot';
import { ProjectVisual } from '../components/ui/ProjectVisual';
import { SafeImage } from '../components/ui/SafeImage';

interface HomePageProps {
  projects: PortfolioProject[];
  posts: ContentPost[];
  ads: AdPlacementConfig[];
  onNavigate: (path: string) => void;
  onSelectProject: (project: PortfolioProject) => void;
  onOpenResource: (post: ContentPost) => void;
}

const CAPABILITIES = [
  {
    title: 'Video Editing',
    description: 'Narrative cuts, pacing, audio polish, and color grading.',
    path: '/portfolio/video-editing',
    icon: Film,
  },
  {
    title: 'YouTube Thumbnails',
    description: 'High-contrast frames designed for mobile readability.',
    path: '/portfolio/thumbnails',
    icon: ImageIcon,
  },
  {
    title: 'UGC Advertisements',
    description: 'Hook-first product showcases built for social feeds.',
    path: '/portfolio/ugc-ads',
    icon: Layers,
  },
  {
    title: 'Free Resources',
    description: 'Practical guides, checklists, and beginner tutorials.',
    path: '/resources',
    icon: BookOpen,
  },
];

export function HomePage({
  projects,
  posts,
  ads,
  onNavigate,
  onSelectProject,
  onOpenResource,
}: HomePageProps) {
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
  const showcaseProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 4);
  const featuredResources = posts.filter((p) => p.kind === 'resource').slice(0, 3);
  const featuredBlogs = posts.filter((p) => p.kind === 'blog').slice(0, 2);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#1E212B]/80">
        <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="ambient-drift-a pointer-events-none absolute -top-32 left-[12%] h-[420px] w-[420px] rounded-full bg-[#8B5CF6]/18 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="ambient-drift-b pointer-events-none absolute -bottom-24 right-[8%] h-[360px] w-[360px] rounded-full bg-[#38BDF8]/14 blur-[120px]"
        />

        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="grid items-stretch gap-12 lg:grid-cols-12">
            <div className="animate-fade-rise flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium tracking-wide text-[#38BDF8]">
                Independent Video Editing &amp; Creative Portfolio
              </p>
              <h1 className="mt-4 font-display text-[clamp(2.5rem,4.8vw,4.25rem)] font-bold leading-[1.06] tracking-tight text-white">
                CREATE. EDIT. INSPIRE.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#94A3B8] sm:text-lg">
                Explore professional video editing, creative designs and digital resources.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/resources')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#7C3AED] cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/portfolio/video-editing')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#2D3242] bg-[#0E0F14]/80 px-6 py-3 text-sm font-medium text-[#F8FAFC] transition-colors hover:border-[#38BDF8]/60 hover:text-white cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Portfolio</span>
                </button>
              </div>
            </div>

            <div className="animate-fade-rise lg:col-span-6">
              <div className="h-full min-h-[300px] overflow-hidden rounded-2xl border border-[#232736] bg-[#0E0F14]">
                <SafeImage
                  src="/src/assets/images/hero_editing_suite_1798198667960.jpg"
                  alt="EditPro dark-mode color grading and video editing suite"
                  eager
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Full-width Discipline Row below the split */}
          <div className="mt-16 grid gap-4 border-t border-[#1E212B] pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onNavigate(item.path)}
                  className="group flex flex-col items-start rounded-xl border border-[#1E212B] bg-[#0E0F14]/70 p-5 text-left transition-all duration-200 hover:border-[#2D3242] hover:bg-[#14161E] cursor-pointer"
                >
                  <Icon
                    className="h-5 w-5 text-[#8B5CF6] transition-colors group-hover:text-[#38BDF8]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <h2 className="mt-4 font-display text-base font-semibold text-white">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Subtle Editorial Marquee Divider */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-b border-[#1E212B] bg-[#08090D] py-4 select-none"
      >
        <div className="marquee-track text-sm tracking-wide text-[#64748B]">
          {[0, 1].map((loopIdx) => (
            <div key={loopIdx} className="flex items-center gap-10 pr-10 whitespace-nowrap">
              <span>Selected Works</span>
              <span className="text-[#8B5CF6]">·</span>
              <span>Video Editing</span>
              <span className="text-[#38BDF8]">·</span>
              <span>YouTube Thumbnails</span>
              <span className="text-[#8B5CF6]">·</span>
              <span>UGC Advertisements</span>
              <span className="text-[#38BDF8]">·</span>
              <span>Social Media Creatives</span>
              <span className="text-[#8B5CF6]">·</span>
              <span>Free Editing Resources</span>
              <span className="text-[#38BDF8]">·</span>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Portfolio Bento Grid */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-[#38BDF8]">Featured Work</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Selected Case Studies
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/portfolio/video-editing')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#CBD5E1] transition-colors hover:text-white cursor-pointer whitespace-nowrap"
          >
            <span>View all portfolios</span>
            <ArrowUpRight className="h-4 w-4 text-[#8B5CF6]" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-12">
          {showcaseProjects.map((project, index) => {
            const isHeroTile = index === 0;
            const spanClass = isHeroTile
              ? 'lg:col-span-7'
              : index === 1
                ? 'lg:col-span-5'
                : index === 2
                  ? 'lg:col-span-5'
                  : 'lg:col-span-7';
            return (
              <article
                key={project.id}
                onClick={() => onSelectProject(project)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProject(project);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Open case study: ${project.title}`}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-[#1E212B] bg-[#0E0F14] transition-all duration-200 hover:border-[#2D3242] focus-visible:border-[#38BDF8] cursor-pointer ${spanClass}`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#050507]">
                  <ProjectVisual
                    imageUrl={project.imageUrl}
                    visualVariant={project.visualVariant}
                    title={project.title}
                    subtitle={project.durationOrFormat}
                    className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                      <span>{PROJECT_CATEGORY_LABELS[project.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.year}</span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-semibold text-white transition-colors group-hover:text-[#38BDF8]">
                      {project.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#94A3B8]">
                      {project.shortDescription}
                    </p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#CBD5E1] group-hover:text-white">
                    <span>Read case study</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#8B5CF6] transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Non-intrusive Homepage Advertisement Band */}
      <section className="mx-auto max-w-7xl px-5 py-4 sm:px-8">
        <AdSlot id="ad-home-banner" ads={ads} />
      </section>

      {/* Free Resources Teaser */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-[#8B5CF6]">Free Learning Library</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Practical Editing Resources
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/resources')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#CBD5E1] transition-colors hover:text-white cursor-pointer whitespace-nowrap"
          >
            <span>Browse all guides</span>
            <ArrowUpRight className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {featuredResources.map((post) => (
            <article
              key={post.id}
              onClick={() => onOpenResource(post)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenResource(post);
                }
              }}
              tabIndex={0}
              role="button"
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#1E212B] bg-[#0E0F14] transition-colors hover:border-[#2D3242] cursor-pointer"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#08090D]">
                <ProjectVisual
                  imageUrl={post.imageUrl}
                  visualVariant={post.visualVariant}
                  title={post.title}
                  subtitle={post.category}
                  className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                  <span className="truncate">{post.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="shrink-0">{post.readTime}</span>
                </div>
                <h3 className="mt-2.5 font-display text-lg font-semibold leading-snug text-white group-hover:text-[#38BDF8]">
                  {post.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#94A3B8]">
                  {post.summary}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Pre-Blog Advertisement Band */}
      <section className="mx-auto max-w-7xl px-5 pb-12 sm:px-8">
        <AdSlot id="ad-home-resources-banner" ads={ads} />
      </section>

      {/* Latest Tutorials & Blog */}
      {featuredBlogs.length > 0 && (
        <section className="mx-auto max-w-7xl border-t border-[#1E212B] px-5 py-20 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm text-[#38BDF8]">Tutorials &amp; Notes</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white">
                From the Blog
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/blog')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#CBD5E1] transition-colors hover:text-white cursor-pointer whitespace-nowrap"
            >
              <span>Read all tutorials</span>
              <ArrowUpRight className="h-4 w-4 text-[#8B5CF6]" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 divide-y divide-[#1E212B] border-y border-[#1E212B]">
            {featuredBlogs.map((post) => (
              <a
                key={post.id}
                href={`/blog/${post.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/blog/${post.slug}`);
                }}
                className="group grid gap-4 py-8 transition-colors sm:grid-cols-12 sm:items-center"
              >
                <div className="sm:col-span-3 text-xs text-[#94A3B8]">
                  <span>{post.category}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="tabular-nums">{post.publishedAt}</span>
                </div>
                <div className="sm:col-span-7">
                  <h3 className="font-display text-xl font-semibold text-white transition-colors group-hover:text-[#38BDF8]">
                    {post.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">{post.summary}</p>
                </div>
                <div className="sm:col-span-2 sm:text-right text-sm font-medium text-[#CBD5E1] group-hover:text-white">
                  Read article →
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Closing Advertisement Band */}
      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <AdSlot id="ad-home-bottom" ads={ads} />
      </section>

      {/* Closing CTA */}
      <section className="mx-auto max-w-7xl px-5 pt-6 sm:px-8">
        <div className="rounded-2xl border border-[#232736] bg-[#0E0F14] bg-[radial-gradient(circle_at_85%_20%,rgba(139,92,246,0.16),transparent_55%),radial-gradient(circle_at_10%_90%,rgba(56,189,248,0.1),transparent_50%)] px-6 py-14 text-center sm:px-12">
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Planning a Video Edit, Thumbnail Refresh, or Ad Creative?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-[#94A3B8]">
            Share your timeline and project goals directly. Every inquiry goes straight to the creator behind EditPro.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="rounded-lg bg-[#8B5CF6] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#7C3AED] cursor-pointer whitespace-nowrap"
            >
              Start a Conversation
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="rounded-lg border border-[#2D3242] px-6 py-3 text-sm font-medium text-[#F8FAFC] transition-colors hover:border-[#38BDF8]/60 cursor-pointer whitespace-nowrap"
            >
              About EditPro
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
