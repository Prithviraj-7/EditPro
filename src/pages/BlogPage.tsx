import { useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import type { AdPlacementConfig, ContentPost, ResourceCategory } from '../../shared/types';
import { RESOURCE_CATEGORIES } from '../config/routes';
import { AdSlot } from '../components/ui/AdSlot';
import { ProjectVisual } from '../components/ui/ProjectVisual';

interface BlogPageProps {
  posts: ContentPost[];
  ads: AdPlacementConfig[];
  selectedSlug: string | null;
  onNavigate: (path: string) => void;
}

export function BlogPage({ posts, ads, selectedSlug, onNavigate }: BlogPageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ResourceCategory | 'all'>('all');

  const blogPosts = useMemo(() => posts.filter((p) => p.kind === 'blog'), [posts]);

  const activePost = useMemo(() => {
    if (!selectedSlug) return null;
    return posts.find((p) => p.slug === selectedSlug) ?? null;
  }, [posts, selectedSlug]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogPosts.filter((post) => {
      const matchesCat = category === 'all' || post.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q)
      );
    });
  }, [blogPosts, query, category]);

  if (activePost) {
    return (
      <article className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <button
          type="button"
          onClick={() => onNavigate(activePost.kind === 'resource' ? '/resources' : '/blog')}
          className="inline-flex items-center gap-2 text-sm text-[#94A3B8] transition-colors hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to {activePost.kind === 'resource' ? 'Free Resources' : 'Tutorials & Blog'}</span>
        </button>

        <div className="mt-8 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
              <span className="text-[#38BDF8]">{activePost.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{activePost.publishedAt}</span>
              <span aria-hidden="true">·</span>
              <span>{activePost.readTime}</span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              {activePost.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-[#CBD5E1]">{activePost.summary}</p>

            <div className="mt-8 aspect-[16/9] overflow-hidden rounded-2xl border border-[#1E212B] bg-[#08090D]">
              <ProjectVisual
                imageUrl={activePost.imageUrl}
                visualVariant={activePost.visualVariant}
                title={activePost.title}
                subtitle={activePost.category}
                eager
                className="h-full w-full"
              />
            </div>

            <div className="mt-10 max-w-[68ch] space-y-6 text-base leading-[1.75] text-[#CBD5E1]">
              {activePost.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-12">
              <AdSlot id="ad-content-middle" ads={ads} />
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-[#1E212B] bg-[#0E0F14] p-6">
              <h2 className="font-display text-base font-semibold text-white">More Articles</h2>
              <ul className="mt-4 divide-y divide-[#1E212B]">
                {blogPosts
                  .filter((p) => p.id !== activePost.id)
                  .slice(0, 4)
                  .map((item) => (
                    <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                      <a
                        href={`/blog/${item.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/blog/${item.slug}`);
                        }}
                        className="block text-sm font-medium text-[#CBD5E1] transition-colors hover:text-[#38BDF8]"
                      >
                        {item.title}
                      </a>
                      <span className="mt-1 block text-xs text-[#64748B]">{item.readTime}</span>
                    </li>
                  ))}
              </ul>
            </div>

            <div className="lg:sticky lg:top-24">
              <AdSlot id="ad-sidebar" ads={ads} />
            </div>
          </aside>
        </div>
      </article>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
      <div className="max-w-3xl">
        <p className="text-sm text-[#38BDF8]">Tutorials &amp; Blog</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Practical Notes on Editing &amp; Design
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#94A3B8] sm:text-lg">
          In-depth walkthroughs on color grading, pacing, thumbnail lighting, and calm editing habits written from real creator workflows.
        </p>
      </div>

      <div className="mt-10 flex flex-col gap-5 border-b border-[#1E212B] pb-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tutorials..."
            aria-label="Search blog tutorials"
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
            className={`rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
              category === 'all'
                ? 'bg-[#8B5CF6] text-white'
                : 'border border-[#1E212B] bg-[#0E0F14] text-[#94A3B8] hover:text-white'
            }`}
          >
            All
          </button>
          {RESOURCE_CATEGORIES.slice(0, 4).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ${
                category === cat
                  ? 'bg-[#8B5CF6] text-white'
                  : 'border border-[#1E212B] bg-[#0E0F14] text-[#94A3B8] hover:text-white'
              }`}
            >
              {cat.replace(' Tutorials', '').replace(' Guides', '')}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#1E212B] bg-[#0E0F14] px-6 py-16 text-center">
              <h2 className="font-display text-xl font-semibold text-white">No tutorials found</h2>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                }}
                className="mt-5 rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-medium text-white cursor-pointer"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#1E212B] border-b border-[#1E212B]">
              {filtered.map((post, idx) => (
                <div key={post.id} className="py-8 first:pt-0">
                  <a
                    href={`/blog/${post.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/blog/${post.slug}`);
                    }}
                    className="group grid gap-6 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="sm:col-span-5 aspect-[16/10] overflow-hidden rounded-xl border border-[#1E212B] bg-[#08090D]">
                      <ProjectVisual
                        imageUrl={post.imageUrl}
                        visualVariant={post.visualVariant}
                        title={post.title}
                        subtitle={post.category}
                        className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="sm:col-span-7">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                        <span className="text-[#38BDF8]">{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{post.publishedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTime}</span>
                      </div>
                      <h2 className="mt-2 font-display text-2xl font-semibold leading-snug text-white group-hover:text-[#38BDF8]">
                        {post.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">{post.summary}</p>
                    </div>
                  </a>
                  {idx === 1 && filtered.length > 2 && (
                    <div className="mt-8">
                      <AdSlot id="ad-content-middle" ads={ads} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <AdSlot id="ad-sidebar" ads={ads} />
          </div>
        </aside>
      </div>
    </div>
  );
}
