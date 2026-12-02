import { LinguaItaliana } from "@/components/LinguaItaliana";

/** La pagina e in italiano in un sito che si dichiara inglese: lo dice al browser. */
export default function VolontariLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <LinguaItaliana />
      {children}
    </>
  );
}
