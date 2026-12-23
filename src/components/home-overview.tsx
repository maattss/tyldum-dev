import { getTranslations } from "next-intl/server";
import { LinkedText, linkClass as link, type TextLink } from "./linked-text";
import { SectionHeading } from "./section-heading";

interface Note {
  slug: string;
  title: string;
  /** ISO month, shown as written. */
  date: string;
  body: string[];
  /** Turns the first occurrence of each `text` in a paragraph into a link. */
  links: TextLink[];
}

/** The newest notes only, so the page does not grow with every note. */
const MAX_NOTES = 5;

/** Notes, then projects. */
export async function HomeOverview() {
  const t = await getTranslations("home");
  const notes = (t.raw("notes.items") as Note[]).slice(0, MAX_NOTES);
  const projects = t.raw("projects.items") as {
    name: string;
    description: string;
    /** What it is built with, kept to a few names. */
    stack: string;
    url: string;
    source: string;
  }[];

  return (
    <>
      <section aria-labelledby="home-notes" className="pb-12">
        <SectionHeading id="home-notes">{t("notes.title")}</SectionHeading>
        <div className="mt-4 space-y-7">
          {notes.map((note) => (
            <article key={note.slug} id={note.slug}>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-semibold">{note.title}</h3>
                <time dateTime={note.date} className="shrink-0 font-mono text-[13px] text-muted-foreground">
                  {note.date}
                </time>
              </div>
              <div className="mt-1 space-y-3 text-[15px] leading-relaxed text-muted-foreground">
                {note.body.map((paragraph, index) => (
                  <p key={index}><LinkedText text={paragraph} links={note.links} /></p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="home-projects" className="pb-24">
        <SectionHeading id="home-projects">{t("projects.title")}</SectionHeading>
        <div className="mt-4 space-y-6">
          {projects.map((project) => (
            <article key={project.name}>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-semibold">
                  {project.url ? (
                    <a href={project.url} className={link}>
                      {project.name}
                    </a>
                  ) : (
                    project.name
                  )}
                </h3>
                {project.source && (
                  <a
                    href={project.source}
                    // Every project has a "source" link; say which one this is.
                    aria-label={`${t("projects.source")}: ${project.name}`}
                    className={`shrink-0 font-mono text-[13px] ${link}`}
                  >
                    {t("projects.source")}
                  </a>
                )}
              </div>
              <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">
                {project.description}
              </p>
              <p className="mt-1 font-mono text-[13px] text-muted-foreground">{project.stack}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
