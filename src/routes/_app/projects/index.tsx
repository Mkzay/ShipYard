import { useEffect, useMemo, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowSquareOut,
  ArrowsLeftRight,
  CaretLeft,
  CaretRight,
  FolderSimple,
  GitBranch,
  MagnifyingGlass,
  PencilSimple,
  Plus,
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
import {
  ProjectSizeBadge,
  ProjectStatusBadge,
} from "@/components/projects/project-badges";
import { ProjectFormModal } from "@/components/projects/project-form-modal";
import { DeleteProjectDialog } from "@/components/projects/delete-project-dialog";
import { ProjectSiteIcon } from "@/components/projects/project-site-icon";
import { getTechStackCategoryLabel } from "@/lib/tech-stack";

interface ProjectsSearch {
  status?: ProjectStatus;
  new?: boolean;
  page?: number;
}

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
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-ink-muted tabular-nums">
            {projects.length} {projects.length === 1 ? "project" : "projects"}{" "}
            logged
          </p>
          <h2 className="mt-1 font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
            Projects
          </h2>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="tactile-press inline-flex items-center gap-1.5 self-start rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover sm:self-auto"
        >
          <Plus size={16} weight="regular" aria-hidden="true" />
          <span>New project</span>
        </button>
      </div>

      {/* Status filter pills + search/size controls */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3.5 lg:flex-row lg:items-center lg:justify-between">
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
            className={`tactile-press inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium ${
              !search.status
                ? "border-forest bg-forest text-paper"
                : "border-border bg-paper text-ink-muted hover:border-border-strong hover:text-ink"
            }`}
          >
            <span>All</span>
            <span className="tabular-nums opacity-80">{projects.length}</span>
          </button>

          {PROJECT_STATUSES.map((status) => {
            const active = search.status === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectStatus(status)}
                className={`tactile-press inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium ${
                  active
                    ? "border-forest bg-forest text-paper"
                    : "border-border bg-paper text-ink-muted hover:border-border-strong hover:text-ink"
                }`}
              >
                <span>{PROJECT_STATUS_LABELS[status]}</span>
                <span className="tabular-nums opacity-80">
                  {statusCounts[status]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <MagnifyingGlass
              size={15}
              weight="regular"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                resetPageParam();
              }}
              placeholder="Search name, tech, category..."
              aria-label="Search projects"
              className="w-full rounded-md border border-border-strong bg-paper py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-muted/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20 sm:w-56"
            />
          </div>

          <select
            value={sizeFilter}
            onChange={(e) => {
              setSizeFilter(e.target.value as ProjectSize | "all");
              resetPageParam();
            }}
            aria-label="Filter by size"
            className="rounded-md border border-border-strong bg-paper px-2.5 py-1.5 text-xs text-ink focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
          >
            <option value="all">All sizes</option>
            {PROJECT_SIZES.map((size) => (
              <option key={size} value={size}>
                {PROJECT_SIZE_LABELS[size]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Empty states or projects ledger */}
      {projects.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface p-10 text-center">
          <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-md bg-forest-soft text-forest">
            <FolderSimple size={20} weight="regular" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-serif text-xl font-medium text-ink">
            No projects logged yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
            Start with one live app or planned idea. You can attach services
            and stack layers in the next step.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={openCreateModal}
              className="tactile-press inline-flex items-center gap-1.5 rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover"
            >
              <Plus size={16} weight="regular" aria-hidden="true" />
              <span>Add your first project</span>
            </button>
            <Link
              to="/data"
              className="tactile-press inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-paper px-4 py-2 text-sm font-medium text-ink hover:border-ink"
            >
              <ArrowsLeftRight size={16} weight="regular" aria-hidden="true" />
              <span>Seed starter or import CSV</span>
            </Link>
          </div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface p-8 text-center">
          <p className="text-sm font-medium text-ink">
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
            className="tactile-press mt-3 rounded-md border border-border-strong bg-paper px-3.5 py-1.5 text-xs font-medium text-ink hover:border-ink"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <div className="hidden grid-cols-12 gap-3 border-b border-border bg-surface-muted/50 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted md:grid">
            <div className="col-span-5">Project</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Size & Category</div>
            <div className="col-span-1 text-right">Stack</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          <div className="divide-y divide-border">
            {pagination.items.map((project) => (
              <div
                key={project.id}
                className="grid grid-cols-1 gap-3 px-4 py-3.5 hover:bg-paper/60 md:grid-cols-12 md:items-center"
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
                          className="truncate text-sm font-semibold text-ink hover:text-forest hover:underline"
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
                            className="shrink-0 text-ink-muted hover:text-forest"
                          >
                            <ArrowSquareOut
                              size={14}
                              weight="regular"
                              aria-hidden="true"
                            />
                          </a>
                        ) : null}
                        {project.repoUrl ? (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            title={`Open ${project.name} repository`}
                            aria-label={`Open ${project.name} repository`}
                            className="shrink-0 text-ink-muted hover:text-forest"
                          >
                            <GitBranch
                              size={14}
                              weight="regular"
                              aria-hidden="true"
                            />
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
                              className="rounded-md border border-border bg-paper px-1.5 py-0.5 text-[10px] font-medium text-ink-muted"
                            >
                              {tech.name}
                            </span>
                          ))}
                          {project.techStack.length > 3 ? (
                            <span className="text-[10px] font-medium text-ink-muted">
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
                    {project.category ? (
                      <span className="max-w-full truncate rounded-full border border-border bg-paper px-2 py-0.5 text-[11px] text-ink-muted">
                        {project.category}
                      </span>
                    ) : null}
                  </div>
                  <div className="text-xs text-ink-muted tabular-nums md:col-span-1 md:text-right">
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
                    className="tactile-press inline-flex items-center gap-1 rounded-md border border-border bg-paper px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-border-strong hover:text-ink"
                  >
                    <PencilSimple size={13} weight="regular" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingProject(project)}
                    aria-label={`Delete ${project.name}`}
                    className="tactile-press inline-flex items-center rounded-md border border-border bg-paper p-1.5 text-ink-muted hover:border-danger/40 hover:bg-danger-soft hover:text-danger"
                  >
                    <Trash size={14} weight="regular" aria-hidden="true" />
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
          className="flex flex-col items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 sm:flex-row"
        >
          <p className="text-xs text-ink-muted tabular-nums">
            Showing {pagination.startIndex}–{pagination.endIndex} of{" "}
            {pagination.totalItems} projects
          </p>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              disabled={!pagination.hasPrev}
              onClick={() => goToPage(pagination.page - 1)}
              className="tactile-press inline-flex items-center gap-1 rounded-md border border-border bg-paper px-2.5 py-1.5 text-xs font-medium text-ink hover:border-border-strong disabled:opacity-45"
            >
              <CaretLeft size={13} weight="regular" aria-hidden="true" />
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
                  className={`tactile-press min-w-[32px] rounded-md border px-2 py-1.5 text-xs font-medium tabular-nums ${
                    active
                      ? "border-forest bg-forest text-paper"
                      : "border-border bg-paper text-ink-muted hover:border-border-strong hover:text-ink"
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
              className="tactile-press inline-flex items-center gap-1 rounded-md border border-border bg-paper px-2.5 py-1.5 text-xs font-medium text-ink hover:border-border-strong disabled:opacity-45"
            >
              <span>Next</span>
              <CaretRight size={13} weight="regular" aria-hidden="true" />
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
