export interface Note {
  slug: string;
  title: string;
  /** ISO month, shown as written. */
  date: string;
  /** Paragraphs, in order. */
  body: string[];
  /** Turns the first occurrence of `text` in the body into a link. */
  link?: { text: string; href: string };
}

/** Short notes for the home page. Written in Norwegian only, so they live here
 *  rather than in the translated messages; both locales render the same text. */
export const NOTES_LANGUAGE = "no";

export const notes: Note[] = [
  {
    slug: "ai-agenter",
    title: "Slik bruker vi AI-agenter",
    date: "2026-11",
    body: [
      "Alle utviklerne i Outlet Group bruker Claude Code. Enkle issues går rett til en agent, som lager en PR. Agentene oppdaterer også avhengigheter og lager sikkerhetsfikser.",
      "Etter at vi begynte med dette, har vi sett en massiv økning i antall endringer og PR-er. Ting vi før utsatte, blir nå gjort med en gang.",
    ],
  },
  {
    slug: "unge-ledere",
    title: "Unge ledere",
    date: "2026-09",
    body: [
      "I september startet jeg i Unge ledere, Agenda Vestlandets toårige program for 35 ledere i bergensområdet. Ledelse er lett å nedprioritere når hverdagen er full. Programmet gir meg faste stopp for å tenke over hvordan jeg leder, og et nettverk å lære av.",
    ],
    link: {
      text: "Unge ledere",
      href: "https://www.sparebankennorge.no/agendavestlandet/unge-ledere",
    },
  },
  {
    slug: "hvorfor-jeg-fortsatt-koder",
    title: "Hvorfor jeg fortsatt koder",
    date: "2026-03",
    body: [
      "Det er vanskelig å vurdere et arkitekturvalg eller et AI-verktøy man aldri har brukt selv. Derfor bygger jeg jevnlig noe på egen hånd, som prosjektene på denne siden. Det gjør meg også til en bedre sparringspartner for utviklerne.",
    ],
  },
];
