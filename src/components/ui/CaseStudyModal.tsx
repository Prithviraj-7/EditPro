import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react';
import type { PortfolioProject } from '../../../shared/types';
import { PROJECT_CATEGORY_LABELS } from '../../config/routes';
import { ProjectVisual } from './ProjectVisual';

interface CaseStudyModalProps {
  project: PortfolioProject | null;
  projects: PortfolioProject[];
  onClose: () => void;
  onSelect: (project: PortfolioProject) => void;
}

export function CaseStudyModal({
  project,
  projects,
  onClose,
  onSelect,
}: CaseStudyModalProps) {
  const currentIndex = project ? projects.findIndex((p) => p.id === project.id) : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < projects.length - 1;

  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && hasPrev) {
        onSelect(projects[currentIndex - 1]!);
      } else if (e.key === 'ArrowRight' && hasNext) {
        onSelect(projects[currentIndex + 1]!);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [project, currentIndex, hasPrev, hasNext, projects, onClose, onSelect]);

  if (!project) return null;

  const isSafeExternal =
    project.externalUrl.startsWith('https://') || project.externalUrl.startsWith('http://');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#232736] bg-[#0E0F14] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#1E212B] bg-[#0E0F14]/95 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8] truncate">
            <span>{PROJECT_CATEGORY_LABELS[project.category]}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{project.year}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.durationOrFormat}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#232736] text-[#CBD5E1] transition-colors hover:border-[#38BDF8]/50 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="aspect-video w-full overflow-hidden bg-[#050507]">
          <ProjectVisual
            imageUrl={project.imageUrl}
            visualVariant={project.visualVariant}
            title={project.title}
            subtitle={project.durationOrFormat}
            eager
            className="h-full w-full"
          />
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          <div className="space-y-3">
            <p className="text-xs text-[#38BDF8]">{project.clientLabel}</p>
            <h2
              id="case-study-title"
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white"
            >
              {project.title}
            </h2>
            <p className="max-w-2xl text-base leading-relaxed text-[#CBD5E1]">
              {project.shortDescription}
            </p>
          </div>

          <div className="grid gap-6 border-y border-[#1E212B] py-6 sm:grid-cols-3">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-white">Challenge</h3>
              <p className="text-sm leading-relaxed text-[#94A3B8]">
                {project.challenge || 'Brief focused on elevating clarity, pacing, and visual consistency.'}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-white">Approach</h3>
              <p className="text-sm leading-relaxed text-[#94A3B8]">
                {project.approach || 'Structured visual hierarchy, restrained contrast grading, and clean audio pacing.'}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-white">Outcome</h3>
              <p className="text-sm leading-relaxed text-[#94A3B8]">
                {project.outcome || 'Delivered organized master assets ready for multi-platform publishing.'}
              </p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-white">Deliverables</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-[#CBD5E1]">
                {(project.deliverables.length > 0 ? project.deliverables : ['Master Final Export']).map(
                  (item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#8B5CF6]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ),
                )}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Tools Used</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                {project.tools.length > 0 ? project.tools.join(' · ') : 'DaVinci Resolve · Premiere Pro'}
              </p>

              {isSafeExternal && (
                <a
                  href={project.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#7C3AED] whitespace-nowrap"
                >
                  <span>View Live Reference</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#1E212B] pt-5">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => hasPrev && onSelect(projects[currentIndex - 1]!)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#232736] px-3.5 py-2 text-sm text-[#CBD5E1] transition-colors hover:border-[#38BDF8]/50 hover:text-white disabled:opacity-35 disabled:pointer-events-none cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>
            <span className="font-mono text-xs text-[#64748B] tabular-nums">
              {currentIndex + 1} / {projects.length}
            </span>
            <button
              type="button"
              disabled={!hasNext}
              onClick={() => hasNext && onSelect(projects[currentIndex + 1]!)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#232736] px-3.5 py-2 text-sm text-[#CBD5E1] transition-colors hover:border-[#38BDF8]/50 hover:text-white disabled:opacity-35 disabled:pointer-events-none cursor-pointer whitespace-nowrap"
            >
              <span>Next</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
