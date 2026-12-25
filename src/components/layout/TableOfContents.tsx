import type { HeadingItem } from '../../types/curriculum';

interface TableOfContentsProps {
  headings: readonly HeadingItem[];
}

export function TableOfContents({ headings }: TableOfContentsProps) {
  if (headings.length === 0) {
    return null;
  }

  return (
    <aside className="hidden xl:block">
      <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto px-4 pb-8">
        <div className="mb-3 text-xs font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
          On this page
        </div>
        <ul className="space-y-1.5 border-l border-slate-200 pl-3 dark:border-slate-800">
          {headings.map((heading) => (
            <li key={heading.id} className={heading.level === 3 ? 'pl-3' : ''}>
              <a
                href={`#${heading.id}`}
                className="block py-0.5 text-xs leading-relaxed text-slate-500 transition-colors hover:text-k8s-600 dark:text-slate-400 dark:hover:text-k8s-300"
              >
                {heading.text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
