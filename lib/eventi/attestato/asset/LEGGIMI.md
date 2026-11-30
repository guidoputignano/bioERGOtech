# File dell'attestato dei licei

Sorgenti del modulo generato `lib/eventi/attestato/asset.ts`, che le
rotte del PDF importano (niente letture da disco a runtime).

- `Poppins-400.ttf`, `Poppins-500.ttf`, `Poppins-600.ttf`: Poppins
  (Indian Type Foundry, SIL Open Font License 1.1), lo stesso carattere del
  sito. Ricostruiti dai sottoinsiemi latin e latin-ext che il sito già usa,
  uniti in un solo TTF per peso: coprono l'italiano e i nomi con accenti
  dell'Europa centrale e orientale.
- `logo-bioergotech.png`, `logo-safespro.png`: i loghi alla risoluzione di
  stampa delle misure dell'attestato.

Le firme scansionate NON stanno qui e non vanno mai committate: sono dati
personali, e il repository (con la sua storia) non e il posto per tenerle.
Il generatore le riceve come dati (`DatiAttestato.firme`) da un archivio
privato; senza, l'attestato si genera con le sole righe per la firma.

Dopo aver cambiato un file qui: `node scripts/genera-asset-attestato.mjs`.
