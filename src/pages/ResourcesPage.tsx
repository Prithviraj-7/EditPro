import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { AdPlacementConfig, ContentPost, ResourceCategory } from '../../shared/types';
import { RESOURCE_CATEGORIES } from '../config/routes';
import { AdSlot } from '../components/ui/AdSlot';
import { ProjectVisual } from '../components/ui/ProjectVisual';

interface ResourcesPageProps {
  posts: ContentPost[];
  ads: AdPlacementConfig[];
  onOpenResource: (post: ContentPost) => void;
}

export function ResourcesPage({ posts, ads, onOpenResource }: ResourcesPageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ResourceCategory | 'all'>('all');

  const resourcePosts = useMemo(
    () => posts.filter((p) => p.kind === 'resource'),
    [posts],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resourcePosts.filter((post) => {
      const matchesCat = category === 'all' || post.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q)
      );
    });
  }, [resourcePosts, query, category]);

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
      <div className="max-w-3xl">
        <p className="text-sm text-[#8B5CF6]">Free Learning Library</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Free Editing Resources
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#94A3B8] sm:text-lg">
          Search practical guides covering video editing tips, thumbnail design tutorials, content creation workflows, social creative ideas, and beginner essentials.
        </p>
      </div>

      {/* Search & Category Controls */}
      <div className="mt-10 space-y-5 border-b border-[#1E212B] pb-8">
        <div className="relative max-w-lg">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides, hooks, audio tips..."
            aria-label="Search free editing resources"
            className="w-full rounded-lg border border-[#232736] bg-[#0E0F14] py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              category === 'all'
                ? 'bg-[#8B5CF6] text-white'
                : 'border border-[#1E212B] bg-[#0E0F14] text-[#94A3B8] hover:text-white'
            }`}
          >
            All Topics
          </button>
          {RESOURCE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#8B5CF6] text-white'
                  : 'border border-[#1E212B] bg-[#0E0F14] text-[#94A3B8] hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content + Sidebar Ad Grid */}
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-10">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#1E212B] bg-[#0E0F14] px-6 py-16 text-center">
              <h2 className="font-display text-xl font-semibold text-white">No matching resources</h2>
              <p className="mt-2 text-sm text-[#94A3B8]">
                Try a different keyword or reset the topic filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                }}
                className="mt-5 rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-medium text-white hover:bg-[#7C3AED] cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2">
                {filtered.slice(0, 4).map((post) => (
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
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                        <span className="truncate">{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="shrink-0">{post.readTime}</span>
                      </div>
                      <h2 className="mt-2 font-display text-lg font-semibold text-white group-hover:text-[#38BDF8]">
                        {post.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#94A3B8] line-clamp-3">
                        {post.summary}
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              {filtered.length > 2 && <AdSlot id="ad-content-middle" ads={ads} />}

              {filtered.length > 4 && (
                <div className="grid gap-6 sm:grid-cols-2">
                  {filtered.slice(4).map((post) => (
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
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                          <span className="truncate">{post.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="shrink-0">{post.readTime}</span>
                        </div>
                        <h2 className="mt-2 font-display text-lg font-semibold text-white group-hover:text-[#38BDF8]">
                          {post.title}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-[#94A3B8] line-clamp-3">
                          {post.summary}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-[#1E212B] bg-[#0E0F14] p-6">
            <h2 className="font-display text-base font-semibold text-white">Topics Covered</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#94A3B8]">
              {RESOURCE_CATEGORIES.map((cat) => {
                const count = resourcePosts.filter((p) => p.category === cat).length;
                return (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => setCategory(cat)}
                      className="flex w-full items-center justify-between text-left transition-colors hover:text-white cursor-pointer"
                    >
                      <span>{cat}</span>
                      <span className="font-mono text-xs text-[#64748B] tabular-nums">{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:sticky lg:top-24">
            <AdSlot id="ad-sidebar" ads={ads} />
          </div>
        </aside>
      </div>
    </div>
  );
}
