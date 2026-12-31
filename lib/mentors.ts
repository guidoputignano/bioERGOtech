import { createClient } from "@/lib/supabase/server";
import type { AreaDisciplinare, RuoloMentor } from "@/app/eventi/vivere-piu-a-lungo/universita/content";

/*
 * The public list of mentors, as /mentors shows it.
 *
 * Only what the publication consent names is read: name, role, organisation,
 * areas and profile (CONSENSO_PUBBLICAZIONE_MENTOR_TESTO). The website, the
 * LinkedIn page and the photograph are readable in the table but are not in
 * that text, so they are not even asked for. The same goes for email, phone
 * and skills. To show one of them, change the consent first. The photographs
 * on the page are a separate, hand-kept list: see lib/mentor-photos.ts.
 */

export type PublishedMentor = {
  id: string;
  name: string;
  initials: string;
  /** In English. Null when the mentor chose "other", which says nothing about them. */
  role: string | null;
  organisation: string;
  /** In English, without "other". */
  areas: string[];
  /** In the mentor's own words, in Italian or English. */
  profile: string;
};

type Row = {
  id: string;
  nome: string;
  cognome: string;
  ruolo: string;
  organizzazione: string;
  aree: string[] | null;
  bio: string | null;
};

const ROLES: Record<RuoloMentor, string | null> = {
  ricercatore: "Researcher",
  docente: "University lecturer",
  clinico: "Clinician or health professional",
  industria: "Industry R&D",
  imprenditore: "Founder or innovator",
  dottorando: "PhD student or postdoc",
  altro: null,
};

const AREAS: Record<AreaDisciplinare, string | null> = {
  biotecnologie: "Biotechnology",
  scienze_biologiche: "Biology",
  medicina: "Medicine",
  farmacia: "Pharmacy",
  chimica: "Chemistry",
  ingegneria: "Engineering",
  informatica: "Computer science",
  fisica: "Physics",
  scienze_ambientali: "Environmental science",
  scienze_motorie: "Sport science",
  economia_innovazione: "Innovation management",
  altro: null,
};

/** A value without a translation is left out, never shown as a raw key. */
const label = (labels: Record<string, string | null>, value: string): string | null => labels[value] ?? null;

/**
 * Approved mentors who agreed to be published, by surname.
 *
 * It uses the visitor's own session, never the service role: the policy
 * "Anyone can view published mentors" stays as the net underneath. The two
 * filters repeat it because a member of staff has a second policy, which would
 * show them every application. If the list cannot be read the page still opens,
 * with the note of the empty list.
 */
export async function loadPublishedMentors(): Promise<PublishedMentor[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("universita_mentor")
    .select("id, nome, cognome, ruolo, organizzazione, aree, bio")
    .eq("stato", "approvata")
    .eq("consenso_pubblicazione", true)
    .order("cognome", { ascending: true });

  if (error) console.error("Mentors: the published list could not be read:", error);

  return ((data ?? []) as Row[]).map((m) => {
    const nome = m.nome.trim();
    const cognome = m.cognome.trim();
    return {
      id: m.id,
      name: `${nome} ${cognome}`,
      initials: `${nome.charAt(0)}${cognome.charAt(0)}`.toUpperCase(),
      role: label(ROLES, m.ruolo),
      organisation: m.organizzazione.trim(),
      areas: (m.aree ?? []).map((a) => label(AREAS, a)).filter((a): a is string => a !== null),
      profile: (m.bio ?? "").trim(),
    };
  });
}
