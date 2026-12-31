import { Display } from "@/components/site/display";
import { EditorialPage } from "@/components/site/editorial-page";
import { StoryGrid } from "@/components/site/story-grid";
import s from "@/components/site/editorial.module.css";
import i from "@/components/site/inner.module.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Stories and News",
  description: "News and stories from the bioERGOtech Foundation, from 2024 to today.",
  alternates: { canonical: "/articles" },
};

export default function Articles() {
  return (
    <EditorialPage>
      <StoryGrid>
        <p className={`${s.eyebrow} ${s.eyebrowRule}`}>Stories</p>
        <Display text="News and stories from our *community*." className={i.heroTitle} />
        <p className={s.lead}>People, programmes and ideas, from 2024 to today.</p>
      </StoryGrid>
    </EditorialPage>
  );
}
