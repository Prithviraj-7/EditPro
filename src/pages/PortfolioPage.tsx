import { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { AdPlacementConfig, PortfolioProject, ProjectCategory } from '../../shared/types';
import { PROJECT_CATEGORY_LABELS } from '../config/routes';
import { AdSlot } from '../components/ui/AdSlot';
import { ProjectVisual } from '../components/ui/ProjectVisual';

interface PortfolioPageProps {
  defaultCategory: ProjectCategory | 'all';
  pageTitle: string;
  pageDescription: string;
  projects: PortfolioProject[];
  ads: AdPlacementConfig[];
  onSelectProject: (project: PortfolioProject) => void;
  onNavigate: (path: string) => void;
}

const FILTER_OPTIONS: { value: ProjectCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All Projects' },
  { value: 'video-editing', label: 'Video Editing' },
  { value: 'thumbnails', label: 'YouTube Thumbnails' },
  { value: 'ugc-ads', label: 'UGC Ads' },
  { value: 'social-media', label: 'Social Media Creatives' },
];

export function PortfolioPage({
  defaultCategory,
  pageTitle,
  pageDescription,
  projects,
  ads,
  onSelectProject,
  onNavigate,
}: PortfolioPageProps) {
  const [activeFilter, setActiveFilter] = useState<ProjectCategory | 'all'>(defaultCategory);

  useEffect(() => {
    setActiveFilter(defaultCategory);
  }, [defaultCategory]);

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return projects;
    return projects.filter((p) => p.category === activeFilter);
  }, [projects, activeFilter]);

  const firstHalf = filtered.slice(0, 4);
  const secondHalf = filtered.slice(4);

  const renderCard = (project: PortfolioProject) => (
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
      aria-label={`View case study: ${project.title}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#1E212B] bg-[#0E0F14] transition-colors hover:border-[#2D3242] cursor-pointer"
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
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.durationOrFormat}</span>
          </div>
          <h2 className="mt-2 font-display text-xl font-semibold text-white transition-colors group-hover:text-[#38BDF8]">
            {project.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#94A3B8] line-clamp-3">
            {project.shortDescription}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#1E212B] pt-4 text-xs text-[#94A3B8]">
          <span className="truncate pr-3">{project.tools.slice(0, 2).join(' · ')}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[#CBD5E1] group-hover:text-white">
            <span>Case study</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#8B5CF6]" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  );

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
      <div className="max-w-3xl">
        <p className="text-sm text-[#38BDF8]">Portfolio Showcase</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          {pageTitle}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#94A3B8] sm:text-lg">
          {pageDescription}
        </p>
      </div>

      {/* Category Filter Segmented Controls */}
      <div className="mt-10 flex flex-wrap items-center gap-2 border-b border-[#1E212B] pb-6">
        {FILTER_OPTIONS.map((opt) => {
          const isActive = activeFilter === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setActiveFilter(opt.value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#8B5CF6] text-white'
                  : 'border border-[#1E212B] bg-[#0E0F14] text-[#94A3B8] hover:border-[#2D3242] hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
        <span className="ml-auto font-mono text-xs text-[#64748B] tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'project' : 'projects'}
        </span>
      </div>

      <div className="mt-8">
        <AdSlot id="ad-portfolio-top" ads={ads} />
      </div>

      {filtered.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-[#1E212B] bg-[#0E0F14] px-6 py-16 text-center">
          <h2 className="font-display text-xl font-semibold text-white">No projects in this category yet</h2>
          <p className="mt-2 text-sm text-[#94A3B8]">
            Try viewing all portfolio projects or add a new entry inside the Admin Dashboard.
          </p>
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className="mt-6 rounded-lg bg-[#8B5CF6] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#7C3AED] cursor-pointer"
          >
            Show All Projects
          </button>
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          <div className="grid gap-6 md:grid-cols-2">{firstHalf.map(renderCard)}</div>

          {secondHalf.length > 0 && (
            <>
              <AdSlot id="ad-content-middle" ads={ads} />
              <div className="grid gap-6 md:grid-cols-2">{secondHalf.map(renderCard)}</div>
            </>
          )}
        </div>
      )}

      {/* Subtle Portfolio Navigation Row */}
      <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#1E212B] pt-8 text-sm">
        <span className="text-[#64748B]">Dedicated portfolio views:</span>
        <div className="flex flex-wrap gap-6">
          <button
            type="button"
            onClick={() => onNavigate('/portfolio/video-editing')}
            className="text-[#CBD5E1] hover:text-[#38BDF8] cursor-pointer"
          >
            Video Editing
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/portfolio/thumbnails')}
            className="text-[#CBD5E1] hover:text-[#38BDF8] cursor-pointer"
          >
            Thumbnail Design
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/portfolio/ugc-ads')}
            className="text-[#CBD5E1] hover:text-[#38BDF8] cursor-pointer"
          >
            UGC Ads
          </button>
        </div>
      </div>
    </div>
  );
}
