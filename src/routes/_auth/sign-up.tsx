import { createFileRoute } from "@tanstack/react-router";
import { getSessionFn } from "@/lib/auth.functions";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const Route = createFileRoute("/_auth/sign-up")({
  loader: () => getSessionFn(),
  component: SignUpPage,
});

function SignUpPage() {
  const { dbConfigured, signUpAllowed } = Route.useLoaderData();
  return (
    <SignUpForm dbConfigured={dbConfigured} signUpAllowed={signUpAllowed} />
  );
}
