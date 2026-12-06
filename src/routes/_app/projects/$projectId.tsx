import { useState } from "react";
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
import {
  ProjectSizeBadge,
  ProjectStatusBadge,
} from "@/components/projects/project-badges";
import { ProjectFormModal } from "@/components/projects/project-form-modal";
import { DeleteProjectDialog } from "@/components/projects/delete-project-dialog";
import { ProjectSiteIcon } from "@/components/projects/project-site-icon";
import { TechStackSection } from "@/components/projects/tech-stack-section";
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
    };
  },
  component: ProjectDetailPage,
});

function ProjectDetailPage() {
  const { project, categories, entries, services } = Route.useLoaderData();
  const navigate = useNavigate();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (!project) {
    return (
      <div className="mx-auto max-w-2xl surface-card rounded-2xl p-8 text-center">
        <h2 className="font-display text-xl font-bold text-ink">
          Project not found
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          This project may have been deleted or does not belong to your
          workspace.
        </p>
        <Link
          to="/projects"
          className="btn-primary tactile-press mt-5 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold"
        >
          <ArrowLeft size={15} weight="bold" aria-hidden="true" />
          <span>Back to projects</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft size={14} weight="regular" aria-hidden="true" />
          <span>All projects</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="tactile-press inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:border-primary hover:text-primary"
          >
            <PencilSimple size={14} weight="bold" aria-hidden="true" />
            <span>Edit project</span>
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="tactile-press inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-danger hover:border-danger/40 hover:bg-danger-soft"
          >
            <Trash size={14} weight="bold" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      <section className="surface-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center gap-2">
          <ProjectStatusBadge status={project.status} />
          <ProjectSizeBadge size={project.size} />
          {project.category ? (
            <span className="rounded-full border border-border bg-well px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
              {project.category}
            </span>
          ) : null}
        </div>

        <div className="mt-3.5 flex items-center gap-3.5">
          <ProjectSiteIcon
            url={project.liveUrl}
            name={project.name}
            size="lg"
          />
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {project.name}
          </h2>
        </div>

        {project.description ? (
          <p className="mt-2.5 max-w-[65ch] text-sm leading-relaxed text-ink-muted">
            {project.description}
          </p>
        ) : null}

        {project.liveUrl || project.repoUrl ? (
          <div className="mt-5 flex flex-wrap gap-3 border-t border-border pt-4">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="tactile-press inline-flex items-center gap-1.5 rounded-xl border border-border bg-well px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-primary hover:text-primary"
              >
                <ArrowSquareOut size={14} weight="bold" aria-hidden="true" />
                <span>Live site</span>
              </a>
            ) : null}
            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="tactile-press inline-flex items-center gap-1.5 rounded-xl border border-border bg-well px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-primary hover:text-primary"
              >
                <GitBranch size={14} weight="bold" aria-hidden="true" />
                <span>Repository</span>
              </a>
            ) : null}
          </div>
        ) : null}

        {project.notes ? (
          <div className="mt-5 border-t border-border pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
              Notes
            </h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">
              {project.notes}
            </p>
          </div>
        ) : null}
      </section>

      <TechStackSection project={project} />

      <StackSection project={project} entries={entries} services={services} />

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
