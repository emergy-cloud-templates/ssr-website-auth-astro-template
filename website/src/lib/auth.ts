// Adapted from /common/legos/node/supabase-auth@1.0.0 (dvk-common d587e16), glue/auth.ts. Owned by this project.
// The one file that wires the auth lego to Astro and the Supabase SDK: everything else is in ~/lib/supabase-auth.
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { getSecret } from "astro:env/server";

import * as rules from "~/components/auth-forms/validation";
import { siteConfig } from "~/config/site";
import { createAuthKit } from "~/lib/supabase-auth";

/** Pages that require a signed-in user. Add your own app sections here. */
export const PROTECTED_ROUTES = ["/dashboard", "/account"];

export const auth = createAuthKit({
  env: (key) => getSecret(key),
  supabase: { createServerClient, createClient },
  rules,
  appName: siteConfig.name,
  routes: { protected: PROTECTED_ROUTES, home: "/dashboard" },
  // Before the auth account goes, once it can go: end the user's Stripe subscriptions, because nobody could sign in to
  // stop them afterwards. An error keeps the account. Delete your own application data for this user here too (see
  // docs/customization.md).
  onDeleteAccount: async (user) => {
    // Imported here: the middleware loads this file at every cold start, and only a deletion needs the Stripe SDK.
    const { billing, paymentsOn } = await import("~/lib/billing");
    if (paymentsOn()) await billing.cancelAll(user.id);
  },
});
