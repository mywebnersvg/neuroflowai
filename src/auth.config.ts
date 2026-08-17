import type { NextAuthConfig } from "next-auth";

const protectedRoutes = [
  "/dashboard",
  "/chat",
  "/files",
  "/analytics",
  "/team",
  "/billing",
  "/api-keys",
  "/settings",
];

const authRoutes = ["/login", "/signup", "/forgot-password"];

export const authConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
    newUser: "/signup",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const pathname = nextUrl.pathname;
      const isLoggedIn = !!auth?.user;

      const isProtected = protectedRoutes.some(
        (route) => pathname === route || pathname.startsWith(`${route}/`)
      );
      const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

      if (isProtected && !isLoggedIn) {
        const login = new URL("/login", nextUrl.origin);
        login.searchParams.set("callbackUrl", pathname);
        return Response.redirect(login);
      }

      if (isAuthRoute && isLoggedIn) {
        return Response.redirect(new URL("/dashboard", nextUrl.origin));
      }

      return true;
    },
  },
} satisfies NextAuthConfig;
