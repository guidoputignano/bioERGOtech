/**
 * Le email delle candidature come volontario: la conferma a chi si candida
 * e l'avviso allo staff. Stessa grafica delle email dell'evento, con
 * un'intestazione propria: la candidatura vale anche dopo il 10 dicembre.
 *
 * Tutto il testo scritto da chi si candida passa da escapeHtml.
 */

import { EMAIL_RISPOSTE, escapeHtml } from "@/lib/eventi/email";
import {
  AREE_VOLONTARIO,
  PROFILI_VOLONTARIO,
  TEMPO_VOLONTARIO,
  VOLONTARI_EXPORT_URL,
  etichetta,
  type CandidaturaVolontario,
} from "@/lib/volontari";

const P = 'style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 16px;"';

function cornice(o: { subject: string; anteprima: string; titolo: string; corpo: string }): string {
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(o.subject)}</title>
</head>
<body style="margin:0;padding:16px 8px;background:#ffffff;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;font-size:1px;line-height:1px;">${escapeHtml(o.anteprima)}</div>
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    <div style="background:#0A1628;padding:28px 36px;border-radius:12px 12px 0 0;">
      <p style="color:#00C896;font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin:0;">Fondazione bioERGOtech</p>
      <p style="color:#ffffff;font-size:20px;font-weight:700;margin:6px 0 0;">Costruisci con noi</p>
    </div>
    <div style="padding:32px 36px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h1 style="color:#0A1628;font-size:20px;line-height:1.4;margin:0 0 14px;font-weight:700;">${o.titolo}</h1>
      ${o.corpo}
      <hr style="border:none;border-top:1px solid #E2E8F0;margin:28px 0 20px;" />
      <p style="color:#718096;font-size:12px;margin:0;line-height:1.6;">
        Per qualsiasi domanda rispondi a questa email o scrivi a <a href="mailto:${EMAIL_RISPOSTE}" style="color:#008F6B;">${EMAIL_RISPOSTE}</a>.<br>
        Fondazione bioERGOtech ETS, Taranto
      </p>
    </div>
  </div>
</body>
</html>`;
}

/* ── A chi si candida ─────────────────────────────────────────────────── */

export const confermaVolontarioSubject = "Abbiamo ricevuto la tua candidatura come volontario";

export function confermaVolontarioHtml(d: Pick<CandidaturaVolontario, "nome">): string {
  return cornice({
    subject: confermaVolontarioSubject,
    anteprima: "Leggiamo tutte le candidature e ti ricontattiamo noi.",
    titolo: `Ciao ${escapeHtml(d.nome)},`,
    corpo: `
      <p ${P}>grazie: abbiamo ricevuto la tua candidatura come volontario della Fondazione bioERGOtech.</p>
      <p ${P}>Leggiamo tutte le candidature dopo l'evento e formiamo un piccolo gruppo, in base agli ambiti e al tempo che ciascuno può dedicare. Ti ricontattiamo noi, in ogni caso, per dirti com'è andata.</p>
      <p ${P}>Se nel frattempo vuoi aggiungere qualcosa, rispondi a questa email.</p>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0;">Un saluto,<br>Guido Putignano<br>Fondazione bioERGOtech</p>`,
  });
}

export function confermaVolontarioTesto(d: Pick<CandidaturaVolontario, "nome">): string {
  return [
    `Ciao ${d.nome},`,
    "",
    "grazie: abbiamo ricevuto la tua candidatura come volontario della Fondazione bioERGOtech.",
    `Leggiamo tutte le candidature dopo l'evento e formiamo un piccolo gruppo, in base agli ambiti e al tempo che ciascuno può dedicare. Ti ricontattiamo noi, in ogni caso, per dirti com'è andata.`,
    "Se nel frattempo vuoi aggiungere qualcosa, rispondi a questa email.",
    "",
    "Un saluto,",
    "Guido Putignano",
    "Fondazione bioERGOtech",
  ].join("\n");
}

/* ── Allo staff ───────────────────────────────────────────────────────── */

export const avvisoStaffVolontarioSubject = (d: Pick<CandidaturaVolontario, "nome" | "cognome">) =>
  `[Volontari] Nuova candidatura: ${d.nome} ${d.cognome}`;

export function avvisoStaffVolontarioHtml(d: CandidaturaVolontario, origine: string, confermaInviata = true): string {
  const riga = (k: string, v: string) =>
    `<tr><td style="padding:6px 12px 6px 0;color:#718096;font-size:13px;vertical-align:top;white-space:nowrap;">${k}</td><td style="padding:6px 0;color:#0A1628;font-size:14px;line-height:1.6;">${v}</td></tr>`;
  const aree = d.aree.map((a) => escapeHtml(etichetta(AREE_VOLONTARIO, a))).join(", ");
  return cornice({
    subject: avvisoStaffVolontarioSubject(d),
    anteprima: `${d.nome} ${d.cognome}, ${etichetta(PROFILI_VOLONTARIO, d.profilo)}`,
    titolo: "Nuova candidatura come volontario",
    corpo: `
      <table style="border-collapse:collapse;width:100%;">
        ${riga("Nome", `${escapeHtml(d.nome)} ${escapeHtml(d.cognome)}`)}
        ${riga("Email", `<a href="mailto:${escapeHtml(d.email)}" style="color:#008F6B;">${escapeHtml(d.email)}</a>${confermaInviata ? "" : " (la conferma non è partita: l'indirizzo potrebbe essere sbagliato)"}`)}
        ${riga("Telefono", d.telefono ? escapeHtml(d.telefono) : "non indicato")}
        ${riga("Chi è", escapeHtml(etichetta(PROFILI_VOLONTARIO, d.profilo)))}
        ${riga("Scuola o organizzazione", d.organizzazione ? escapeHtml(d.organizzazione) : "non indicata")}
        ${riga("Ambiti", aree)}
        ${riga("Tempo", escapeHtml(etichetta(TEMPO_VOLONTARIO, d.tempo)))}
        ${riga("Arriva da", escapeHtml(origine))}
      </table>
      <p style="color:#718096;font-size:13px;margin:18px 0 6px;">Perché vorrebbe unirsi</p>
      <p style="color:#0A1628;font-size:14px;line-height:1.7;margin:0;white-space:pre-wrap;">${escapeHtml(d.motivazione)}</p>
      <p style="color:#718096;font-size:12px;line-height:1.6;margin:18px 0 0;">${confermaInviata ? "Rispondendo a questa email si scrive a chi si è candidato. " : ""}L'elenco completo, in CSV, si scarica con l'accesso da staff: <a href="${VOLONTARI_EXPORT_URL}" style="color:#008F6B;">scarica le candidature</a>.</p>`,
  });
}
