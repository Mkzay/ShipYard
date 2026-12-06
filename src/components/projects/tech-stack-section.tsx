import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  CaretDown,
  CaretUp,
  Check,
  Code,
  FloppyDisk,
  MagnifyingGlass,
  Plus,
  Sparkle,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import type { ProjectRecord } from "@/lib/projects.validation";
import { updateProjectTechStackFn } from "@/lib/projects.functions";
import { getTechCategoryChipClasses } from "@/lib/harbor-badges";
import {
  EXTENDED_TECH_STACK_CATEGORIES,
  PRIMARY_TECH_STACK_CATEGORIES,
  getGroupedQuickPicksForAspect,
  getTechStackCategoryLabel,
  groupTechStackByCategory,
  normalizeTechCategory,
  searchTechCatalog,
  validateTechStack,
  type TechStackCategory,
  type TechStackItem,
} from "@/lib/tech-stack";

interface TechStackSectionProps {
  project: ProjectRecord;
}

function itemKey(item: TechStackItem): string {
  return `${item.category.trim().toLowerCase()}::${item.name.trim().toLowerCase()}`;
}

function stacksEqual(a: TechStackItem[], b: TechStackItem[]): boolean {
  if (a.length !== b.length) return false;
  const setA = new Set(a.map(itemKey));
  if (setA.size !== a.length) return false;
  for (const item of b) {
    if (!setA.has(itemKey(item))) return false;
  }
  return true;
}

function countPendingChanges(
  saved: TechStackItem[],
  draft: TechStackItem[],
): number {
  const savedKeys = new Set(saved.map(itemKey));
  const draftKeys = new Set(draft.map(itemKey));
  let diff = 0;
  for (const key of draftKeys) {
    if (!savedKeys.has(key)) diff += 1;
  }
  for (const key of savedKeys) {
    if (!draftKeys.has(key)) diff += 1;
  }
  return diff;
}

export function TechStackSection({ project }: TechStackSectionProps) {
  const router = useRouter();
  const updateTechStack = useServerFn(updateProjectTechStackFn);
  const inputRef = useRef<HTMLInputElement>(null);

  const savedSignature = useMemo(
    () => JSON.stringify(project.techStack),
    [project.techStack],
  );

  const [draft, setDraft] = useState<TechStackItem[]>(project.techStack);
  const [activeCategory, setActiveCategory] =
    useState<TechStackCategory>("frontend");
  const [pinnedExtras, setPinnedExtras] = useState<TechStackCategory[]>(() =>
    project.techStack
      .map((item) => item.category)
      .filter(
        (cat) =>
          !(PRIMARY_TECH_STACK_CATEGORIES as readonly string[]).includes(cat),
      ),
  );

  const [moreAspectsOpen, setMoreAspectsOpen] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState("");
  const [customCategoryError, setCustomCategoryError] = useState<string | null>(
    null,
  );

  const [inputValue, setInputValue] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync draft only when the persisted project or saved tech stack changes.
  useEffect(() => {
    setDraft(project.techStack);
    setPinnedExtras((prev) => {
      const merged = new Set<string>(prev);
      for (const item of project.techStack) {
        if (
          !(PRIMARY_TECH_STACK_CATEGORIES as readonly string[]).includes(
            item.category,
          )
        ) {
          merged.add(item.category);
        }
      }
      return Array.from(merged);
    });
    setError(null);
  }, [project.id, savedSignature]);

  useEffect(() => {
    if (!savedNotice) return;
    const timer = window.setTimeout(() => setSavedNotice(false), 2600);
    return () => window.clearTimeout(timer);
  }, [savedNotice]);

  const isDirty = useMemo(
    () => !stacksEqual(project.techStack, draft),
    [project.techStack, draft],
  );
  const pendingChanges = useMemo(
    () => countPendingChanges(project.techStack, draft),
    [project.techStack, draft],
  );

  // Visible tabs: primary aspects + any extended/custom categories that exist in draft or were opened.
  const visibleAspects = useMemo(() => {
    const seen = new Set<string>();
    const ordered: TechStackCategory[] = [];
    for (const cat of PRIMARY_TECH_STACK_CATEGORIES) {
      seen.add(cat.toLowerCase());
      ordered.push(cat);
    }
    for (const item of draft) {
      const key = item.category.trim().toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        ordered.push(item.category);
      }
    }
    for (const extra of pinnedExtras) {
      const key = extra.trim().toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        ordered.push(extra);
      }
    }
    return ordered;
  }, [draft, pinnedExtras]);

  const countsByAspect = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of draft) {
      const key = item.category.trim().toLowerCase();
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [draft]);

  const activeItems = useMemo(
    () =>
      draft.filter(
        (item) =>
          item.category.trim().toLowerCase() ===
          activeCategory.trim().toLowerCase(),
      ),
    [draft, activeCategory],
  );

  const existingNamesInActive = useMemo(
    () => new Set(activeItems.map((item) => item.name.trim().toLowerCase())),
    [activeItems],
  );

  const groupedQuickPicks = useMemo(
    () => getGroupedQuickPicksForAspect(activeCategory),
    [activeCategory],
  );

  const searchQuery = useMemo(() => {
    const parts = inputValue.split(",");
    return (parts[parts.length - 1] ?? "").trim();
  }, [inputValue]);

  const suggestions = useMemo(
    () =>
      searchTechCatalog(searchQuery, activeCategory, existingNamesInActive, 8),
    [searchQuery, activeCategory, existingNamesInActive],
  );

  const showCustomAddOption = useMemo(() => {
    if (!searchQuery) return false;
    const lower = searchQuery.toLowerCase();
    if (existingNamesInActive.has(lower)) return false;
    return !suggestions.some((s) => s.name.toLowerCase() === lower);
  }, [searchQuery, existingNamesInActive, suggestions]);

  const totalOptions = suggestions.length + (showCustomAddOption ? 1 : 0);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchQuery, activeCategory, totalOptions]);

  const groupedSummary = useMemo(() => groupTechStackByCategory(draft), [draft]);

  function stageItems(rawNames: string[], category: TechStackCategory) {
    const cleaned = rawNames.map((n) => n.trim()).filter(Boolean);
    if (cleaned.length === 0) return false;

    const candidateNext = [
      ...draft,
      ...cleaned.map((name) => ({ name, category })),
    ];
    const validated = validateTechStack(candidateNext);
    if (!validated.ok) {
      setError(validated.error);
      return false;
    }

    setError(null);
    setSavedNotice(false);
    setDraft(validated.data);
    return true;
  }

  function toggleQuickPick(name: string) {
    setError(null);
    setSavedNotice(false);
    const activeKey = activeCategory.trim().toLowerCase();
    const nameKey = name.trim().toLowerCase();
    const exists = draft.some(
      (item) =>
        item.category.trim().toLowerCase() === activeKey &&
        item.name.trim().toLowerCase() === nameKey,
    );

    if (exists) {
      setDraft((prev) =>
        prev.filter(
          (item) =>
            !(
              item.category.trim().toLowerCase() === activeKey &&
              item.name.trim().toLowerCase() === nameKey
            ),
        ),
      );
      return;
    }

    stageItems([name], activeCategory);
  }

  function removeDraftItem(target: TechStackItem) {
    setError(null);
    setSavedNotice(false);
    const key = itemKey(target);
    setDraft((prev) => prev.filter((item) => itemKey(item) !== key));
  }

  function commitDropdownSelection(name: string) {
    const parts = inputValue.split(",");
    const prefixParts = parts
      .slice(0, -1)
      .map((p) => p.trim())
      .filter(Boolean);

    if (stageItems([...prefixParts, name], activeCategory)) {
      setInputValue("");
      setDropdownOpen(false);
      inputRef.current?.focus();
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parts = inputValue
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    if (stageItems(parts, activeCategory)) {
      setInputValue("");
      setDropdownOpen(false);
      inputRef.current?.focus();
    }
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!dropdownOpen || totalOptions === 0) {
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % totalOptions);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + totalOptions) % totalOptions);
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      setDropdownOpen(false);
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIndex < suggestions.length) {
        const picked = suggestions[highlightedIndex];
        if (picked) {
          commitDropdownSelection(picked.name);
        }
      } else if (showCustomAddOption) {
        commitDropdownSelection(searchQuery);
      }
    }
  }

  function selectAspect(category: TechStackCategory) {
    setActiveCategory(category);
    setError(null);
    const lower = category.trim().toLowerCase();
    const alreadyVisible = visibleAspects.some(
      (cat) => cat.trim().toLowerCase() === lower,
    );
    if (!alreadyVisible) {
      setPinnedExtras((prev) => [...prev, category]);
    }
  }

  function handleAddCustomCategory() {
    setCustomCategoryError(null);
    const raw = customCategoryInput.trim();
    if (!raw) {
      setCustomCategoryError("Enter a category name first.");
      return;
    }
    const normalized = normalizeTechCategory(raw);
    if (!normalized.ok) {
      setCustomCategoryError(normalized.error);
      return;
    }
    selectAspect(normalized.category);
    setCustomCategoryInput("");
    setMoreAspectsOpen(false);
  }

  function handleDiscard() {
    setDraft(project.techStack);
    setError(null);
    setSavedNotice(false);
  }

  async function handleSaveStack() {
    setError(null);
    setSavedNotice(false);
    const localValidation = validateTechStack(draft);
    if (!localValidation.ok) {
      setError(localValidation.error);
      return;
    }

    setSaving(true);
    try {
      const result = await updateTechStack({
        data: {
          projectId: project.id,
          techStack: localValidation.data,
        },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setDraft(result.techStack);
      setSavedNotice(true);
      await router.invalidate();
    } catch {
      setError("Could not save project tech stack.");
    } finally {
      setSaving(false);
    }
  }

  const activeLabel = getTechStackCategoryLabel(activeCategory);

  return (
    <section className="harbor-panel rounded-[20px] p-6">
      {/* Header & Top Save Status */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="inline-flex items-center gap-2 font-display text-lg font-bold text-ink">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Code
                size={16}
                weight="bold"
                aria-hidden="true"
              />
            </span>
            <span>Technology &amp; frameworks</span>
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            Stage frameworks, styling, languages, and deployment across each aspect. Click{" "}
            <strong className="font-medium text-ink">Save stack</strong> when ready.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-muted tabular-nums">
            {draft.length} {draft.length === 1 ? "tech" : "techs"}
          </span>
          {savedNotice && !isDirty ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-live/30 bg-live-soft px-2.5 py-0.5 text-[11px] font-semibold text-live">
              <Check size={11} weight="bold" aria-hidden="true" />
              <span>Saved</span>
            </span>
          ) : null}
          {isDirty ? (
            <>
              <button
                type="button"
                onClick={handleDiscard}
                disabled={saving}
                className="tactile-press rounded-xl border border-border-strong bg-well px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink disabled:opacity-50"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={() => void handleSaveStack()}
                disabled={saving}
                className="btn-primary tactile-press inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold disabled:opacity-50"
              >
                <FloppyDisk size={13} weight="bold" aria-hidden="true" />
                <span>
                  {saving ? "Saving..." : `Save stack (${pendingChanges})`}
                </span>
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Aspect Selector Tabs + More / Custom Drawer */}
      <div className="mt-4">
        <div
          role="tablist"
          aria-label="Project technology aspects"
          className="flex flex-wrap items-center gap-1.5"
        >
          {visibleAspects.map((aspect) => {
            const isActive =
              aspect.trim().toLowerCase() ===
              activeCategory.trim().toLowerCase();
            const count =
              countsByAspect.get(aspect.trim().toLowerCase()) ?? 0;
            return (
              <button
                key={aspect}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => selectAspect(aspect)}
                className={`tactile-press inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  isActive
                    ? "btn-primary border-transparent"
                    : "border-border bg-well text-ink-muted hover:border-border-strong hover:text-ink"
                }`}
              >
                <span>{getTechStackCategoryLabel(aspect)}</span>
                {count > 0 ? (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
                      isActive
                        ? "bg-paper/20 text-paper"
                        : "bg-surface-muted text-ink"
                    }`}
                  >
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreAspectsOpen((prev) => !prev)}
            aria-expanded={moreAspectsOpen}
            className={`tactile-press inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium ${
              moreAspectsOpen
                ? "border-forest bg-forest-soft text-forest"
                : "border-dashed border-border-strong bg-paper text-ink-muted hover:border-forest hover:text-forest"
            }`}
          >
            <Plus size={12} weight="bold" aria-hidden="true" />
            <span>More / Custom</span>
            {moreAspectsOpen ? (
              <CaretUp size={11} weight="bold" aria-hidden="true" />
            ) : (
              <CaretDown size={11} weight="bold" aria-hidden="true" />
            )}
          </button>
        </div>

        {moreAspectsOpen ? (
          <div className="mt-2.5 rounded-md border border-border bg-paper p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-ink-muted">
              Additional aspects
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {EXTENDED_TECH_STACK_CATEGORIES.map((aspect) => {
                const count =
                  countsByAspect.get(aspect.trim().toLowerCase()) ?? 0;
                return (
                  <button
                    key={aspect}
                    type="button"
                    onClick={() => {
                      selectAspect(aspect);
                      setMoreAspectsOpen(false);
                    }}
                    className="tactile-press inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-ink hover:border-forest hover:text-forest"
                  >
                    <Plus size={10} weight="bold" aria-hidden="true" />
                    <span>{getTechStackCategoryLabel(aspect)}</span>
                    {count > 0 ? (
                      <span className="text-[10px] text-ink-muted tabular-nums">
                        ({count})
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 border-t border-border pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-ink-muted">
                Or create a custom category
              </p>
              <div className="mt-1.5 flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={customCategoryInput}
                  onChange={(e) => {
                    setCustomCategoryInput(e.target.value);
                    if (customCategoryError) setCustomCategoryError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCustomCategory();
                    }
                  }}
                  placeholder="e.g. Chrome Extension, Smart Contracts, Design Tools"
                  aria-label="Custom technology category name"
                  className="min-w-0 flex-1 rounded-md border border-border-strong bg-surface px-3 py-1.5 text-xs text-ink placeholder:text-ink-muted/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
                />
                <button
                  type="button"
                  onClick={handleAddCustomCategory}
                  className="tactile-press inline-flex items-center justify-center gap-1 rounded-md border border-forest bg-forest-soft px-3 py-1.5 text-xs font-medium text-forest hover:bg-forest hover:text-paper"
                >
                  <Plus size={12} weight="bold" aria-hidden="true" />
                  <span>Add category</span>
                </button>
              </div>
              {customCategoryError ? (
                <p role="alert" className="mt-1.5 text-xs text-danger">
                  {customCategoryError}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {/* Active Aspect Workspace Card */}
      <div className="mt-4 rounded-2xl border border-border bg-well/75 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">
              {activeLabel}
            </h4>
            <span className="rounded-full border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted tabular-nums">
              {activeItems.length} staged
            </span>
          </div>
          <span className="text-[11px] text-ink-muted">
            Click pills or press Enter to stage multiple
          </span>
        </div>

        {/* Staged items for the active aspect */}
        {activeItems.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {activeItems.map((item) => (
              <span
                key={itemKey(item)}
                className="inline-flex items-center gap-1 rounded-full border border-forest/30 bg-forest-soft px-2.5 py-0.5 text-xs font-medium text-forest"
              >
                <span>{item.name}</span>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => removeDraftItem(item)}
                  aria-label={`Remove ${item.name} from ${activeLabel}`}
                  className="rounded-full p-0.5 text-forest/80 hover:bg-danger-soft hover:text-danger disabled:opacity-40"
                >
                  <X size={11} weight="bold" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        ) : null}

        {/* Smart Type-Ahead Autocomplete Form */}
        <form onSubmit={handleFormSubmit} className="relative mt-3 flex gap-2">
          <div className="relative min-w-0 flex-1">
            <MagnifyingGlass
              size={14}
              weight="regular"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onFocus={() => setDropdownOpen(true)}
              onBlur={() => setDropdownOpen(false)}
              onChange={(e) => {
                setInputValue(e.target.value);
                setDropdownOpen(true);
                if (error) setError(null);
              }}
              onKeyDown={handleInputKeyDown}
              disabled={saving}
              role="combobox"
              aria-expanded={dropdownOpen && totalOptions > 0}
              aria-autocomplete="list"
              aria-label={`Add technology to ${activeLabel}`}
              placeholder={`Type to search or add to ${activeLabel} (e.g. Next, Tailwind, TypeScript, Vercel)...`}
              className="w-full rounded-md border border-border-strong bg-surface py-2 pl-8 pr-3 text-xs text-ink placeholder:text-ink-muted/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
            />

            {dropdownOpen && totalOptions > 0 ? (
              <div
                role="listbox"
                aria-label={`${activeLabel} technology suggestions`}
                className="surface-popover popover-enter absolute left-0 right-0 top-full z-40 mt-1.5 max-h-60 overflow-y-auto rounded-xl p-1"
              >
                {suggestions.map((entry, idx) => {
                  const active = idx === highlightedIndex;
                  return (
                    <button
                      key={entry.name}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onClick={() => commitDropdownSelection(entry.name)}
                      className={`flex w-full items-center justify-between gap-2 rounded px-2.5 py-1.5 text-left text-xs ${
                        active
                          ? "bg-forest-soft text-forest"
                          : "text-ink hover:bg-paper"
                      }`}
                    >
                      <span className="font-medium">{entry.name}</span>
                      <span className="text-[11px] text-ink-muted">
                        {entry.group}
                      </span>
                    </button>
                  );
                })}

                {showCustomAddOption ? (
                  <button
                    type="button"
                    role="option"
                    aria-selected={highlightedIndex === suggestions.length}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() =>
                      setHighlightedIndex(suggestions.length)
                    }
                    onClick={() => commitDropdownSelection(searchQuery)}
                    className={`flex w-full items-center gap-1.5 rounded px-2.5 py-1.5 text-left text-xs ${
                      highlightedIndex === suggestions.length
                        ? "bg-forest-soft text-forest"
                        : "text-ink hover:bg-paper"
                    }`}
                  >
                    <Plus size={12} weight="bold" aria-hidden="true" />
                    <span>
                      Stage custom tag{" "}
                      <strong className="font-semibold">
                        &ldquo;{searchQuery}&rdquo;
                      </strong>
                    </span>
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={saving || !inputValue.trim()}
            className="tactile-press inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border-strong bg-surface px-3 py-2 text-xs font-medium text-ink hover:border-forest hover:text-forest disabled:opacity-45"
          >
            <Plus size={13} weight="bold" aria-hidden="true" />
            <span>Stage</span>
          </button>
        </form>

        {/* Cohesive Grouped Quick Picks for Active Aspect */}
        {groupedQuickPicks.length > 0 ? (
          <div className="mt-4 space-y-2.5 border-t border-border pt-3">
            {groupedQuickPicks.map((group) => (
              <div
                key={group.group}
                className="flex flex-col gap-1.5 sm:flex-row sm:items-start"
              >
                <span className="w-36 shrink-0 pt-0.5 text-[11px] font-medium text-ink-muted">
                  {group.group}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((name) => {
                    const staged = existingNamesInActive.has(
                      name.toLowerCase(),
                    );
                    return (
                      <button
                        key={`${group.group}-${name}`}
                        type="button"
                        disabled={saving}
                        aria-pressed={staged}
                        onClick={() => toggleQuickPick(name)}
                        className={`tactile-press inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors disabled:opacity-50 ${
                          staged
                            ? "border-forest bg-forest text-paper"
                            : "border-border bg-surface text-ink-muted hover:border-forest hover:text-forest"
                        }`}
                      >
                        {staged ? (
                          <Check size={10} weight="bold" aria-hidden="true" />
                        ) : (
                          <Plus size={10} weight="bold" aria-hidden="true" />
                        )}
                        <span>{name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-muted">
            <Sparkle size={12} weight="regular" aria-hidden="true" />
            <span>
              Start typing above to search any framework or language, or type custom tags for{" "}
              <strong className="font-medium text-ink">{activeLabel}</strong>.
            </span>
          </p>
        )}
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
        >
          <WarningCircle
            size={15}
            weight="regular"
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      ) : null}

      {/* Full Stack Overview Across All Populated Aspects */}
      {groupedSummary.length === 0 ? (
        <p className="mt-4 text-xs text-ink-muted">
          No technologies staged yet. Pick an aspect tab above and click quick picks or search to stage your stack, then save.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {groupedSummary.map((group) => (
            <div
              key={group.category}
              className="rounded-md border border-border bg-paper/70 p-3"
            >
              <button
                type="button"
                onClick={() => selectAspect(group.category)}
                className="text-left text-[11px] font-semibold uppercase tracking-[0.07em] text-ink-muted hover:text-forest"
              >
                {group.label}
              </button>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={itemKey(item)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${getTechCategoryChipClasses(item.category)}`}
                  >
                    <span>{item.name}</span>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => removeDraftItem(item)}
                      aria-label={`Remove ${item.name} from ${group.label}`}
                      className="rounded-full p-0.5 text-ink-muted hover:bg-danger-soft hover:text-danger disabled:opacity-40"
                    >
                      <X size={11} weight="bold" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {isDirty ? (
        <div className="mt-4 flex flex-col justify-between gap-2 rounded-2xl border border-primary/30 bg-primary-soft/65 px-4 py-3 sm:flex-row sm:items-center">
          <p className="text-xs font-semibold text-primary">
            {pendingChanges}{" "}
            {pendingChanges === 1 ? "unsaved change" : "unsaved changes"} staged
            across your stack.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDiscard}
              disabled={saving}
              className="tactile-press rounded-xl border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:border-primary/50 disabled:opacity-50"
            >
              Discard changes
            </button>
            <button
              type="button"
              onClick={() => void handleSaveStack()}
              disabled={saving}
              className="btn-primary tactile-press inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold disabled:opacity-50"
            >
              <FloppyDisk size={13} weight="bold" aria-hidden="true" />
              <span>{saving ? "Saving..." : "Save stack"}</span>
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
