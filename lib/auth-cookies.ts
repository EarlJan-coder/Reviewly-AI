import type { NextAuthOptions } from "next-auth";

const isProduction = process.env.NODE_ENV === "production";

export const authCookieNames = {
  sessionToken: isProduction
    ? "__Secure-reviewlyai.session-token"
    : "reviewlyai.session-token",
  csrfToken: isProduction ? "__Host-reviewlyai.csrf-token" : "reviewlyai.csrf-token",
  callbackUrl: isProduction
    ? "__Secure-reviewlyai.callback-url"
    : "reviewlyai.callback-url"
};

export function getAuthCookies(): NextAuthOptions["cookies"] {
  return {
    sessionToken: {
      name: authCookieNames.sessionToken,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: isProduction
      }
    },
    csrfToken: {
      name: authCookieNames.csrfToken,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: isProduction
      }
    },
    callbackUrl: {
      name: authCookieNames.callbackUrl,
      options: {
        sameSite: "lax",
        path: "/",
        secure: isProduction
      }
    }
  };
}
