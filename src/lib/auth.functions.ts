import { redirect } from "@tanstack/react-router";
import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { hasDatabaseUrl } from "@/db";
import { getAuth, isSignUpAllowed } from "@/lib/auth";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
}

export interface AuthState {
  session: {
    user: SessionUser;
    session: {
      id: string;
      expiresAt: Date | string;
    };
  } | null;
  dbConfigured: boolean;
  signUpAllowed: boolean;
}

export const getSessionFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AuthState> => {
    const signUpAllowed = isSignUpAllowed();
    if (!hasDatabaseUrl()) {
      return {
        session: null,
        dbConfigured: false,
        signUpAllowed,
      };
    }

    const headers = getRequestHeaders();
    const result = await getAuth().api.getSession({ headers });

    if (!result) {
      return {
        session: null,
        dbConfigured: true,
        signUpAllowed,
      };
    }

    return {
      session: {
        user: {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
          image: result.user.image ?? null,
        },
        session: {
          id: result.session.id,
          expiresAt: result.session.expiresAt,
        },
      },
      dbConfigured: true,
      signUpAllowed,
    };
  },
);

export const authMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    if (!hasDatabaseUrl()) {
      throw new Error("Database is not configured.");
    }

    const headers = getRequestHeaders();
    const result = await getAuth().api.getSession({ headers });
    if (!result) {
      throw redirect({ to: "/sign-in" });
    }

    return next({
      context: {
        user: result.user,
        session: result.session,
      },
    });
  },
);
