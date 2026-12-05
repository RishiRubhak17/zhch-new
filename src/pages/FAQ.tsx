import { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { EVENT_CONFIG, FAQ_CATEGORIES, type FaqCategory } from '@/src/content/event';
import { usePageTitle } from '@/src/hooks/usePageTitle';

export function FaqPage() {
  usePageTitle('FAQ');
  const [selectedCategory, setSelectedCategory] = useState<'All' | FaqCategory>('All');
  const [query, setQuery] = useState('');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    [EVENT_CONFIG.faqs[0].id]: true,
  });

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EVENT_CONFIG.faqs.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, query]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-bg)]/95">
        <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
          <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
            FREQUENTLY ASKED QUESTIONS
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold tracking-tight text-[var(--zh-text)] sm:text-5xl">
            Answers across every stage of {EVENT_CONFIG.identity.shortName}.
          </h1>

          {/* Search Input */}
          <div className="mt-8 max-w-xl">
            <label htmlFor="zh-faq-search" className="sr-only">
              Search frequently asked questions
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-4 h-4 w-4 text-[var(--zh-text-muted)]"
                aria-hidden="true"
              />
              <input
                id="zh-faq-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search eligibility, ₹250 fee, AI policy, Team ID, internship..."
                className="w-full border border-[var(--zh-hairline)] bg-[var(--zh-surface)] py-3.5 pl-11 pr-4 text-sm text-[var(--zh-text)] placeholder:text-[var(--zh-text-muted)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Accordion List */}
      <section className="bg-[var(--zh-chalk)] text-[var(--zh-chalk-ink)]">
        <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--zh-chalk-border)] pb-6">
            <div
              role="group"
              aria-label="Filter FAQ by category"
              className="flex flex-wrap gap-2"
            >
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap ${
                  selectedCategory === 'All'
                    ? 'border-[var(--zh-chalk-ink)] bg-[var(--zh-chalk-ink)] text-white'
                    : 'border-[var(--zh-chalk-border)] bg-[var(--zh-chalk-surface)] text-[var(--zh-chalk-muted)] hover:border-[var(--zh-chalk-ink)]'
                }`}
              >
                All ({EVENT_CONFIG.faqs.length})
              </button>
              {FAQ_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap ${
                    selectedCategory === category
                      ? 'border-[var(--zh-accent)] bg-[var(--zh-accent)] text-[var(--zh-on-accent)]'
                      : 'border-[var(--zh-chalk-border)] bg-[var(--zh-chalk-surface)] text-[var(--zh-chalk-muted)] hover:border-[var(--zh-chalk-ink)]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <p className="font-mono text-xs text-[var(--zh-chalk-muted)] tabular-nums">
              Showing {filteredFaqs.length} of {EVENT_CONFIG.faqs.length} questions
            </p>
          </div>

          {filteredFaqs.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-lg font-semibold text-[var(--zh-chalk-ink)]">
                No questions match your search.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('All');
                }}
                className="mt-4 border border-[var(--zh-chalk-ink)] px-4 py-2 text-xs font-semibold hover:bg-[var(--zh-chalk-ink)] hover:text-white transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-6 divide-y divide-[var(--zh-chalk-border)] border-b border-[var(--zh-chalk-border)]">
              {filteredFaqs.map((faq) => {
                const isOpen = Boolean(openIds[faq.id]);
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => toggleItem(faq.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-start justify-between gap-6 py-6 text-left"
                    >
                      <div>
                        <p className="font-mono text-[11px] text-[var(--zh-accent)]">
                          {faq.category}
                        </p>
                        <p className="mt-1 font-display text-base font-semibold text-[var(--zh-chalk-ink)] sm:text-lg">
                          {faq.question}
                        </p>
                      </div>
                      <ChevronDown
                        className={`mt-2 h-5 w-5 shrink-0 text-[var(--zh-chalk-muted)] transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-[var(--zh-accent)]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-6 pr-8 text-sm leading-relaxed text-[var(--zh-chalk-muted)] sm:text-base max-w-3xl">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
