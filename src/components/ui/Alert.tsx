import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { cx } from './cx';

const tones = {
  success: { icon: CircleCheck, className: 'bg-ok-soft text-ok' },
  warning: { icon: TriangleAlert, className: 'bg-warn-soft text-warn' },
  error: { icon: CircleAlert, className: 'bg-danger-soft text-danger' },
};

export function Alert({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  const { icon: Icon, className } = tones[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cx('flex items-start gap-2.5 rounded-[3px] px-4 py-3', className)}
    >
      <Icon aria-hidden size={20} className="mt-0.5 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
