import type { SupabaseClient } from "@supabase/supabase-js";
import { talkOrdinati, luogoTalk, talkPath } from "@/app/eventi/vivere-piu-a-lungo/talk/content";
import { loadStudentState, type StudentState } from "@/lib/course/data";
import { lastDay } from "@/lib/course/event-dates";

/*
 * What the participants' space reads. Everything comes from tables and files
 * that already exist, always for the account of the session, and a failed read
 * is told apart from an empty one: the page says which of the two it is.
 */

export type UpcomingItem = {
  id: string;
  title: string;
  /** Set when the title is not in English. */
  lang?: string;
  date: string;
  place: string | null;
  href: string | null;
};

export type PublicDocument = { id: string; title: string; description: string | null; url: string };

/** Lessons, project and certificate of the account, or null when they cannot be read. */
export async function readCourse(client: SupabaseClient, userId: string): Promise<StudentState | null> {
  try {
    return await loadStudentState(client, userId);
  } catch (err) {
    console.error("Member space, course progress:", (err as Error).message);
    return null;
  }
}

const safeUrl = (url: unknown): string | null => (typeof url === "string" && /^https?:\/\//i.test(url.trim()) ? url.trim() : null);

/**
 * Talks and events still to come, the nearest first. The talks come from their
 * own file (the first one is prossimoTalk()). The events are the rows that staff
 * manage through /api/admin/events: that route answers to staff only, so the
 * page reads the table itself and keeps what is approved, public and not over.
 */
export async function readUpcoming(client: SupabaseClient | null, now = new Date()): Promise<{ items: UpcomingItem[]; failed: boolean }> {
  const found: { at: number; item: UpcomingItem }[] = talkOrdinati(now).prossimi.map((t) => ({
    at: new Date(t.inizio).getTime(),
    item: {
      id: `talk-${t.slug}`,
      title: t.titolo,
      lang: "it",
      date: new Date(t.inizio).toLocaleString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Europe/Rome",
      }),
      place: luogoTalk(t),
      href: talkPath(t.slug),
    },
  }));

  let failed = !client;
  if (client) {
    const { data, error } = await client
      .from("events")
      .select("id, title, event_date, location, video_link, created_at")
      .eq("is_approved", true)
      .eq("is_public", true);
    if (error) {
      console.error("Member space, events:", error.message);
      failed = true;
    }
    for (const e of data ?? []) {
      const end = lastDay(e.event_date ?? "", e.created_at);
      if (!e.title || !end || end < now) continue;
      found.push({
        at: end.getTime(),
        item: { id: `event-${e.id}`, title: e.title, date: e.event_date, place: e.location || null, href: safeUrl(e.video_link) },
      });
    }
  }
  return { items: found.sort((x, y) => x.at - y.at).map((x) => x.item), failed };
}

/** Course documents that staff approved and made public. Empty also when they cannot be read: the block then stays out. */
export async function readDocuments(client: SupabaseClient): Promise<PublicDocument[]> {
  const { data, error } = await client
    .from("knowledge_documents")
    .select("id, title, description, url")
    .eq("is_approved", true)
    .eq("is_public", true)
    .eq("category", "Courses")
    .order("created_at", { ascending: false })
    .limit(6);
  if (error) console.error("Member space, documents:", error.message);
  return (data ?? []).flatMap((d) => {
    const url = safeUrl(d.url);
    return url ? [{ id: d.id, title: d.title, description: d.description, url }] : [];
  });
}
