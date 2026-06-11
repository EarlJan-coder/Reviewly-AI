import { withAuth } from "next-auth/middleware";
import { authCookieNames } from "@/lib/auth-cookies";

export default withAuth({
  secret: process.env.NEXTAUTH_SECRET,
  cookies: {
    sessionToken: {
      name: authCookieNames.sessionToken
    }
  },
  callbacks: {
    authorized: ({ token }) => Boolean(token)
  },
  pages: {
    signIn: "/login"
  }
});

export const config = {
  matcher: ["/dashboard/:path*"]
};
