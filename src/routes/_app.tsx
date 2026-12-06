import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { getSessionFn } from "@/lib/auth.functions";
import { AppShell } from "@/components/app/app-shell";

export const Route = createFileRoute("/_app")({
  beforeLoad: async () => {
    const authState = await getSessionFn();
    if (!authState.session) {
      throw redirect({ to: "/sign-in" });
    }
    return {
      user: authState.session.user,
    };
  },
  component: AppLayout,
});

function AppLayout() {
  const { user } = Route.useRouteContext();
  return (
    <AppShell user={user}>
      <Outlet />
    </AppShell>
  );
}
