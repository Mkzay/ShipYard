import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface PortalOverlayProps {
  open: boolean;
  onClose: () => void;
  dismissDisabled?: boolean;
  children: ReactNode;
}

let overlaySeq = 0;
let activeOverlayToken: number | null = null;
let pendingHistoryBackTimer: number | null = null;

/**
 * Portals modals, sheets, and drawers directly into `document.body` at z-[70]
 * so they never trap underneath `overflow-y-auto` `<main>` stacking contexts,
 * and integrates Escape + browser `popstate` back-gesture dismissal cleanly.
 */
export function PortalOverlay({
  open,
  onClose,
  dismissDisabled = false,
  children,
}: PortalOverlayProps) {
  const [mounted, setMounted] = useState(false);
  const pushedHistoryRef = useRef(false);
  const closingViaPopstateRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const dismissDisabledRef = useRef(dismissDisabled);

  onCloseRef.current = onClose;
  dismissDisabledRef.current = dismissDisabled;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;

    const token = ++overlaySeq;
    closingViaPopstateRef.current = false;

    try {
      if (pendingHistoryBackTimer !== null) {
        window.clearTimeout(pendingHistoryBackTimer);
        pendingHistoryBackTimer = null;
        window.history.replaceState(
          { ...(window.history.state ?? {}), __shipyardOverlayToken: token },
          "",
        );
      } else {
        window.history.pushState(
          { ...(window.history.state ?? {}), __shipyardOverlayToken: token },
          "",
        );
      }
      activeOverlayToken = token;
      pushedHistoryRef.current = true;
    } catch {
      pushedHistoryRef.current = false;
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !dismissDisabledRef.current) {
        e.preventDefault();
        onCloseRef.current();
      }
    }

    function handlePopState() {
      if (!pushedHistoryRef.current || activeOverlayToken !== token) return;

      const currentToken = (
        window.history.state as { __shipyardOverlayToken?: number } | null
      )?.__shipyardOverlayToken;
      if (currentToken === token) return;

      if (dismissDisabledRef.current) {
        try {
          window.history.pushState(
            { ...(window.history.state ?? {}), __shipyardOverlayToken: token },
            "",
          );
        } catch {
          // Ignore restricted webview history failures.
        }
        return;
      }

      pushedHistoryRef.current = false;
      activeOverlayToken = null;
      closingViaPopstateRef.current = true;
      onCloseRef.current();
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("popstate", handlePopState);
      if (pushedHistoryRef.current && !closingViaPopstateRef.current) {
        pushedHistoryRef.current = false;
        pendingHistoryBackTimer = window.setTimeout(() => {
          pendingHistoryBackTimer = null;
          if (activeOverlayToken !== token) return;
          const currentToken = (
            window.history.state as { __shipyardOverlayToken?: number } | null
          )?.__shipyardOverlayToken;
          activeOverlayToken = null;
          if (currentToken !== token) return;
          try {
            window.history.back();
          } catch {
            // Ignore restricted webview history failures.
          }
        }, 0);
      } else if (activeOverlayToken === token) {
        activeOverlayToken = null;
      }
    };
  }, [open]);

  if (!mounted || !open) return null;

  return createPortal(
    <div className="relative z-[70]">{children}</div>,
    document.body,
  );
}
