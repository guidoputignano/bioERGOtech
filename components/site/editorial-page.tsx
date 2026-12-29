import type { ReactNode } from "react";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { MotionRoot } from "./motion-root";
import s from "./editorial.module.css";

/** The frame of every editorial page: skip link, header, content, footer. */
export function EditorialPage({ children }: { children: ReactNode }) {
  return (
    <MotionRoot>
      <div className={s.page}>
        <a href="#main" className={s.skip}>
          Skip to the content
        </a>
        <Navbar />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </div>
    </MotionRoot>
  );
}
