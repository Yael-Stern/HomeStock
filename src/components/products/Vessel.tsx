import { useId } from 'react';
import { cx } from '@/components/ui/cx';
import { categoryStyle, type VesselShape } from './categoryStyle';

/** Drawn on a 100 by 110 canvas and standing on its bottom edge. `top` is where filling ends. */
const shapes: Record<VesselShape, { body: string; lid: string; top: number; labelY: string }> = {
  jar: {
    body: 'M24 26h52q10 5 10 16v56q0 12-12 12H26q-12 0-12-12V42q0-11 10-16z',
    lid: 'M24 10h52a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H24a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z',
    top: 30,
    labelY: '66%',
  },
  bottle: {
    body: 'M41 14h18v18q0 6 8 11 9 6 9 18v39q0 10-10 10H34q-10 0-10-10V61q0-12 9-18 8-5 8-11z',
    lid: 'M41 2h18a2 2 0 0 1 2 2v10H39V4a2 2 0 0 1 2-2z',
    top: 34,
    labelY: '72%',
  },
  carton: {
    body: 'M22 36 34 18h32l12 18v68q0 6-6 6H28q-6 0-6-6z',
    lid: 'M34 8h32v10H34z',
    top: 36,
    labelY: '66%',
  },
  tin: {
    body: 'M18 32h64v72q0 6-6 6H24q-6 0-6-6z',
    lid: 'M20 24h60a4 4 0 0 1 4 4v4H16v-4a4 4 0 0 1 4-4z',
    top: 34,
    labelY: '66%',
  },
};

const BOTTOM = 110;

interface VesselProps {
  category: string;
  /** From 0 to 1. Leave out for a picture that shows no quantity. */
  level?: number;
  /** Marks the minimum quantity, at half the height. */
  showMinimum?: boolean;
  className?: string;
}

/** Decorative: the quantity and the stock state always appear as text next to it. */
export function Vessel({ category, level = 0.75, showMinimum = false, className }: VesselProps) {
  const { icon: Icon, shape, color } = categoryStyle(category);
  const { body, lid, top, labelY } = shapes[shape];
  const clipId = useId();
  const middle = (top + BOTTOM) / 2;

  return (
    <span aria-hidden className={cx('relative inline-block aspect-[100/110] shrink-0', className)}>
      <svg viewBox="0 0 100 110" className="block size-full overflow-visible">
        <clipPath id={clipId}>
          <path d={body} />
        </clipPath>
        <path d={body} fill="#fffaf0" />
        <g clipPath={`url(#${clipId})`}>
          <rect
            y={top}
            width="100"
            height={BOTTOM - top}
            fill={color}
            style={{ transform: `scaleY(${level})`, transformOrigin: `0 ${BOTTOM}px` }}
            className="transition-transform duration-500 ease-out"
          />
          <rect x="70" width="7" height="110" fill="#fff" opacity="0.3" />
          {showMinimum && (
            <path d={`M0 ${middle}h100`} stroke="#5a3d2b" strokeWidth="1.2" strokeDasharray="3 3" />
          )}
        </g>
        <path d={body} fill="none" stroke="#5a3d2b" strokeOpacity="0.55" strokeWidth="1.5" />
        <path d={lid} fill="#6b4831" />
      </svg>
      <span
        className="absolute left-1/2 grid aspect-square w-[38%] -translate-1/2 place-items-center rounded-full bg-surface text-brand ring-1 ring-brand/20"
        style={{ top: labelY }}
      >
        <Icon className="size-[58%]" strokeWidth={1.5} />
      </span>
    </span>
  );
}
