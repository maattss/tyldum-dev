export interface TextLink {
  text: string;
  href: string;
}

export const linkClass = "text-primary underline decoration-1 underline-offset-4 hover:decoration-2";

/** Profile links: same underline, but in the text colour. */
export const profileLinkClass =
  "text-foreground underline decoration-1 underline-offset-4 hover:decoration-2";

/** Renders `text` with the first occurrence of each link's text as a link. */
export function LinkedText({ text, links }: { text: string; links: TextLink[] }) {
  const [target, ...rest] = links;
  if (!target) return text;
  const at = text.indexOf(target.text);
  if (at < 0) return <LinkedText text={text} links={rest} />;
  return (
    <>
      <LinkedText text={text.slice(0, at)} links={rest} />
      <a href={target.href} className={linkClass}>
        {target.text}
      </a>
      <LinkedText text={text.slice(at + target.text.length)} links={rest} />
    </>
  );
}
