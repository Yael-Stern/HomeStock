import { useId, type ReactNode } from 'react';

interface SectionProps {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}

/** A ruled chapter: the heading stands in its own column on wide screens. */
export function Section({ title, description, action, children }: SectionProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="grid gap-x-12 gap-y-6 border-t border-brand pt-5 lg:grid-cols-[15rem_1fr]"
    >
      <header className="flex flex-wrap items-start justify-between gap-4 lg:flex-col lg:justify-start">
        <div>
          <h2 id={titleId} className="text-3xl font-medium">
            {title}
          </h2>
          {description && <p className="mt-1 text-muted">{description}</p>}
        </div>
        {action}
      </header>
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
    </section>
  );
}
