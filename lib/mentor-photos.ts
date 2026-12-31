/*
 * The photographs of the mentors on /mentors, by the id of their record.
 *
 * Kept here by hand, not read from the table: the publication consent
 * (CONSENSO_PUBBLICAZIONE_MENTOR_TESTO) does not name photographs, so each one
 * needs the mentor's own yes. To remove a photograph, delete its line and its
 * file: the card goes back to the initials. Where each one comes from is in
 * public/assets/mentors/SOURCES.md.
 */
const MENTOR_PHOTOS: Partial<Record<string, string>> = {
  "bab3e9c1-299e-452d-97a8-6665deb10ffb": "/assets/mentors/nuofan-gao.webp",
  "82b77ee4-197a-4517-9975-bbf118024a46": "/assets/mentors/bernardo-melotti.webp",
  "a686ca73-ce43-4c40-b1e8-b63bd9e0c0e1": "/assets/mentors/giovanni-papa.webp",
  "490730e8-329b-4c47-932f-d4d92f0273b0": "/assets/mentors/alessandro-pezzola.webp",
  "17583cab-3c0d-4ec2-83f1-139f9abf6cfb": "/assets/mentors/lorenzo-matteo-salvatori.webp",
  "27632cfa-92e3-4fa9-869d-5597e23ffb9a": "/assets/mentors/lorenzo-tarricone.webp",
  "cf952dc7-3ec6-43ba-a8e1-55eb39edacbb": "/assets/mentors/olufemi-olusola-yusuf.webp",
};

/** The path of a mentor's square photograph, or null when the card shows initials. */
export const mentorPhoto = (id: string): string | null => MENTOR_PHOTOS[id] ?? null;
