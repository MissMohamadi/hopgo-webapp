import type { ReactNode } from 'react';
import { cn } from '@/src/utils/cn';

interface EmptyStateProps {
  illustration?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  illustration,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-plum-800/10 bg-white/80 px-6 py-10 text-center dark:border-cream/12 dark:bg-plum-900/60',
        className
      )}
    >
      {illustration && <div className="mb-4 max-w-[160px]">{illustration}</div>}
      <h3 className="text-lg font-extrabold text-plum-900 dark:text-cream">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-7 text-plum-800/72 dark:text-cream/72">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
