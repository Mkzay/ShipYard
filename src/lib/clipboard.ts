/**
 * Gesture-safe synchronous clipboard copy tuned for mobile Safari and in-app webviews.
 * Triggers both Async Clipboard API (when present) and synchronous textarea fallback
 * within the same user tap tick (zero `await` beforehand).
 */
export async function copyTextSafe(text: string): Promise<boolean> {
  if (typeof document === "undefined") return false;

  let asyncAttempt: Promise<void> | null = null;
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      asyncAttempt = navigator.clipboard.writeText(text);
    } catch {
      asyncAttempt = null;
    }
  }

  let syncCopied = false;
  const previousActive = document.activeElement as HTMLElement | null;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";
  textarea.style.fontSize = "16px";
  textarea.style.userSelect = "text";

  try {
    document.body.appendChild(textarea);
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    syncCopied = document.execCommand("copy");
  } catch {
    syncCopied = false;
  } finally {
    if (textarea.parentNode) {
      textarea.parentNode.removeChild(textarea);
    }
    if (previousActive && typeof previousActive.focus === "function") {
      try {
        previousActive.focus({ preventScroll: true });
      } catch {
        // Ignore focus restoration errors.
      }
    }
  }

  if (asyncAttempt) {
    try {
      await asyncAttempt;
      return true;
    } catch {
      return syncCopied;
    }
  }

  return syncCopied;
}
