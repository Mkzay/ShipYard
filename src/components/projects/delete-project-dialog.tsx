import { useEffect, useId, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { WarningCircle, X } from "@phosphor-icons/react";
import { deleteProjectFn } from "@/lib/projects.functions";
import type { ProjectRecord } from "@/lib/projects.validation";
import { PortalOverlay } from "@/components/ui/portal-overlay";

interface DeleteProjectDialogProps {
  project: ProjectRecord | null;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DeleteProjectDialog({
  project,
  onClose,
  onDeleted,
}: DeleteProjectDialogProps) {
  const router = useRouter();
  const deleteProject = useServerFn(deleteProjectFn);
  const titleId = useId();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (project) {
      setError(null);
      setDeleting(false);
    }
  }, [project]);

  useEffect(() => {
    if (!project) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !deleting) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, deleting, onClose]);

  if (!project) return null;

  async function handleConfirm() {
    if (!project) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await deleteProject({ data: { id: project.id } });
      if (!res.ok) {
        setError(res.error);
        setDeleting(false);
        return;
      }
      await router.invalidate({ sync: true });
      setDeleting(false);
      onClose();
      onDeleted?.();
    } catch {
      setError("Could not delete project. Try again.");
      setDeleting(false);
    }
  }

  return (
    <PortalOverlay
      open={Boolean(project)}
      onClose={onClose}
      dismissDisabled={deleting}
    >
    <div
      className="fixed inset-0 flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="fixed inset-0 bg-ink/35 backdrop-blur-[1px]"
        onClick={() => {
          if (!deleting) onClose();
        }}
        aria-hidden="true"
      />

      <div className="surface-popover relative z-10 max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id={titleId}
              className="font-display text-lg font-bold text-ink"
            >
              Delete "{project.name}"?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              This permanently removes the project and any stack entries linked
              to it. Shared service records remain untouched.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            aria-label="Close dialog"
            className="rounded-md p-1 text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            <X size={16} weight="regular" aria-hidden="true" />
          </button>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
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

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="tactile-press rounded-md border border-border-strong bg-paper px-4 py-2 text-sm font-medium text-ink hover:border-ink disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={deleting}
            className="tactile-press rounded-md bg-danger px-4 py-2 text-sm font-medium text-paper hover:opacity-90 disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete project"}
          </button>
        </div>
      </div>
    </div>
    </PortalOverlay>
  );
}
