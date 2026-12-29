/**
 * Foglio di stile delle pagine dei talk, sotto `.tk-page`.
 * Original site palette: #1A2332 navy, #2EC4B6 / #1A9E92 teal, #FFFFFF / #F7F9FC / #4A5568 / #E8EDF3.
 */
export const STILE_TALK = `
.tk-page { --tk-accento: #1A2332; background: #FFFFFF; color: #1A2332; }
.tk-page .section { padding: 64px 0; overflow: visible; }
.tk-page section[id] { scroll-margin-top: 96px; }

.tk-page .card {
  margin: 0; background: #FFFFFF; border: 1px solid #E8EDF3; border-radius: 0;
  transition: border-color .2s ease;
}
.tk-page .card::before { display: none; }
.tk-page .card:hover { transform: none; box-shadow: none; border-color: #E8EDF3; }
.tk-page a.card:hover { border-color: #2EC4B6; }

.tk-hero {
  background: #F7F9FC;
  padding: 112px 0 56px;
  border-bottom: 1px solid #E8EDF3;
}
.tk-briciole { font-size: 14px; margin-bottom: 18px; }
.tk-briciole a { color: #1A2332; font-weight: 500; text-decoration: underline; text-decoration-color: #2EC4B6; text-underline-offset: 3px; }
.tk-briciole a:hover { color: #1A9E92; }
.tk-kicker {
  font-size: 13px; font-weight: 600; color: #1A2332;
}
.tk-h1 {
  font-family: var(--font-familjen), 'Familjen Grotesk', sans-serif;
  font-size: clamp(2rem, 4.4vw, 3.2rem); line-height: 1.04; font-weight: 500;
  letter-spacing: -0.04em;
  color: #1A2332; margin: 12px 0 16px;
  overflow-wrap: break-word;
}
.tk-sottotitolo { font-size: clamp(1rem, 2.8vw, 1.15rem); line-height: 1.55; color: #4A5568; margin: 0 0 24px; max-width: 680px; }

.tk-griglia { display: grid; gap: 32px; grid-template-columns: minmax(0, 1fr); align-items: start; }
@media (min-width: 1024px) { .tk-griglia { grid-template-columns: minmax(0, 1.45fr) minmax(320px, 1fr); gap: 48px; } }

.tk-griglia-foto { display: grid; gap: 28px; grid-template-columns: minmax(0, 1fr); align-items: start; }
@media (min-width: 1024px) { .tk-griglia-foto { grid-template-columns: clamp(340px, 31vw, 400px) minmax(0, 1fr); gap: 56px; } }
.tk-ritratto { margin: 0; width: 100%; max-width: 420px; }
.tk-ritratto-foto { width: 100%; box-shadow: 0 18px 44px -18px rgba(26, 35, 50, .26); }
.tk-ritratto-didascalia { margin-top: 16px; padding-left: 14px; border-left: 2px solid #2EC4B6; }
.tk-iscrizione-colonna { margin-top: 28px; max-width: 480px; }

.tk-ritratto-medio { width: 104px; }
@media (min-width: 480px) { .tk-ritratto-medio { width: 136px; } }

.tk-relatore { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
.tk-relatore-nome { font-size: 17px; font-weight: 600; color: #1A2332; line-height: 1.3; }
.tk-relatore-ruolo { font-size: 14px; color: #4A5568; line-height: 1.5; }

.tk-fatti { display: flex; flex-wrap: wrap; gap: 8px; }
.tk-fatto {
  display: inline-flex; align-items: center; gap: 8px;
  background: #FFFFFF; border: 1px solid #D5DAE3; border-radius: 0;
  padding: 7px 14px; font-size: 13.5px; font-weight: 500; color: #1A2332;
}
.tk-fatto i { color: #1A9E92; font-size: 12.5px; }

.tk-titolo-sezione { font-family: var(--font-familjen), 'Familjen Grotesk', sans-serif; font-size: clamp(1.5rem, 3.4vw, 2.1rem); font-weight: 500; letter-spacing: -0.03em; color: #1A2332; line-height: 1.15; margin: 10px 0 14px; }
.tk-intro { font-size: 16.5px; line-height: 1.75; color: #4A5568; max-width: 780px; margin: 0 0 32px; }
.tk-testo { font-size: 15.5px; line-height: 1.75; color: #4A5568; max-width: 780px; }

.tk-temi { display: grid; gap: 18px; grid-template-columns: minmax(0, 1fr); }
@media (min-width: 720px) { .tk-temi { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (min-width: 1100px) { .tk-temi { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.tk-tema h3 { font-family: var(--font-familjen), 'Familjen Grotesk', sans-serif; font-size: 19px; font-weight: 500; color: #1A2332; margin: 14px 0 6px; line-height: 1.25; }
.tk-tema p { font-size: 14.5px; line-height: 1.65; color: #4A5568; margin: 0; }

.tk-spunti { list-style: none; padding: 0; margin: 0 0 18px; display: grid; gap: 10px; max-width: 780px; }
.tk-spunti li {
  display: flex; gap: 12px; align-items: flex-start;
  background: #FFFFFF; border: 1px solid #E8EDF3; border-radius: 0;
  padding: 14px 16px; font-size: 15px; line-height: 1.65; color: #1A2332;
}
.tk-spunti li i { color: #1A9E92; margin-top: 4px; flex-shrink: 0; }

.tk-nota { font-size: 14px; color: #4A5568; line-height: 1.65; }
.tk-nota a { color: #1A2332; font-weight: 500; text-decoration: underline; text-decoration-color: #2EC4B6; text-underline-offset: 3px; }

.tk-elenco { display: grid; gap: 32px; grid-template-columns: minmax(0, 1fr); }
@media (min-width: 900px) { .tk-elenco { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.tk-scheda { display: flex; flex-direction: column; gap: 14px; padding: 24px; text-decoration: none; color: inherit; }
`;
