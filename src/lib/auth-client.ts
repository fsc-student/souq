import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "@/server/auth";

// Browser-side helpers: signUp, signIn, signOut and the useSession hook.
// inferAdditionalFields gives the client the types of our extra user fields (city, phone).
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>()],
});
