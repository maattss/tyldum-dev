interface EducationEntryProps {
  title: string;
  place: string;
  period: string;
  description?: string;
}

/** One line of education or a course: what, where and when. */
export function EducationEntry({ title, place, period, description }: EducationEntryProps) {
  return (
    <article className="print:break-inside-avoid">
      <div className="flex flex-col gap-0.5 print:text-[14px] sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <div>
          <h3 className="inline font-semibold">{title}</h3>
          <span>, {place}</span>
        </div>
        <p className="shrink-0 font-mono text-[13px] text-muted-foreground print:text-[11px]">{period}</p>
      </div>
      {description && (
        <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground print:mt-0 print:text-[12.5px] print:leading-snug">{description}</p>
      )}
    </article>
  );
}
