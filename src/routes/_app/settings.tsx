import { useId, useState } from "react";
import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowsLeftRight,
  CheckCircle,
  GearSix,
  Key,
  Palette,
  ShieldCheck,
  SignOut,
  UserCircle,
  WarningCircle,
} from "@phosphor-icons/react";
import { authClient } from "@/lib/auth-client";
import { updateDisplayNameFn } from "@/lib/account.functions";
import { DataManagementPanel } from "@/components/data/data-management-panel";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ThemeSelector } from "@/components/ui/theme-toggle";

type SettingsTab = "profile" | "appearance" | "data";

interface SettingsSearch {
  tab?: SettingsTab;
}

const VALID_TABS: readonly SettingsTab[] = ["profile", "appearance", "data"];

export const Route = createFileRoute("/_app/settings")({
  validateSearch: (search: Record<string, unknown>): SettingsSearch => {
    const raw = search.tab;
    const tab =
      typeof raw === "string" && (VALID_TABS as readonly string[]).includes(raw)
        ? (raw as SettingsTab)
        : undefined;
    return { tab };
  },
  component: SettingsPage,
});

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SY";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

function SettingsPage() {
  const { user } = Route.useRouteContext();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const router = useRouter();
  const updateDisplayName = useServerFn(updateDisplayNameFn);

  const activeTab: SettingsTab = search.tab ?? "profile";

  const nameId = useId();
  const currentPasswordId = useId();
  const newPasswordId = useId();

  const [displayName, setDisplayName] = useState(user.name);
  const [nameSaving, setNameSaving] = useState(false);
  const [nameSuccess, setNameSuccess] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);

  const [signingOut, setSigningOut] = useState(false);

  function selectTab(next: SettingsTab) {
    void navigate({
      search: { tab: next === "profile" ? undefined : next },
    });
  }

  async function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    setNameError(null);
    setNameSuccess(null);
    setNameSaving(true);
    try {
      const res = await updateDisplayName({ data: { name: displayName } });
      if (!res.ok) {
        setNameError(res.error);
        return;
      }
      setDisplayName(res.name);
      setNameSuccess("Profile name updated.");
      await router.invalidate();
    } catch {
      setNameError("Could not update profile name.");
    } finally {
      setNameSaving(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError(null);
    setPwSuccess(null);

    if (!currentPassword || newPassword.length < 8) {
      setPwError("Enter your current password and a new password of at least 8 characters.");
      return;
    }

    setPwSaving(true);
    try {
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      });

      if (result.error) {
        setPwError(result.error.message ?? "Could not change password.");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setPwSuccess("Password updated cleanly.");
    } catch {
      setPwError("Unable to change password right now.");
    } finally {
      setPwSaving(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      await router.invalidate();
      await navigate({ to: "/sign-in" });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
            <GearSix size={14} weight="bold" aria-hidden="true" />
            <span>Workspace &amp; Account</span>
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Profile &amp; Settings
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Manage your owner identity, theme appearance, and CSV import/export tools in one place.
          </p>
        </div>

        <SegmentedControl
          ariaLabel="Settings sections"
          value={activeTab}
          onChange={selectTab}
          options={[
            { value: "profile", label: "Profile & Account", icon: UserCircle },
            { value: "appearance", label: "Appearance", icon: Palette },
            { value: "data", label: "Data & Backups", icon: ArrowsLeftRight },
          ]}
        />
      </div>

      {activeTab === "profile" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Identity Card */}
          <section className="surface-card rounded-2xl p-6 lg:col-span-7 space-y-5">
            <div className="flex items-center gap-4 border-b border-border pb-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3E3BD1] to-[#E85A14] font-display text-lg font-bold text-white shadow-[0_10px_20px_-10px_rgba(62,59,209,0.5)]">
                {getInitials(user.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-bold text-ink">
                  {user.name}
                </p>
                <p className="truncate font-mono text-xs text-ink-muted">
                  {user.email}
                </p>
                <span className="mt-1.5 inline-flex items-center rounded-full bg-live-soft px-2.5 py-0.5 text-[11px] font-semibold text-live">
                  Workspace owner
                </span>
              </div>
            </div>

            <form onSubmit={handleSaveName} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={nameId} className="text-xs font-semibold text-ink">
                  Display name
                </label>
                <input
                  id={nameId}
                  type="text"
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    setNameError(null);
                    setNameSuccess(null);
                  }}
                  maxLength={80}
                  className="w-full rounded-xl border border-border-strong bg-well/60 px-3.5 py-2 text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">
                  Email address
                </span>
                <div className="rounded-xl border border-border bg-well px-3.5 py-2 font-mono text-xs text-ink-muted">
                  {user.email}
                </div>
              </div>

              {nameError ? (
                <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger">
                  <WarningCircle size={15} weight="bold" className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{nameError}</span>
                </div>
              ) : null}

              {nameSuccess ? (
                <div className="flex items-start gap-2 rounded-xl border border-live/30 bg-live-soft px-3 py-2 text-xs text-live">
                  <CheckCircle size={15} weight="bold" className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{nameSuccess}</span>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="tactile-press inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-well px-3.5 py-2 text-xs font-semibold text-ink-muted hover:border-danger/50 hover:text-danger disabled:opacity-50"
                >
                  <SignOut size={14} weight="bold" aria-hidden="true" />
                  <span>{signingOut ? "Signing out..." : "Sign out"}</span>
                </button>

                <button
                  type="submit"
                  disabled={nameSaving || displayName.trim() === user.name}
                  className="btn-primary tactile-press rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  {nameSaving ? "Saving..." : "Save display name"}
                </button>
              </div>
            </form>
          </section>

          {/* Security & Password Card */}
          <section className="surface-card rounded-2xl p-6 lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Key size={16} weight="bold" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  Update password
                </h3>
                <p className="text-xs text-ink-muted">
                  Rotate your owner login credentials anytime.
                </p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={currentPasswordId}
                  className="text-xs font-semibold text-ink"
                >
                  Current password
                </label>
                <input
                  id={currentPasswordId}
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-border-strong bg-well/60 px-3.5 py-2 text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={newPasswordId}
                  className="text-xs font-semibold text-ink"
                >
                  New password (min 8 chars)
                </label>
                <input
                  id={newPasswordId}
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-border-strong bg-well/60 px-3.5 py-2 text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              {pwError ? (
                <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger">
                  <WarningCircle size={15} weight="bold" className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{pwError}</span>
                </div>
              ) : null}

              {pwSuccess ? (
                <div className="flex items-start gap-2 rounded-xl border border-live/30 bg-live-soft px-3 py-2 text-xs text-live">
                  <CheckCircle size={15} weight="bold" className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{pwSuccess}</span>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={pwSaving}
                className="btn-primary tactile-press w-full rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {pwSaving ? "Updating..." : "Change password"}
              </button>
            </form>
          </section>
        </div>
      ) : null}

      {activeTab === "appearance" ? (
        <div className="space-y-6">
          <section className="surface-card rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">
                Theme &amp; color mode
              </h3>
              <p className="mt-1 text-xs text-ink-muted">
                Light mode is ShipYard&apos;s default theme. Switch to complementary
                Dark Indigo anytime or match your operating system.
              </p>
            </div>
            <ThemeSelector />
          </section>

          <section className="surface-card rounded-2xl p-6">
            <h3 className="font-display text-base font-bold text-ink">
              Workspace defaults
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-xl border border-border bg-well/70 p-4">
                <p className="font-semibold text-ink-muted">Timezone formatting</p>
                <p className="mt-1 font-mono text-sm font-bold text-ink">
                  Africa/Lagos
                </p>
                <p className="mt-1 text-ink-muted">
                  Plain-calendar dates formatted consistently without drift.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-well/70 p-4">
                <p className="font-semibold text-ink-muted">Secret Guard</p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-live">
                  <ShieldCheck size={16} weight="bold" aria-hidden="true" />
                  <span>Always enforced</span>
                </p>
                <p className="mt-1 text-ink-muted">
                  Blocks API keys, tokens, and credential URIs across UI and MCP.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-well/70 p-4">
                <p className="font-semibold text-ink-muted">Design system</p>
                <p className="mt-1 font-display text-sm font-bold text-primary">
                  Indigo &amp; Citrus
                </p>
                <p className="mt-1 text-ink-muted">
                  Bricolage Grotesque · Plus Jakarta Sans · JetBrains Mono.
                </p>
              </div>
            </div>
          </section>
        </div>
      ) : null}

      {activeTab === "data" ? <DataManagementPanel /> : null}
    </div>
  );
}
