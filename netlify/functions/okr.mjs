import { getStore } from "@netlify/blobs";
import { createHandler } from "../../src/okr-core.mjs";

// Only the published site uses the live data. Test copies (deploy previews) get their own store.
export default async (req, context) => {
  const live = !context?.deploy?.context || context.deploy.context === "production";
  const store = getStore({ name: live ? "okr-2026-scd" : "okr-2026-scd-preview", consistency: "strong" });
  // The first live version kept Core Supply here. It is copied across once, on the first visit.
  const oldStore = live ? getStore({ name: "okr-2026-core-supply", consistency: "strong" }) : null;
  const passwords = {
    "core-supply": process.env.PASSWORD_CORE_SUPPLY,
    "operational-support": process.env.PASSWORD_OPERATIONAL_SUPPORT,
    "strategic-projects": process.env.PASSWORD_STRATEGIC_PROJECTS,
    management: process.env.PASSWORD_MANAGEMENT,
  };
  return createHandler({ store, oldStore, passwords })(req, context);
};

export const config = { path: ["/api/okr", "/api/login", "/api/logout"] };
