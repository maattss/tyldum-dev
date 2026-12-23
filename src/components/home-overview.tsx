import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { parseCvExperienceItems } from "@/lib/content-schemas";
import { SectionHeading } from "./section-heading";

interface Note {
  slug: string;
  title: string;
  /** ISO month, shown as written. */
  date: string;
  body: string[];
  /** Turns the first occurrence of each `text` in a paragraph into a link. */
  links: { text: string; href: string }[];
}

const link = "text-primary underline decoration-1 underline-offset-4 hover:decoration-2";

/** Renders `text` with the first occurrence of each target's text as a link. */
function withLinks(text: string, targets: Note["links"]): ReactNode {
  const [target, ...rest] = targets;
  if (!target) return text;
  const at = text.indexOf(target.text);
  if (at < 0) return withLinks(text, rest);
  return (
    <>
      {withLinks(text.slice(0, at), rest)}
      <a href={target.href} className={link}>
        {target.text}
      </a>
      {withLinks(text.slice(at + target.text.length), rest)}
    </>
  );
}

/** Notes, a short look at the CV (drawn from the same messages as the CV page
 *  so the two never drift), then projects. */
export async function HomeOverview({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const cv = await getTranslations("cv");
  const notes = t.raw("notes.items") as Note[];
  const projects = t.raw("projects.items") as {
    name: string;
    description: string;
    url: string;
    source: string;
  }[];
  const jobs = parseCvExperienceItems(cv.raw("experience.items"), locale).slice(0, 4);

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
                  <p key={index}>{withLinks(paragraph, note.links)}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="home-experience" className="pb-12">
        <SectionHeading id="home-experience">{cv("experience.title")}</SectionHeading>
        <ul className="mt-4 space-y-3.5">
          {jobs.map((job) => (
            <li key={`${job.company}-${job.period}`} className="flex gap-3.5 leading-relaxed">
              <span className="font-mono text-muted-foreground" aria-hidden="true">
                -
              </span>
              <span className="min-w-0 flex-1">
                <strong className="font-semibold">{job.role}</strong>, {job.company}{" "}
                <span className="whitespace-nowrap font-mono text-[13px] text-muted-foreground">
                  ({job.period})
                </span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[15px]">
          <Link href="/cv" className={link}>
            {t("fullCv")}
          </Link>
        </p>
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
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
