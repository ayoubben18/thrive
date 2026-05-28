import { treaty } from "@elysiajs/eden";
import type { App } from "@thrive/api";
import Constants from "expo-constants";
import { authClient } from "./auth-client";

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? Constants.expoConfig?.extra?.apiUrl ?? "http://localhost:3000";

// Native RN has no cookie jar — the Better Auth Expo client persists the
// session in SecureStore and exposes it via `authClient.getCookie()` as a
// Cookie-style header value. We forward it manually on every Eden request and
// keep `credentials: "omit"` so the native fetch doesn't try to manage cookies
// itself (which would fight the SecureStore-backed flow).
export const eden = treaty<App>(API_URL, {
  fetch: { credentials: "omit" },
  headers: () => {
    const cookie = authClient.getCookie();
    return cookie ? { Cookie: cookie } : {};
  },
});
