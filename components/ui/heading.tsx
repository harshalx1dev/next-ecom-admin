interface HeadingProps {
  title: string;
  description: string;
}

// Titles like "Orders (12)" show the count as a quiet mono figure next to the title.
const splitCount = (title: string) => {
  const match = title.match(/^(.*?)\s*\((\d+)\)$/);
  return match ? { text: match[1], count: match[2] } : { text: title, count: null };
};

export const Heading = ({ title, description }: HeadingProps) => {
  const { text, count } = splitCount(title);

  return (
    <div className="min-w-0">
      <h1 className="font-display flex flex-wrap items-baseline gap-x-3 text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-balance">
        {text}
        {count !== null && (
          <span
            className="num text-muted-foreground text-[0.5em] font-medium tracking-normal"
            aria-label={`${count} items`}
          >
            {count}
          </span>
        )}
      </h1>
      <p className="text-muted-foreground mt-1.5 max-w-[60ch] text-[15px]">{description}</p>
    </div>
  );
};

export const SectionHeading = ({ title, description }: HeadingProps) => {
  return (
    <div className="min-w-0">
      <h2 className="font-display text-[1.375rem] leading-tight font-semibold tracking-[-0.02em]">
        {title}
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">{description}</p>
    </div>
  );
};
