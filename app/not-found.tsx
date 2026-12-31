import Link from "next/link";
import { EditorialPage } from "@/components/site/editorial-page";
import s from "@/components/site/editorial.module.css";

export default function NotFound() {
  return (
    <EditorialPage>
      <section className={s.bandSoft}>
        <div className={s.wrap}>
          <p className={s.eyebrow}>404 · Page not found</p>
          <h1 className={s.h2}>This page isn&apos;t here.</h1>
          <p className={s.lead}>
            The link may be out of date, or the address may have changed.
          </p>
          <div className={s.actions}>
            <Link href="/" className={s.btn}>Go to the homepage</Link>
            <Link href="/programmes" className={s.btnLine}>Explore programmes</Link>
          </div>
        </div>
      </section>
    </EditorialPage>
  );
}
