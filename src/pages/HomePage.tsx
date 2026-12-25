import { Boxes, Layers, ShieldCheck, Wrench } from 'lucide-react';
import { HeroSection } from '../components/home/HeroSection';
import { RoadmapGrid } from '../components/home/RoadmapGrid';
import type { PartId, ProgressSummary } from '../types/curriculum';
import { findNextIncompleteLesson } from '../utils/curriculum';

interface HomePageProps {
  completedIds: ReadonlySet<string>;
  isCompleted: (lessonId: string) => boolean;
  overallProgress: ProgressSummary;
  getPartProgress: (partId: PartId) => ProgressSummary;
  onResetProgress: () => void;
}

const HIGHLIGHTS = [
  {
    icon: Boxes,
    title: 'Pod-First Mental Model',
    description:
      'Every concept connects back to one truth: Pod is the atomic & ephemeral unit managed by reconciliation loops.',
  },
  {
    icon: Layers,
    title: 'YAML Anatomy Tables',
    description:
      'Every component lesson pairs a clean manifest with field-by-field explanations you can reference directly in class.',
  },
  {
    icon: Wrench,
    title: 'MicroK8s Hands-On Labs',
    description:
      'Step-by-step setup and practical labs proving self-healing, CoreDNS resolution, PVC persistence, and NetworkPolicy.',
  },
  {
    icon: ShieldCheck,
    title: 'Real-World Patterns & CLI',
    description:
      'Includes zero-downtime rollouts, HPA/PDB, 4-step troubleshooting playbook, and a searchable kubectl/microk8s reference.',
  },
] as const;

export function HomePage({
  completedIds,
  isCompleted,
  overallProgress,
  getPartProgress,
  onResetProgress,
}: HomePageProps) {
  const nextLesson = findNextIncompleteLesson(completedIds);

  return (
    <main>
      <HeroSection
        overallProgress={overallProgress}
        nextLesson={nextLesson}
        onResetProgress={onResetProgress}
      />

      <RoadmapGrid
        isCompleted={isCompleted}
        getPartProgress={getPartProgress}
      />

      <section className="border-t border-slate-200 bg-slate-50/70 py-12 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-k8s-50 text-k8s-600 dark:bg-k8s-500/15 dark:text-k8s-300">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
