"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { EASE } from "@/components/home/reveal";
import { STORIES, TOPICS, type Story, type Topic } from "@/lib/stories";
import s from "./editorial.module.css";
import i from "./inner.module.css";

const Meta = ({ story }: { story: Story }) => (
  <div className={i.storyMeta}>
    <span className={i.chip}>{story.topic}</span>
    <span>{story.date}</span>
    <span>{story.readTime}</span>
  </div>
);

/** The stories, newest first: the latest one is large. The chips filter by subject. */
export function StoryGrid({ children }: { children: ReactNode }) {
  const [topic, setTopic] = useState<Topic | null>(null);
  const [latest, ...others] = topic ? STORIES.filter((x) => x.topic === topic) : STORIES;

  return (
    <>
      <header className={i.storiesHead}>
        <div className={s.wrap}>
          {children}
          <div className={i.chips} role="group" aria-label="Filter the stories by subject">
            {[null, ...TOPICS].map((t) => (
              <button key={t ?? "all"} type="button" aria-pressed={t === topic} onClick={() => setTopic(t)}>
                {t ?? "All"}
              </button>
            ))}
          </div>
        </div>
      </header>

      <section className={i.storiesBand} aria-label={topic ? `Stories: ${topic}` : "All stories"}>
        {/* A new key at each choice: the stories that stay fade in with the others. */}
        <motion.div
          key={topic ?? "all"}
          className={s.wrap}
          initial={topic === null ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <Link href={`/articles/${latest.slug}`} className={i.feature}>
            <div className={i.featureCover}>
              <Image src={latest.img} alt="" fill priority sizes="(max-width: 960px) 100vw, 760px" style={{ objectPosition: latest.focus }} />
            </div>
            <div className={i.featureText}>
              <Meta story={latest} />
              <h2>{latest.title}</h2>
              <p>{latest.excerpt}</p>
              <span className={i.storyRead}>Read</span>
            </div>
          </Link>
          {others.length > 0 && (
            <ul className={i.stories}>
              {others.map((x) => (
                <li key={x.slug}>
                  <Link href={`/articles/${x.slug}`} className={i.story}>
                    <div className={i.storyCover}>
                      <Image src={x.img} alt="" fill sizes="(max-width: 620px) 100vw, (max-width: 1180px) 50vw, 420px" style={{ objectPosition: x.focus }} />
                    </div>
                    <Meta story={x} />
                    <h2>{x.title}</h2>
                    <p>{x.excerpt}</p>
                    <span className={i.storyRead}>Read</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </section>
    </>
  );
}
