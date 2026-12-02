import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { EMAIL_MITTENTE, EMAIL_RISPOSTE } from "@/lib/eventi/email";
import { inviaConUnNuovoTentativo } from "@/lib/eventi/evento-server";
import {
  CONSENSO_PRIVACY_VOLONTARI,
  DICHIARAZIONE_MAGGIORENNE,
  origineValida,
  validaCandidatura,
} from "@/lib/volontari";
import {
  avvisoStaffVolontarioHtml,
  avvisoStaffVolontarioSubject,
  confermaVolontarioHtml,
  confermaVolontarioSubject,
  confermaVolontarioTesto,
} from "@/lib/volontari-email";

/**
 * Le candidature come volontario (pagina /volontari). Pubblica, senza
 * accesso: scrive con la chiave di servizio in volontari_candidature
 * (migrazione 20261231700000), poi la conferma a chi si candida e l'avviso
 * allo staff. Un'email che non parte non fa fallire la candidatura.
 *
 * Contro gli abusi: il campo trappola `website` e un tetto per indirizzo IP
 * largo di proposito, perche dopo l'annuncio dal palco molti scrivono dalla
 * stessa rete della sala. Ferma uno script, non una sala piena.
 */

export const runtime = "nodejs";

const FINESTRA_IP_MS = 10 * 60 * 1000;
const MAX_PER_IP = 60;
const richiestePerIp = new Map<string, { n: number; da: number }>();

function indirizzo(request: Request): string | null {
  const inoltrato = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return inoltrato || request.headers.get("x-real-ip")?.trim() || null;
}

function oltreIlLimite(ip: string | null, adesso: number): boolean {
  if (!ip) return false;
  if (richiestePerIp.size > 1000) {
    for (const [k, v] of richiestePerIp) if (adesso - v.da >= FINESTRA_IP_MS) richiestePerIp.delete(k);
  }
  const t = richiestePerIp.get(ip);
  if (!t || adesso - t.da >= FINESTRA_IP_MS) {
    richiestePerIp.set(ip, { n: 1, da: adesso });
    return false;
  }
  t.n += 1;
  return t.n > MAX_PER_IP;
}

const DUPLICATO =
  "Con questa email ci hai già mandato una candidatura: ti ricontattiamo noi. Se vuoi aggiungere qualcosa, scrivi a info@bioergotech.org.";
const NON_PRONTO = "Il modulo non è ancora attivo. Riprova più tardi o scrivi a info@bioergotech.org.";

export async function POST(request: Request) {
  if (oltreIlLimite(indirizzo(request), Date.now())) {
    return NextResponse.json({ error: "Troppe richieste. Riprova fra qualche minuto." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 });

  // Il campo trappola: una persona non lo vede e non lo compila.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ success: true });
  }

  const v = validaCandidatura(body);
  if (!v.ok) return NextResponse.json({ error: "Alcuni campi vanno controllati.", campi: v.errori }, { status: 400 });
  const d = v.dati;
  const origine = origineValida(body.origine);

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ error: "Configurazione server mancante." }, { status: 500 });
  }
  const db = createServiceClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const adesso = new Date().toISOString();
  const { error } = await db.from("volontari_candidature").insert({
    nome: d.nome,
    cognome: d.cognome,
    email: d.email,
    telefono: d.telefono || null,
    profilo: d.profilo,
    organizzazione: d.organizzazione || null,
    aree: d.aree,
    tempo: d.tempo,
    motivazione: d.motivazione,
    maggiorenne: true,
    consenso_privacy: true,
    consenso_privacy_ts: adesso,
    dichiarazioni_testo: { maggiorenne: DICHIARAZIONE_MAGGIORENNE, privacy: CONSENSO_PRIVACY_VOLONTARI, ts: adesso },
    origine,
  });
  if (error) {
    if (error.code === "23505") return NextResponse.json({ error: DUPLICATO }, { status: 409 });
    // Un vincolo del database che il controllo qui sopra non ha visto: si corregge nel modulo.
    if (error.code === "23514") return NextResponse.json({ error: "Alcuni campi vanno controllati." }, { status: 400 });
    // Tabella che non c'e: la migrazione si esegue a mano.
    if (error.code === "42P01" || error.code === "PGRST205" || /does not exist|schema cache/i.test(error.message)) {
      console.error("Volontari: manca la tabella volontari_candidature (migrazione 20261231700000).");
      return NextResponse.json({ error: NON_PRONTO }, { status: 503 });
    }
    console.error("Volontari: candidatura non salvata:", error.code, error.message);
    return NextResponse.json({ error: "Non siamo riusciti a salvare la candidatura. Riprova fra qualche minuto." }, { status: 500 });
  }

  // Una dopo l'altra e con un secondo tentativo: dopo l'annuncio dal palco
  // arrivano in tanti insieme, e Resend risponde "troppe richieste".
  let conferma = false;
  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const c = await inviaConUnNuovoTentativo(() =>
      resend.emails.send({
        from: EMAIL_MITTENTE,
        to: d.email,
        replyTo: EMAIL_RISPOSTE,
        subject: confermaVolontarioSubject,
        html: confermaVolontarioHtml(d),
        text: confermaVolontarioTesto(d),
      }),
    );
    conferma = c.ok;
    if (!c.ok) console.error("Volontari: conferma non inviata:", c.errore);
    const s = await inviaConUnNuovoTentativo(() =>
      resend.emails.send({
        from: EMAIL_MITTENTE,
        to: EMAIL_RISPOSTE,
        // Rispondere scrive a chi si e candidato, ma solo se il suo indirizzo ha funzionato.
        replyTo: c.ok ? d.email : EMAIL_RISPOSTE,
        subject: avvisoStaffVolontarioSubject(d),
        html: avvisoStaffVolontarioHtml(d, origine, c.ok),
      }),
    );
    if (!s.ok) console.error("Volontari: avviso allo staff non inviato:", s.errore);
  } else {
    console.error("Volontari: RESEND_API_KEY mancante, email non inviate.");
  }

  return NextResponse.json({ success: true, conferma });
}
