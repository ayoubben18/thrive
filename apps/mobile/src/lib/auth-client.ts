import { expoClient } from "@better-auth/expo/client";
import { createAuthClient } from "better-auth/react";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";

// Native RN has no cookie jar; the Better Auth Expo client stores the session
// token in SecureStore and attaches it as a header on each request. The
// `scheme` matches `expo.scheme` in app.json so OAuth deep-link callbacks (if
// we ever add them) resolve back into the app.
const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? Constants.expoConfig?.extra?.apiUrl ?? "http://localhost:3000";

export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [
    expoClient({
      scheme: "thrive",
      storage: SecureStore,
    }),
  ],
});
