import { createFileRoute } from "@tanstack/react-router";
import { getSessionFn } from "@/lib/auth.functions";
import { SignInForm } from "@/components/auth/sign-in-form";

export const Route = createFileRoute("/_auth/sign-in")({
  loader: () => getSessionFn(),
  component: SignInPage,
});

function SignInPage() {
  const { dbConfigured, signUpAllowed } = Route.useLoaderData();
  return (
    <SignInForm dbConfigured={dbConfigured} signUpAllowed={signUpAllowed} />
  );
}
