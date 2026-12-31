import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DocumentoPagina } from "../../../../DocumentoPagina";
import { INFORMATIVA_STUDENTI_PATH, REGOLAMENTO_PATH } from "../../../../content";
import { ARCHIVIO_2026 } from "../../../../documenti-2026";
import { percorsoVersione, trovaVersione } from "../../../../versioni";

type Props = { params: Promise<{ documento: string; versione: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => ARCHIVIO_2026.map((v) => ({ documento: v.documento, versione: v.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { documento, versione } = await params;
  const v = trovaVersione(documento, versione);
  if (!v) return {};
  return {
    title: `Edizione 2026 | ${v.testo.titoloPagina}`,
    description: v.testo.descrizione,
    alternates: { canonical: percorsoVersione(v) },
    robots: { index: false, follow: true },
  };
}

export default async function Page({ params }: Props) {
  const { documento, versione } = await params;
  const v = trovaVersione(documento, versione);
  if (!v) notFound();
  // Le due versioni piu vecchie non portavano una data: vale quella in cui sono uscite.
  const doc = { ...v.testo, aggiornato: v.testo.aggiornato ?? v.dal.slice(0, 10) };
  return (
    <DocumentoPagina
      doc={doc}
      avviso={
        <>
          Testo dell&apos;edizione 2026, che si è conclusa. Resta qui per chi lo ha accettato.{" "}
          <Link
            href={v.documento === "regolamento" ? REGOLAMENTO_PATH : INFORMATIVA_STUDENTI_PATH}
            className="text-link"
            style={{ fontWeight: 600 }}
          >
            Leggi il testo in vigore
          </Link>
          .
        </>
      }
    />
  );
}
