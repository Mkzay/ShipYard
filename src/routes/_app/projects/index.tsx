import { useEffect, useMemo, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowSquareOut,
  ArrowsLeftRight,
  CaretLeft,
  CaretRight,
  FolderSimple,
  GitBranch,
  PencilSimple,
  Plus,
  Rows,
  SquaresFour,
  Trash,
} from "@phosphor-icons/react";
import { listProjectsFn } from "@/lib/projects.functions";
import {
  DEFAULT_PROJECTS_PAGE_SIZE,
  paginateItems,
} from "@/lib/pagination";
import {
  PROJECT_SIZES,
  PROJECT_SIZE_LABELS,
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  type ProjectRecord,
  type ProjectSize,
  type ProjectStatus,
} from "@/lib/projects.validation";
import { getTechStackCategoryLabel } from "@/lib/tech-stack";
import {
  PROJECT_STATUS_BADGE_MAP,
  getTechCategoryChipClasses,
} from "@/lib/harbor-badges";
import {
  ProjectCategoryBadge,
  ProjectSizeBadge,
  ProjectStatusBadge,
} from "@/components/projects/project-badges";
import { ProjectFormModal } from "@/components/projects/project-form-modal";
import { DeleteProjectDialog } from "@/components/projects/delete-project-dialog";
import { ProjectSiteIcon } from "@/components/projects/project-site-icon";
import { CustomSelect } from "@/components/ui/custom-select";
import { SearchInput } from "@/components/ui/search-input";
import { SegmentedControl } from "@/components/ui/segmented-control";

interface ProjectsSearch {
  status?: ProjectStatus;
  new?: boolean;
  page?: number;
}

type ProjectsViewMode = "cards" | "ledger";

export const Route = createFileRoute("/_app/projects/")({
  validateSearch: (search: Record<string, unknown>): ProjectsSearch => {
    const rawStatus = search.status;
    const status =
      typeof rawStatus === "string" &&
      (PROJECT_STATUSES as readonly string[]).includes(rawStatus)
        ? (rawStatus as ProjectStatus)
        : undefined;
    const openNew = search.new === true || search.new === "true";

    const rawPage = search.page;
    let parsedPage: number | undefined;
    if (typeof rawPage === "number" && Number.isInteger(rawPage) && rawPage >= 2) {
      parsedPage = rawPage;
    } else if (typeof rawPage === "string" && /^\d+$/.test(rawPage)) {
      const n = Number.parseInt(rawPage, 10);
      if (n >= 2) parsedPage = n;
    }

    return {
      status,
      new: openNew ? true : undefined,
      page: parsedPage,
    };
  },
  loader: () => listProjectsFn(),
  component: ProjectsPage,
});

function ProjectsPage() {
  const { projects, categories } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  const [query, setQuery] = useState("");
  const [sizeFilter, setSizeFilter] = useState<ProjectSize | "all">("all");
  const [viewMode, setViewMode] = useState<ProjectsViewMode>("cards");
  const [modalOpen, setModalOpen] = useState(Boolean(search.new));
  const [editingProject, setEditingProject] = useState<ProjectRecord | null>(
    null,
  );
  const [deletingProject, setDeletingProject] = useState<ProjectRecord | null>(
    null,
  );

  useEffect(() => {
    if (search.new) {
      setEditingProject(null);
      setModalOpen(true);
    }
  }, [search.new]);

  const statusCounts = useMemo(() => {
    const counts: Record<ProjectStatus, number> = {
      idea: 0,
      building: 0,
      live: 0,
      paused: 0,
      done: 0,
    };
    for (const project of projects) {
      counts[project.status] += 1;
    }
    return counts;
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return projects.filter((project) => {
      if (search.status && project.status !== search.status) return false;
      if (sizeFilter !== "all" && project.size !== sizeFilter) return false;
      if (!needle) return true;
      return (
        project.name.toLowerCase().includes(needle) ||
        project.description.toLowerCase().includes(needle) ||
        project.category.toLowerCase().includes(needle) ||
        project.notes.toLowerCase().includes(needle) ||
        project.techStack.some(
          (tech) =>
            tech.name.toLowerCase().includes(needle) ||
            tech.category.toLowerCase().includes(needle) ||
            getTechStackCategoryLabel(tech.category)
              .toLowerCase()
              .includes(needle),
        )
      );
    });
  }, [projects, search.status, sizeFilter, query]);

  const pagination = useMemo(
    () =>
      paginateItems(
        filteredProjects,
        search.page ?? 1,
        DEFAULT_PROJECTS_PAGE_SIZE,
      ),
    [filteredProjects, search.page],
  );

  function goToPage(nextPage: number) {
    void navigate({
      search: (prev) => ({
        ...prev,
        page: nextPage > 1 ? nextPage : undefined,
        new: undefined,
      }),
    });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function resetPageParam() {
    if (search.page !== undefined) {
      void navigate({
        search: (prev) => ({
          ...prev,
          page: undefined,
        }),
        replace: true,
      });
    }
  }

  function selectStatus(status?: ProjectStatus) {
    void navigate({
      search: (prev) => ({
        ...prev,
        status,
        page: undefined,
        new: undefined,
      }),
    });
  }

  function openCreateModal() {
    setEditingProject(null);
    setModalOpen(true);
  }

  function closeFormModal() {
    setModalOpen(false);
    setEditingProject(null);
    if (search.new) {
      void navigate({
        search: (prev) => ({
          ...prev,
          new: undefined,
        }),
        replace: true,
      });
    }
  }

  function resetFilters() {
    setQuery("");
    setSizeFilter("all");
    selectStatus(undefined);
  }

  return (
    <div className="mx-auto max-w-[1180px] space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-medium text-ink-muted tabular-nums">
            {projects.length} {projects.length === 1 ? "project" : "projects"}{" "}
            logged
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Projects
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SegmentedControl
            ariaLabel="Project layout view"
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: "cards", label: "Visual Cards", icon: SquaresFour },
              { value: "ledger", label: "Ledger", icon: Rows },
            ]}
          />
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-coral tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2 text-xs font-semibold sm:text-sm"
          >
            <Plus size={15} weight="bold" aria-hidden="true" />
            <span>New project</span>
          </button>
        </div>
      </div>

      {/* Status filter pills + search/size controls */}
      <div className="harbor-panel flex flex-col gap-3 rounded-[20px] p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter projects by status"
          className="flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!search.status}
            onClick={() => selectStatus(undefined)}
            className={`tactile-press inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
              !search.status
                ? "btn-primary border-transparent"
                : "border-border bg-well text-ink-muted hover:border-border-strong hover:text-ink"
            }`}
          >
            <span>All</span>
            <span className="font-mono tabular-nums opacity-80">{projects.length}</span>
          </button>

          {PROJECT_STATUSES.map((status) => {
            const active = search.status === status;
            const meta = PROJECT_STATUS_BADGE_MAP[status];
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectStatus(status)}
                className={`tactile-press inline-flex items-center gap-1.5 rounded-[10px] border px-2.5 py-1.5 text-xs font-semibold ${
                  active
                    ? "bg-[var(--navy)] border-transparent text-[#FFFDF8]"
                    : "border-border bg-well text-ink-muted hover:border-border-strong hover:text-ink"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${status === "idea" ? "border-2 bg-transparent" : ""}`}
                  style={
                    status === "idea"
                      ? { borderColor: meta.dotColor }
                      : { backgroundColor: meta.dotColor }
                  }
                  aria-hidden="true"
                />
                <span>{PROJECT_STATUS_LABELS[status]}</span>
                <span className="font-mono tabular-nums opacity-80">
                  {statusCounts[status]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <SearchInput
            value={query}
            onChange={(val) => {
              setQuery(val);
              resetPageParam();
            }}
            placeholder="Search name, tech, category..."
            ariaLabel="Search projects"
            className="sm:w-60"
          />

          <CustomSelect
            size="sm"
            ariaLabel="Filter by size"
            value={sizeFilter}
            onChange={(val) => {
              setSizeFilter(val as ProjectSize | "all");
              resetPageParam();
            }}
            className="sm:w-36"
            options={[
              { value: "all", label: "All sizes" },
              ...PROJECT_SIZES.map((size) => ({
                value: size,
                label: PROJECT_SIZE_LABELS[size],
              })),
            ]}
          />
        </div>
      </div>

      {/* Empty states or projects */}
      {projects.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <FolderSimple size={22} weight="bold" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-ink">
            No projects logged yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
            Start with one live app or planned idea. You can attach services
            and technologies in the next step.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={openCreateModal}
              className="btn-coral tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2 text-sm font-semibold"
            >
              <Plus size={16} weight="bold" aria-hidden="true" />
              <span>Add your first project</span>
            </button>
            <Link
              to="/settings"
              search={{ tab: "data" }}
              className="tactile-press inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-well px-4 py-2 text-sm font-semibold text-ink hover:border-primary/60"
            >
              <ArrowsLeftRight size={16} weight="bold" aria-hidden="true" />
              <span>Import from Notion CSV</span>
            </Link>
          </div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="surface-card rounded-2xl p-8 text-center">
          <p className="text-sm font-bold text-ink">
            No projects match your current filters
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-ink-muted">
            {query.trim()
              ? `No entries matched "${query.trim()}" with the selected filters.`
              : "No projects match the selected status and size filters."}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="tactile-press mt-3 rounded-xl border border-border-strong bg-well px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-primary"
          >
            Reset filters
          </button>
        </div>
      ) : viewMode === "cards" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {pagination.items.map((project) => (
            <article
              key={project.id}
              className="harbor-panel harbor-panel-interactive flex flex-col justify-between gap-4 rounded-[20px] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <ProjectSiteIcon
                      url={project.liveUrl}
                      name={project.name}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Link
                          to="/projects/$projectId"
                          params={{ projectId: project.id }}
                          className="truncate font-display text-base font-bold text-ink hover:text-primary hover:underline"
                        >
                          {project.name}
                        </Link>
                        {project.liveUrl ? (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            title={`Open ${project.name} live URL`}
                            aria-label={`Open ${project.name} live site`}
                            className="shrink-0 text-ink-muted hover:text-primary"
                          >
                            <ArrowSquareOut size={14} weight="bold" aria-hidden="true" />
                          </a>
                        ) : null}
                        {project.repoUrl ? (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            title={`Open ${project.name} repository`}
                            aria-label={`Open ${project.name} repository`}
                            className="shrink-0 text-ink-muted hover:text-primary"
                          >
                            <GitBranch size={14} weight="bold" aria-hidden="true" />
                          </a>
                        ) : null}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <ProjectStatusBadge status={project.status} />
                        <ProjectSizeBadge size={project.size} />
                        <ProjectCategoryBadge category={project.category} />
                      </div>
                    </div>
                  </div>
                </div>

                {project.description ? (
                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                    {project.description}
                  </p>
                ) : null}

                {project.techStack.length > 0 ? (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {project.techStack.slice(0, 5).map((tech) => (
                      <span
                        key={`${tech.category}-${tech.name}`}
                        className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${getTechCategoryChipClasses(tech.category)}`}
                      >
                        {tech.name}
                      </span>
                    ))}
                    {project.techStack.length > 5 ? (
                      <span className="font-mono text-[11px] font-semibold text-ink-muted">
                        +{project.techStack.length - 5} more
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                <Link
                  to="/projects/$projectId"
                  params={{ projectId: project.id }}
                  className="font-mono text-xs font-semibold text-primary hover:underline tabular-nums"
                >
                  {project.stackCount}{" "}
                  {project.stackCount === 1 ? "service layer" : "service layers"}
                </Link>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProject(project);
                      setModalOpen(true);
                    }}
                    aria-label={`Edit ${project.name}`}
                    className="tactile-press inline-flex items-center gap-1 rounded-xl border border-border bg-well px-2.5 py-1.5 text-xs font-semibold text-ink-muted hover:border-primary/50 hover:text-primary"
                  >
                    <PencilSimple size={13} weight="bold" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingProject(project)}
                    aria-label={`Delete ${project.name}`}
                    className="tactile-press inline-flex items-center rounded-xl border border-border bg-well p-1.5 text-ink-muted hover:border-danger/40 hover:bg-danger-soft hover:text-danger"
                  >
                    <Trash size={14} weight="bold" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="surface-card overflow-hidden rounded-2xl">
          <div className="hidden grid-cols-12 gap-3 border-b border-border bg-well/80 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.08em] text-ink-muted md:grid">
            <div className="col-span-5">Project</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Size &amp; Category</div>
            <div className="col-span-1 text-right">Stack</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          <div className="divide-y divide-border">
            {pagination.items.map((project) => (
              <div
                key={project.id}
                className="grid grid-cols-1 gap-3 px-4 py-3.5 transition-colors hover:bg-well/50 md:grid-cols-12 md:items-center"
              >
                <div className="min-w-0 md:col-span-5">
                  <div className="flex items-start gap-2.5">
                    <ProjectSiteIcon
                      url={project.liveUrl}
                      name={project.name}
                      size="md"
                      className="mt-0.5"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Link
                          to="/projects/$projectId"
                          params={{ projectId: project.id }}
                          className="truncate text-sm font-bold text-ink hover:text-primary hover:underline"
                        >
                          {project.name}
                        </Link>
                        {project.liveUrl ? (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            title={`Open ${project.name} live URL`}
                            aria-label={`Open ${project.name} live site`}
                            className="shrink-0 text-ink-muted hover:text-primary"
                          >
                            <ArrowSquareOut size={14} weight="bold" aria-hidden="true" />
                          </a>
                        ) : null}
                        {project.repoUrl ? (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            title={`Open ${project.name} repository`}
                            aria-label={`Open ${project.name} repository`}
                            className="shrink-0 text-ink-muted hover:text-primary"
                          >
                            <GitBranch size={14} weight="bold" aria-hidden="true" />
                          </a>
                        ) : null}
                      </div>
                      {project.description ? (
                        <p className="mt-0.5 truncate text-xs text-ink-muted">
                          {project.description}
                        </p>
                      ) : null}
                      {project.techStack.length > 0 ? (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1">
                          {project.techStack.slice(0, 3).map((tech) => (
                            <span
                              key={`${tech.category}-${tech.name}`}
                              className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${getTechCategoryChipClasses(tech.category)}`}
                            >
                              {tech.name}
                            </span>
                          ))}
                          {project.techStack.length > 3 ? (
                            <span className="font-mono text-[10px] font-semibold text-ink-muted">
                              +{project.techStack.length - 3} more
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 md:col-span-2">
                  <ProjectStatusBadge status={project.status} />
                  <span className="md:hidden">
                    <ProjectSizeBadge size={project.size} />
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-3 md:grid md:grid-cols-3 md:items-center">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5 md:col-span-2">
                    <span className="hidden md:inline-flex">
                      <ProjectSizeBadge size={project.size} />
                    </span>
                    <ProjectCategoryBadge category={project.category} />
                  </div>
                  <div className="font-mono text-xs font-medium text-ink-muted tabular-nums md:col-span-1 md:text-right">
                    {project.stackCount}{" "}
                    {project.stackCount === 1 ? "layer" : "layers"}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 md:col-span-2 md:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProject(project);
                      setModalOpen(true);
                    }}
                    aria-label={`Edit ${project.name}`}
                    className="tactile-press inline-flex items-center gap-1 rounded-xl border border-border bg-well px-2.5 py-1.5 text-xs font-semibold text-ink-muted hover:border-primary/50 hover:text-primary"
                  >
                    <PencilSimple size={13} weight="bold" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingProject(project)}
                    aria-label={`Delete ${project.name}`}
                    className="tactile-press inline-flex items-center rounded-xl border border-border bg-well p-1.5 text-ink-muted hover:border-danger/40 hover:bg-danger-soft hover:text-danger"
                  >
                    <Trash size={14} weight="bold" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {filteredProjects.length > 0 && pagination.totalPages > 1 ? (
        <nav
          aria-label="Projects pagination"
          className="surface-card flex flex-col items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:flex-row"
        >
          <p className="font-mono text-xs text-ink-muted tabular-nums">
            Showing {pagination.startIndex}–{pagination.endIndex} of{" "}
            {pagination.totalItems} projects
          </p>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              disabled={!pagination.hasPrev}
              onClick={() => goToPage(pagination.page - 1)}
              className="tactile-press inline-flex items-center gap-1 rounded-xl border border-border bg-well px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-primary/50 disabled:opacity-45"
            >
              <CaretLeft size={13} weight="bold" aria-hidden="true" />
              <span>Previous</span>
            </button>

            {Array.from(
              { length: pagination.totalPages },
              (_, idx) => idx + 1,
            ).map((pageNumber) => {
              const active = pageNumber === pagination.page;
              return (
                <button
                  key={pageNumber}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => goToPage(pageNumber)}
                  className={`tactile-press min-w-[32px] rounded-xl border px-2 py-1.5 font-mono text-xs font-semibold tabular-nums ${
                    active
                      ? "btn-primary border-transparent"
                      : "border-border bg-well text-ink-muted hover:border-border-strong hover:text-ink"
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button
              type="button"
              disabled={!pagination.hasNext}
              onClick={() => goToPage(pagination.page + 1)}
              className="tactile-press inline-flex items-center gap-1 rounded-xl border border-border bg-well px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-primary/50 disabled:opacity-45"
            >
              <span>Next</span>
              <CaretRight size={13} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </nav>
      ) : null}

      <ProjectFormModal
        open={modalOpen}
        onClose={closeFormModal}
        project={editingProject}
        categories={categories}
      />

      <DeleteProjectDialog
        project={deletingProject}
        onClose={() => setDeletingProject(null)}
      />
    </div>
  );
}
