import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 lg:mb-12">
      <div className="min-w-0">
        <h1 className="text-5xl leading-none font-medium break-words sm:text-6xl lg:text-7xl">{title}</h1>
        {description && <p className="mt-3 text-lg text-muted">{description}</p>}
      </div>
      {actions}
    </header>
  );
}
