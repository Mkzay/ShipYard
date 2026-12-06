import { useMemo, useRef, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowSquareOut,
  GitBranch,
  PencilSimple,
  Trash,
} from "@phosphor-icons/react";
import { getProjectByIdFn, listProjectsFn } from "@/lib/projects.functions";
import { getProjectStackFn } from "@/lib/stack.functions";
import { describeDateCountdown } from "@/lib/dates.validation";
import { slugifyProjectName } from "@/lib/harbor-layers";
import { useContextualBack } from "@/lib/nav-history";
import {
  ProjectCategoryBadge,
  ProjectSizeBadge,
  ProjectStatusBadge,
} from "@/components/projects/project-badges";
import { ProjectFormModal } from "@/components/projects/project-form-modal";
import { DeleteProjectDialog } from "@/components/projects/delete-project-dialog";
import { ProjectSiteIcon } from "@/components/projects/project-site-icon";
import { ProjectUrlPreview } from "@/components/projects/project-url-preview";
import { TechStackSection } from "@/components/projects/tech-stack-section";
import { MiniShipTileIllustration } from "@/components/harbor/harbor-illustrations";
import { StackMap } from "@/components/stack/stack-map";
import { StackSection } from "@/components/stack/stack-section";

export const Route = createFileRoute("/_app/projects/$projectId")({
  loader: async ({ params }) => {
    const [project, listResult, stackResult] = await Promise.all([
      getProjectByIdFn({ data: { id: params.projectId } }),
      listProjectsFn(),
      getProjectStackFn({ data: { projectId: params.projectId } }),
    ]);
    return {
      project,
      categories: listResult.categories,
      entries: stackResult.entries,
      services: stackResult.services,
      serviceUsageCounts: stackResult.serviceUsageCounts,
      nextRenewal: stackResult.nextRenewal,
      todayLagos: stackResult.todayLagos,
      copySourceProjects: stackResult.copySourceProjects,
    };
  },
  component: ProjectDetailPage,
});

function ProjectDetailPage() {
  const {
    project,
    categories,
    entries,
    services,
    serviceUsageCounts,
    nextRenewal,
    todayLagos,
    copySourceProjects,
  } = Route.useLoaderData();
  const navigate = useNavigate();
  const { label: backLabel, goBack } = useContextualBack({
    to: "/projects",
    label: "Projects",
  });

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [externalEditEntryId, setExternalEditEntryId] = useState<string | null>(
    null,
  );
  const quickAddRef = useRef<HTMLDivElement | null>(null);

  const planSummary = useMemo(() => {
    let free = 0;
    let paid = 0;
    let unknown = 0;
    for (const entry of entries) {
      if (entry.plan === "free") free += 1;
      else if (entry.plan === "paid") paid += 1;
      else unknown += 1;
    }
    return { free, paid, unknown };
  }, [entries]);

  if (!project) {
    return (
      <div className="mx-auto max-w-2xl harbor-panel rounded-[20px] p-8 text-center">
        <h2 className="font-display text-2xl font-bold text-ink">
          Project not found
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          This project may have been deleted or does not belong to your
          workspace.
        </p>
        <Link
          to="/projects"
          className="btn-coral tactile-press mt-5 inline-flex items-center gap-1.5 rounded-[12px] px-5 py-2.5 text-sm font-semibold"
        >
          <ArrowLeft size={15} weight="bold" aria-hidden="true" />
          <span>Back to projects</span>
        </Link>
      </div>
    );
  }

  const projectSlug = slugifyProjectName(project.name);
  const nextCountdown = nextRenewal
    ? describeDateCountdown(nextRenewal.date, todayLagos)
    : null;

  function focusQuickAdd() {
    const el = quickAddRef.current;
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    const input = el.querySelector<HTMLInputElement>("input[type='text']");
    if (input) {
      window.setTimeout(() => input.focus(), 250);
    }
  }

  return (
    <div className="mx-auto max-w-[1160px] space-y-6">
      {/* Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft size={14} weight="regular" aria-hidden="true" />
          <span>{backLabel}</span>
        </button>

        <p className="font-mono text-xs text-ink-muted">
          projects / {projectSlug}
        </p>
      </div>

      {/* Header Row */}
      <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <ProjectStatusBadge status={project.status} />
            <ProjectSizeBadge size={project.size} />
            <ProjectCategoryBadge category={project.category} />
          </div>

          <div className="mt-3 flex items-center gap-3.5">
            <ProjectSiteIcon
              url={project.liveUrl}
              name={project.name}
              size="lg"
            />
            <h2 className="font-display text-4xl font-bold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[54px]">
              {project.name}
            </h2>
          </div>

          {project.description ? (
            <p className="mt-3 max-w-[60ch] text-base leading-[1.55] text-[var(--ink-2)]">
              {project.description}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-navy tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2.5 text-xs font-semibold"
            >
              <span>Open live site</span>
              <ArrowSquareOut size={14} weight="bold" aria-hidden="true" />
            </a>
          ) : null}
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-tertiary tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2.5 text-xs font-semibold"
            >
              <GitBranch size={14} weight="regular" aria-hidden="true" />
              <span>Repository</span>
            </a>
          ) : null}
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="btn-tertiary tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2.5 text-xs font-semibold"
          >
            <PencilSimple size={14} weight="regular" aria-hidden="true" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            aria-label="Delete project"
            className="tactile-press inline-flex items-center gap-1.5 rounded-[12px] border-[1.5px] border-border bg-surface px-3 py-2.5 text-xs font-semibold text-danger hover:border-danger/45 hover:bg-danger-soft"
          >
            <Trash size={14} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* 4-Column KPI Strip (Populated projects) */}
      {entries.length > 0 ? (
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="harbor-panel rounded-[20px] p-5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-ink-muted">
              Services
            </p>
            <p className="mt-2 font-display text-[40px] font-bold leading-none text-ink tabular-nums">
              {entries.length}
            </p>
          </div>

          <div className="harbor-panel rounded-[20px] p-5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-ink-muted">
              Plans
            </p>
            <p className="mt-2 font-display text-xl font-bold leading-snug text-ink">
              {planSummary.free} free · {planSummary.paid} paid ·{" "}
              {planSummary.unknown} unknown
            </p>
          </div>

          <Link
            to="/dates"
            className="harbor-panel harbor-panel-interactive rounded-[20px] p-5 block"
          >
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-ink-muted">
              Next renewal
            </p>
            {nextRenewal && nextCountdown ? (
              <p className="mt-2 font-display text-lg font-bold leading-snug text-ink">
                {nextRenewal.note}{" "}
                <span className="text-[var(--coral)]">
                  ({nextCountdown.label.toLowerCase()})
                </span>
              </p>
            ) : (
              <p className="mt-2 font-display text-lg font-bold text-ink-muted">
                No renewal tracked
              </p>
            )}
          </Link>

          <div className="min-h-[108px]">
            <MiniShipTileIllustration />
          </div>
        </section>
      ) : null}

      {/* Deployed Live URL Preview */}
      <ProjectUrlPreview
        url={project.liveUrl}
        name={project.name}
        variant="detail"
      />

      {/* Visual Interactive Stack Map (+ Empty Hull State) */}
      <StackMap
        projectId={project.id}
        projectName={project.name}
        entries={entries}
        serviceUsageCounts={serviceUsageCounts}
        copySourceProjects={copySourceProjects}
        onAddFirstLayer={focusQuickAdd}
        onEditEntry={(entry) => {
          setExternalEditEntryId(entry.id);
          const ledgerEl = document.getElementById("stack-ledger");
          ledgerEl?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />

      {/* Empty State 3 Quiet Dashed Summary Cards (NOTES / LINKS / RENEWALS) */}
      {entries.length === 0 ? (
        <section className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          <div className="rounded-[20px] border border-dashed border-border p-5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-ink-muted">
              Notes
            </p>
            <p className="mt-1.5 text-sm text-ink-muted">
              {project.notes ? project.notes : "No timebox or next step yet."}
            </p>
          </div>

          <div className="rounded-[20px] border border-dashed border-border p-5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-ink-muted">
              Links
            </p>
            <p className="mt-1.5 text-sm text-ink-muted">
              {project.liveUrl || project.repoUrl
                ? [
                    project.liveUrl ? "Live URL" : null,
                    project.repoUrl ? "Repository" : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")
                : "No live URL or repo added."}
            </p>
          </div>

          <div className="rounded-[20px] border border-dashed border-border p-5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-ink-muted">
              Renewals
            </p>
            <p className="mt-1.5 text-sm text-ink-muted">
              {nextRenewal && nextCountdown
                ? `${nextRenewal.note} (${nextCountdown.label})`
                : "Nothing to renew for this project."}
            </p>
          </div>
        </section>
      ) : project.notes ? (
        <section className="harbor-panel rounded-[20px] p-6">
          <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-ink-muted">
            Timeboxed notes &amp; scope
          </h3>
          <p className="mt-2 whitespace-pre-wrap border-l-[3px] border-l-[#F2B84B] pl-3.5 text-sm leading-relaxed text-ink">
            {project.notes}
          </p>
        </section>
      ) : null}

      {/* Technology & Frameworks Builder */}
      <TechStackSection project={project} />

      {/* Full Stack Ledger & Planned vs Actual Diff */}
      <StackSection
        project={project}
        entries={entries}
        services={services}
        externalEditEntryId={externalEditEntryId}
        onExternalEditHandled={() => setExternalEditEntryId(null)}
        quickAddRef={quickAddRef}
      />

      <ProjectFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        project={project}
        categories={categories}
      />

      <DeleteProjectDialog
        project={deleteOpen ? project : null}
        onClose={() => setDeleteOpen(false)}
        onDeleted={() => {
          void navigate({ to: "/projects" });
        }}
      />
    </div>
  );
}
