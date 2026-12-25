import { Check, Copy, Search, Star, Terminal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CLI_CATEGORIES, CLI_COMMANDS } from '../constants/cliCommands';
import type { CliCategoryId, CliViewMode } from '../types/cli';

export function CliReferencePage() {
  const [viewMode, setViewMode] = useState<CliViewMode>('common');
  const [selectedCategory, setSelectedCategory] = useState<CliCategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCommands = useMemo(() => {
    return CLI_COMMANDS.filter((item) => {
      if (viewMode === 'common' && !item.isCommon) {
        return false;
      }
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      return (
        item.command.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [viewMode, selectedCategory, normalizedQuery]);

  const groupedCategories = useMemo(() => {
    return CLI_CATEGORIES.map((category) => ({
      ...category,
      commands: filteredCommands.filter((cmd) => cmd.category === category.id),
    })).filter((group) => group.commands.length > 0);
  }, [filteredCommands]);

  const commonCount = useMemo(
    () => CLI_COMMANDS.filter((cmd) => cmd.isCommon).length,
    [],
  );

  const handleCopy = async (id: string, command: string) => {
    try {
      await navigator.clipboard.writeText(command);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-8 dark:border-slate-800">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-k8s-200 bg-k8s-50 px-3 py-1 text-xs font-semibold text-k8s-600 dark:border-k8s-700/60 dark:bg-k8s-500/15 dark:text-k8s-300">
          <Terminal className="h-3.5 w-3.5" />
          <span>kubectl &amp; MicroK8s Cheat Sheet</span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          CLI Command Reference
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
          Switch between everyday essential commands and the full grouped reference.
          Search instantly by keyword and copy any command in one click.
        </p>

        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode('common')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                viewMode === 'common'
                  ? 'bg-white text-k8s-600 shadow-xs dark:bg-slate-800 dark:text-k8s-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Star className="h-3.5 w-3.5" />
              <span>Common CLI ({commonCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                viewMode === 'all'
                  ? 'bg-white text-k8s-600 shadow-xs dark:bg-slate-800 dark:text-k8s-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Full CLI Reference ({CLI_COMMANDS.length})
            </button>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search command or description..."
              aria-label="Search CLI commands"
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-4 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-k8s-500 focus:ring-2 focus:ring-k8s-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="mt-1 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'border-k8s-500 bg-k8s-500 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            All Categories
          </button>
          {CLI_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategory(category.id)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                selectedCategory === category.id
                  ? 'border-k8s-500 bg-k8s-500 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {groupedCategories.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            No matching commands found. Try clearing your search filter or switching to Full CLI Reference.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {groupedCategories.map((group) => (
            <section key={group.id}>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                <span>{group.label}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {group.commands.length}
                </span>
              </h2>

              <div className="grid grid-cols-1 gap-3">
                {group.commands.map((item) => {
                  const isCopied = copiedId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-700"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="min-w-0 flex-1 overflow-x-auto rounded-lg bg-slate-950 px-3.5 py-2.5">
                          <code className="whitespace-nowrap font-mono text-[13px] font-medium text-emerald-300">
                            {item.command}
                          </code>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, item.command)}
                          aria-label={`Copy command ${item.command}`}
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-500" />
                              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                        {item.isCommon && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                            <Star className="h-3 w-3" />
                            <span>Common</span>
                          </span>
                        )}
                        <span>{item.description}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
