import { useEffect, useId, useMemo, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Plus, WarningCircle, X } from "@phosphor-icons/react";
import {
  DEFAULT_PROJECT_CATEGORIES,
  PROJECT_SIZES,
  PROJECT_SIZE_LABELS,
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  type ProjectInput,
  type ProjectRecord,
  type ProjectSize,
  type ProjectStatus,
} from "@/lib/projects.validation";
import { createProjectFn, updateProjectFn } from "@/lib/projects.functions";
import { inspectFieldsForSecrets } from "@/lib/secret-guard";
import { ProjectSiteIcon } from "@/components/projects/project-site-icon";
import { ProjectUrlPreview } from "@/components/projects/project-url-preview";
import { CustomSelect } from "@/components/ui/custom-select";
import { PortalOverlay } from "@/components/ui/portal-overlay";

interface ProjectFormModalProps {
  open: boolean;
  onClose: () => void;
  project?: ProjectRecord | null;
  categories: string[];
  onSaved?: (project: ProjectRecord) => void;
}

const EMPTY_FORM: ProjectInput = {
  name: "",
  description: "",
  status: "idea",
  size: "medium",
  category: "",
  liveUrl: "",
  repoUrl: "",
  notes: "",
};

function toFormState(project?: ProjectRecord | null): ProjectInput {
  if (!project) return EMPTY_FORM;
  return {
    name: project.name,
    description: project.description,
    status: project.status,
    size: project.size,
    category: project.category,
    liveUrl: project.liveUrl ?? "",
    repoUrl: project.repoUrl ?? "",
    notes: project.notes,
  };
}

export function ProjectFormModal({
  open,
  onClose,
  project,
  categories,
  onSaved,
}: ProjectFormModalProps) {
  const router = useRouter();
  const createProject = useServerFn(createProjectFn);
  const updateProject = useServerFn(updateProjectFn);

  const baseId = useId();

  const [form, setForm] = useState<ProjectInput>(() => toFormState(project));
  const [debouncedLiveUrl, setDebouncedLiveUrl] = useState<string>(
    () => toFormState(project).liveUrl,
  );
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [categoryHighlight, setCategoryHighlight] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const mergedCategories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const cat of [...categories, ...DEFAULT_PROJECT_CATEGORIES]) {
      const cleaned = cat.trim();
      if (!cleaned) continue;
      const lower = cleaned.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      list.push(cleaned);
    }
    return list;
  }, [categories]);

  const filteredCategories = useMemo(() => {
    const needle = form.category.trim().toLowerCase();
    if (!needle) {
      return mergedCategories.slice(0, 14);
    }
    const prefix: string[] = [];
    const sub: string[] = [];
    for (const cat of mergedCategories) {
      const lower = cat.toLowerCase();
      if (lower.startsWith(needle)) prefix.push(cat);
      else if (lower.includes(needle)) sub.push(cat);
    }
    return [...prefix, ...sub].slice(0, 14);
  }, [form.category, mergedCategories]);

  const trimmedCategory = form.category.trim();
  const hasCustomCategoryOption =
    trimmedCategory.length > 0 &&
    !filteredCategories.some(
      (cat) => cat.toLowerCase() === trimmedCategory.toLowerCase(),
    );
  const totalCategoryOptions =
    filteredCategories.length + (hasCustomCategoryOption ? 1 : 0);

  useEffect(() => {
    setCategoryHighlight(0);
  }, [trimmedCategory, totalCategoryOptions]);

  useEffect(() => {
    if (open) {
      const next = toFormState(project);
      setForm(next);
      setDebouncedLiveUrl(next.liveUrl);
      setCategoryDropdownOpen(false);
      setError(null);
      setErrorField(null);
    }
  }, [open, project]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      setDebouncedLiveUrl(form.liveUrl);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [open, form.liveUrl]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (categoryDropdownOpen) {
          setCategoryDropdownOpen(false);
          return;
        }
        if (!submitting) {
          onClose();
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, submitting, categoryDropdownOpen, onClose]);

  if (!open) return null;

  const isEditing = Boolean(project);
  const secretCheck = inspectFieldsForSecrets({
    name: form.name,
    description: form.description,
    category: form.category,
    liveUrl: form.liveUrl,
    repoUrl: form.repoUrl,
    notes: form.notes,
  });
  const activeErrorField = secretCheck.blocked
    ? secretCheck.field
    : errorField;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setErrorField(null);

    setSubmitting(true);
    try {
      const result = project
        ? await updateProject({ data: { id: project.id, input: form } })
        : await createProject({ data: form });

      if (!result.ok) {
        setError(result.error);
        setErrorField(result.field ?? null);
        setSubmitting(false);
        return;
      }

      await router.invalidate({ sync: true });
      setSubmitting(false);
      onSaved?.(result.project);
      onClose();
    } catch {
      setError("Unable to save project right now. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <PortalOverlay open={open} onClose={onClose} dismissDisabled={submitting}>
    <div
      className="fixed inset-0 flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${baseId}-title`}
    >
      <div
        className="fixed inset-0 bg-ink/35 backdrop-blur-[1px]"
        onClick={() => {
          if (!submitting) onClose();
        }}
        aria-hidden="true"
      />

      <div className="surface-popover relative z-10 max-h-[90dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2
            id={`${baseId}-title`}
            className="font-display text-xl font-bold tracking-tight text-ink"
          >
            {isEditing ? `Edit ${project?.name}` : "New project"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-xl p-1.5 text-ink-muted hover:bg-well hover:text-ink"
          >
            <X size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${baseId}-name`} className="text-sm font-semibold text-ink">
              Project name
            </label>
            <input
              id={`${baseId}-name`}
              type="text"
              required
              autoFocus
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. WishCanvas, HoardIt, EidRecap"
              className={`w-full rounded-xl border bg-well/60 px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:bg-surface focus:outline-none focus:ring-2 ${
                activeErrorField === "name"
                  ? "border-danger focus:ring-danger/20"
                  : "border-border-strong focus:border-primary focus:ring-primary/20"
              }`}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${baseId}-description`}
              className="text-sm font-semibold text-ink"
            >
              One-line description
            </label>
            <input
              id={`${baseId}-description`}
              type="text"
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="What does this project do in one sentence?"
              className={`w-full rounded-xl border bg-well/60 px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:bg-surface focus:outline-none focus:ring-2 ${
                activeErrorField === "description"
                  ? "border-danger focus:ring-danger/20"
                  : "border-border-strong focus:border-primary focus:ring-primary/20"
              }`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${baseId}-status`}
                className="text-sm font-semibold text-ink"
              >
                Status
              </label>
              <CustomSelect
                id={`${baseId}-status`}
                value={form.status}
                onChange={(val) =>
                  setForm((f) => ({ ...f, status: val as ProjectStatus }))
                }
                options={PROJECT_STATUSES.map((status) => ({
                  value: status,
                  label: PROJECT_STATUS_LABELS[status],
                  dotClass:
                    status === "live"
                      ? "bg-live"
                      : status === "building"
                        ? "bg-primary"
                        : status === "paused"
                          ? "bg-citrus"
                          : "bg-ink-muted/70",
                }))}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${baseId}-size`}
                className="text-sm font-semibold text-ink"
              >
                Size
              </label>
              <CustomSelect
                id={`${baseId}-size`}
                value={form.size}
                onChange={(val) =>
                  setForm((f) => ({ ...f, size: val as ProjectSize }))
                }
                options={PROJECT_SIZES.map((size) => ({
                  value: size,
                  label: PROJECT_SIZE_LABELS[size],
                }))}
              />
            </div>

            <div className="relative flex flex-col gap-1.5">
              <label
                htmlFor={`${baseId}-category`}
                className="text-sm font-medium text-ink"
              >
                Category
              </label>
              <input
                id={`${baseId}-category`}
                type="text"
                autoComplete="off"
                role="combobox"
                aria-expanded={categoryDropdownOpen && totalCategoryOptions > 0}
                aria-autocomplete="list"
                value={form.category}
                onFocus={() => setCategoryDropdownOpen(true)}
                onBlur={() => setCategoryDropdownOpen(false)}
                onChange={(e) => {
                  setForm((f) => ({ ...f, category: e.target.value }));
                  setCategoryDropdownOpen(true);
                }}
                onKeyDown={(e) => {
                  if (!categoryDropdownOpen || totalCategoryOptions === 0) {
                    return;
                  }
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setCategoryHighlight(
                      (prev) => (prev + 1) % totalCategoryOptions,
                    );
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setCategoryHighlight(
                      (prev) =>
                        (prev - 1 + totalCategoryOptions) % totalCategoryOptions,
                    );
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    if (categoryHighlight < filteredCategories.length) {
                      const picked = filteredCategories[categoryHighlight];
                      if (picked) {
                        setForm((f) => ({ ...f, category: picked }));
                      }
                    } else if (hasCustomCategoryOption) {
                      setForm((f) => ({ ...f, category: trimmedCategory }));
                    }
                    setCategoryDropdownOpen(false);
                  }
                }}
                placeholder="Type to pick or create custom..."
                className={`w-full rounded-md border bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 ${
                  activeErrorField === "category"
                    ? "border-danger focus:ring-danger/20"
                    : "border-border-strong focus:border-forest focus:ring-forest/20"
                }`}
              />
              {categoryDropdownOpen && totalCategoryOptions > 0 ? (
                <div
                  role="listbox"
                  aria-label="Project category suggestions"
                  className="absolute left-0 right-0 top-full z-30 mt-1 max-h-52 overflow-y-auto rounded-md border border-border-strong bg-surface p-1 shadow-[0_14px_32px_-12px_rgba(13,13,11,0.22)]"
                >
                  {filteredCategories.map((cat, idx) => {
                    const active = idx === categoryHighlight;
                    const selected =
                      trimmedCategory.toLowerCase() === cat.toLowerCase();
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseEnter={() => setCategoryHighlight(idx)}
                        onClick={() => {
                          setForm((f) => ({ ...f, category: cat }));
                          setCategoryDropdownOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded px-2.5 py-1.5 text-left text-xs ${
                          active
                            ? "bg-forest-soft text-forest"
                            : "text-ink hover:bg-paper"
                        }`}
                      >
                        <span className="font-medium">{cat}</span>
                        {selected ? (
                          <Check size={12} weight="bold" aria-hidden="true" />
                        ) : null}
                      </button>
                    );
                  })}

                  {hasCustomCategoryOption ? (
                    <button
                      type="button"
                      role="option"
                      aria-selected={
                        categoryHighlight === filteredCategories.length
                      }
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() =>
                        setCategoryHighlight(filteredCategories.length)
                      }
                      onClick={() => {
                        setForm((f) => ({ ...f, category: trimmedCategory }));
                        setCategoryDropdownOpen(false);
                      }}
                      className={`flex w-full items-center gap-1.5 rounded px-2.5 py-1.5 text-left text-xs ${
                        categoryHighlight === filteredCategories.length
                          ? "bg-forest-soft text-forest"
                          : "text-ink hover:bg-paper"
                      }`}
                    >
                      <Plus size={12} weight="bold" aria-hidden="true" />
                      <span>
                        Use custom category{" "}
                        <strong className="font-semibold">
                          &ldquo;{trimmedCategory}&rdquo;
                        </strong>
                      </span>
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${baseId}-liveUrl`}
                className="text-sm font-medium text-ink"
              >
                Live URL
              </label>
              <div className="flex items-center gap-2">
                <ProjectSiteIcon
                  url={form.liveUrl}
                  name={form.name || "Project"}
                  size="md"
                />
                <input
                  id={`${baseId}-liveUrl`}
                  type="url"
                  value={form.liveUrl}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, liveUrl: e.target.value }))
                  }
                  placeholder="https://wishcanvas.app"
                  className={`w-full rounded-md border bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 ${
                    activeErrorField === "liveUrl"
                      ? "border-danger focus:ring-danger/20"
                      : "border-border-strong focus:border-forest focus:ring-forest/20"
                  }`}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${baseId}-repoUrl`}
                className="text-sm font-medium text-ink"
              >
                Repo URL
              </label>
              <input
                id={`${baseId}-repoUrl`}
                type="url"
                value={form.repoUrl}
                onChange={(e) =>
                  setForm((f) => ({ ...f, repoUrl: e.target.value }))
                }
                placeholder="https://github.com/..."
                className={`w-full rounded-md border bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 ${
                  activeErrorField === "repoUrl"
                    ? "border-danger focus:ring-danger/20"
                    : "border-border-strong focus:border-forest focus:ring-forest/20"
                }`}
              />
            </div>
          </div>

          <ProjectUrlPreview
            url={debouncedLiveUrl}
            name={form.name.trim() || "Project"}
            variant="compact"
          />

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor={`${baseId}-notes`}
                className="text-sm font-medium text-ink"
              >
                Notes
              </label>
              <span className="text-[11px] text-ink-muted">
                No API keys or credentials
              </span>
            </div>
            <textarea
              id={`${baseId}-notes`}
              rows={3}
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Deployment quirks, free-tier limits, or context..."
              className={`w-full rounded-md border bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 ${
                activeErrorField === "notes"
                  ? "border-danger focus:ring-danger/20"
                  : "border-border-strong focus:border-forest focus:ring-forest/20"
              }`}
            />
          </div>

          {secretCheck.blocked || error ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs leading-relaxed text-danger"
            >
              <WarningCircle
                size={16}
                weight="regular"
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <span>{secretCheck.blocked ? secretCheck.reason : error}</span>
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="tactile-press rounded-xl border border-border-strong bg-well px-4 py-2 text-sm font-semibold text-ink hover:border-primary/50 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || secretCheck.blocked}
              className="btn-primary tactile-press rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60"
            >
              {submitting
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Create project"}
            </button>
          </div>
        </form>
      </div>
    </div>
    </PortalOverlay>
  );
}
