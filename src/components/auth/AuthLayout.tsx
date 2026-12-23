import type { ReactNode } from 'react';
import { Brand } from '@/components/ui/Brand';
import { PantryScene } from '@/components/ui/PantryScene';

/** The frame of every screen outside the main navigation. */
export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.15fr]">
      <main className="mx-auto flex w-full max-w-md animate-rise flex-col justify-center gap-8 px-5 py-10">
        <Brand />
        <h1 className="text-5xl leading-none font-medium sm:text-6xl">{title}</h1>
        {children}
      </main>
      <div
        aria-hidden
        className="hidden bg-sand lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:items-center lg:justify-end lg:gap-8 lg:pt-12"
      >
        <p className="max-w-lg px-8 text-center font-display text-5xl leading-tight text-balance">
          לדעת מה יש בבית, לפני שיוצאים לקנות.
        </p>
        <PantryScene className="min-h-0 w-full max-w-lg flex-1" />
      </div>
    </div>
  );
}
