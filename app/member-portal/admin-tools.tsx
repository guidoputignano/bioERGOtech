"use client";

import dynamic from "next/dynamic";
import type { PortalUser } from "./portal-dashboard";
import a from "./portal.module.css";

/**
 * Loads the staff tools in the browser, and only when page.tsx renders this for
 * an admin: their code is not part of what participants download.
 */
export const AdminTools = dynamic<{ user: PortalUser }>(() => import("./portal-dashboard"), {
  ssr: false,
  loading: () => <p className={a.toolsLoading}>Loading the admin tools…</p>,
});
