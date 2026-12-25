import { ArrowRight } from 'lucide-react';
import type { AdPlacementConfig } from '../../shared/types';
import { AdSlot } from '../components/ui/AdSlot';
import { SafeImage } from '../components/ui/SafeImage';

interface AboutPageProps {
  ads: AdPlacementConfig[];
  onNavigate: (path: string) => void;
}

const PROCESS_STEPS = [
  {
    num: '01.',
    title: 'Brief & Story Alignment',
    description:
      'Every project begins by clarifying the target audience, hook, pacing goals, and deliverable formats before cutting a single frame.',
  },
  {
    num: '02.',
    title: 'Assembly & Visual Hierarchy',
    description:
      'Raw footage and concepts are organized into calm, structured timelines or clean layered canvases so message clarity always comes first.',
  },
  {
    num: '03.',
    title: 'Polish & Sound Balance',
    description:
      'Controlled color grading, clean typography, and balanced audio levels refine the piece without burying the story under noisy effects.',
  },
  {
    num: '04.',
    title: 'Review & Clean Delivery',
    description:
      'Final exports are checked on desktop and mobile sizes and delivered with tidy naming so publishing takes zero guesswork.',
  },
];

const TOOLKIT = [
  { name: 'DaVinci Resolve', role: 'Color grading, finishing, and narrative cuts' },
  { name: 'Adobe Premiere Pro', role: 'Long-form YouTube editing and multicam timelines' },
  { name: 'Adobe After Effects', role: 'Minimal motion graphics, captions, and transitions' },
  { name: 'Adobe Photoshop', role: 'YouTube thumbnails and high-contrast visual studies' },
  { name: 'Figma', role: 'Social carousel grids and UGC storyboards' },
];

export function AboutPage({ ads, onNavigate }: AboutPageProps) {
  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
      <div className="grid items-stretch gap-12 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-sm text-[#38BDF8]">About EditPro</p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Crafted Independently, Frame by Frame.
          </h1>
          <p className="mt-6 text-base leading-relaxed text-[#CBD5E1]">
            EditPro is a solo freelance creative portfolio dedicated to clear video editing, focused YouTube thumbnail design, short-form UGC ad cuts, and free educational guides for fellow creators.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[#94A3B8]">
            Instead of bloated agency layers or inflated promises, every project is handled directly—from reviewing raw footage and structuring the opening hook to exporting final assets and sharing honest notes along the way.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/portfolio/video-editing')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#7C3AED] cursor-pointer whitespace-nowrap"
            >
              <span>View Selected Work</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="rounded-lg border border-[#2D3242] px-5 py-2.5 text-sm font-medium text-[#F8FAFC] transition-colors hover:border-[#38BDF8]/60 cursor-pointer whitespace-nowrap"
            >
              Get in Touch
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[320px] overflow-hidden rounded-2xl border border-[#232736] bg-[#0E0F14]">
            <SafeImage
              src="/src/assets/images/creator_studio_about_1798198668034.jpg"
              alt="Solo creator desk setup inside the EditPro workspace"
              eager
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="mt-16">
        <AdSlot id="ad-about-middle" ads={ads} />
      </div>

      {/* Working Process */}
      <section className="mt-24 border-t border-[#1E212B] pt-16">
        <div className="max-w-2xl">
          <p className="text-sm text-[#8B5CF6]">Workflow</p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white">
            How Projects Come Together
          </h2>
        </div>

        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((step) => (
            <div key={step.num} className="space-y-2.5">
              <span className="font-mono text-sm text-[#38BDF8] tabular-nums">{step.num}</span>
              <h3 className="font-display text-lg font-semibold text-white">{step.title}</h3>
              <p className="text-sm leading-relaxed text-[#94A3B8]">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Software Toolkit */}
      <section className="mt-24 border-t border-[#1E212B] pt-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-sm text-[#38BDF8]">Daily Stack</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white">
              Software &amp; Creative Tools
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
              EditPro relies on standard, reliable post-production software so project handoffs and revisions stay straightforward.
            </p>
          </div>
          <div className="lg:col-span-7 divide-y divide-[#1E212B] border-y border-[#1E212B]">
            {TOOLKIT.map((tool) => (
              <div
                key={tool.name}
                className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="font-display text-base font-semibold text-white">{tool.name}</span>
                <span className="text-sm text-[#94A3B8]">{tool.role}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
