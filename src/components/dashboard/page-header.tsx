export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#8ef0c8]">
          <span className="size-1.5 animate-blink bg-[#8ef0c8]" />
          {eyebrow}
        </p>
        <h1 className="mt-2 font-pixel-display text-3xl font-bold leading-tight text-white sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#a89fc6]">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}