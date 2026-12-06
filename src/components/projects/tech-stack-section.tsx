import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Code, Plus, WarningCircle, X } from "@phosphor-icons/react";
import type { ProjectRecord } from "@/lib/projects.validation";
import { updateProjectTechStackFn } from "@/lib/projects.functions";
import {
  TECH_STACK_CATEGORIES,
  TECH_STACK_CATEGORY_LABELS,
  TECH_STACK_SUGGESTIONS,
  groupTechStackByCategory,
  validateTechStack,
  type TechStackCategory,
  type TechStackItem,
} from "@/lib/tech-stack";

interface TechStackSectionProps {
  project: ProjectRecord;
}

export function TechStackSection({ project }: TechStackSectionProps) {
  const router = useRouter();
  const updateTechStack = useServerFn(updateProjectTechStackFn);

  const [selectedCategory, setSelectedCategory] =
    useState<TechStackCategory>("frontend");
  const [inputValue, setInputValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const grouped = groupTechStackByCategory(project.techStack);
  const existingInLayer = new Set(
    project.techStack
      .filter((item) => item.category === selectedCategory)
      .map((item) => item.name.toLowerCase()),
  );
  const availableSuggestions = TECH_STACK_SUGGESTIONS[selectedCategory].filter(
    (suggestion) => !existingInLayer.has(suggestion.toLowerCase()),
  );

  async function saveNextStack(nextItems: TechStackItem[]) {
    setError(null);
    const localValidation = validateTechStack(nextItems);
    if (!localValidation.ok) {
      setError(localValidation.error);
      return false;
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
        return false;
      }
      await router.invalidate();
      return true;
    } catch {
      setError("Could not update project tech stack.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleAddNames(rawNames: string[]) {
    const cleaned = rawNames.map((n) => n.trim()).filter(Boolean);
    if (cleaned.length === 0) return;

    const additions: TechStackItem[] = cleaned.map((name) => ({
      name,
      category: selectedCategory,
    }));

    const ok = await saveNextStack([...project.techStack, ...additions]);
    if (ok) {
      setInputValue("");
    }
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parts = inputValue
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    await handleAddNames(parts);
  }

  async function handleRemove(target: TechStackItem) {
    const next = project.techStack.filter(
      (item) =>
        !(
          item.category === target.category &&
          item.name.toLowerCase() === target.name.toLowerCase()
        ),
    );
    await saveNextStack(next);
  }

  return (
    <section className="rounded-lg border border-border bg-surface p-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h3 className="inline-flex items-center gap-2 font-serif text-lg font-medium text-ink">
            <Code size={18} weight="regular" className="text-forest" aria-hidden="true" />
            <span>Technology &amp; frameworks</span>
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            Languages, frameworks, databases, and runtimes by layer — separate from billing/provider dependencies.
          </p>
        </div>
        <span className="text-xs font-medium text-ink-muted tabular-nums">
          {project.techStack.length}{" "}
          {project.techStack.length === 1 ? "tech logged" : "techs logged"}
        </span>
      </div>

      {/* Add form */}
      <form
        onSubmit={handleFormSubmit}
        className="mt-4 flex flex-col gap-2 rounded-md border border-border bg-paper p-3 sm:flex-row sm:items-center"
      >
        <select
          aria-label="Technology layer"
          value={selectedCategory}
          onChange={(e) =>
            setSelectedCategory(e.target.value as TechStackCategory)
          }
          disabled={saving}
          className="rounded-md border border-border-strong bg-surface px-3 py-2 text-xs font-medium text-ink focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
        >
          {TECH_STACK_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {TECH_STACK_CATEGORY_LABELS[category]}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (error) setError(null);
          }}
          disabled={saving}
          placeholder={`Add ${TECH_STACK_CATEGORY_LABELS[selectedCategory].toLowerCase()} (comma-separated, e.g. React, Next.js)`}
          aria-label="Technology name"
          className="min-w-0 flex-1 rounded-md border border-border-strong bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-muted/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
        />

        <button
          type="submit"
          disabled={saving || !inputValue.trim()}
          className="tactile-press inline-flex items-center justify-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-medium text-paper hover:bg-forest-hover disabled:opacity-50"
        >
          <Plus size={14} weight="regular" aria-hidden="true" />
          <span>{saving ? "Saving..." : "Add tech"}</span>
        </button>
      </form>

      {availableSuggestions.length > 0 ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-ink-muted">
            Quick picks:
          </span>
          {availableSuggestions.slice(0, 8).map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={saving}
              onClick={() => void handleAddNames([suggestion])}
              className="tactile-press inline-flex items-center gap-1 rounded-full border border-border bg-paper px-2.5 py-0.5 text-[11px] font-medium text-ink-muted hover:border-forest hover:text-forest disabled:opacity-50"
            >
              <Plus size={10} weight="bold" aria-hidden="true" />
              <span>{suggestion}</span>
            </button>
          ))}
        </div>
      ) : null}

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

      {/* Grouped tags */}
      {grouped.length === 0 ? (
        <p className="mt-4 text-xs text-ink-muted">
          No frameworks or languages tagged yet. Pick a layer above or click a quick pick to map what this build runs on.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {grouped.map((group) => (
            <div
              key={group.category}
              className="rounded-md border border-border bg-paper/70 p-3"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-ink-muted">
                {group.label}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={`${item.category}-${item.name}`}
                    className="inline-flex items-center gap-1 rounded-full border border-border-strong bg-surface px-2.5 py-0.5 text-xs font-medium text-ink"
                  >
                    <span>{item.name}</span>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleRemove(item)}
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
    </section>
  );
}
