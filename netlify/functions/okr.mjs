import { getStore } from "@netlify/blobs";
import { createHandler } from "../../src/okr-core.mjs";

// Only the published site uses the live data. Test copies (deploy previews) get their own store.
export default async (req, context) => {
  const live = !context?.deploy?.context || context.deploy.context === "production";
  const store = getStore({ name: live ? "okr-2026-core-supply" : "okr-2026-preview", consistency: "strong" });
  return createHandler({ store })(req);
};

export const config = { path: "/api/okr" };
