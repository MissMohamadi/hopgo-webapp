import { cn } from '@/src/utils/cn';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-9 w-9',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
} as const;

export function BrandLogo({ size = 'md', showWordmark = true, className }: BrandLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap', className)}>
      <img
        src="/assets/aistudio/brand.png_78c4392d.png"
        alt="لوگوی هاپگو"
        referrerPolicy="no-referrer"
        className={cn(
          SIZE_CLASSES[size],
          'shrink-0 rounded-xl bg-plum-900 object-cover shadow-xs ring-1 ring-plum-800/10 dark:ring-cream/15'
        )}
      />
      {showWordmark && (
        <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
          <span className="text-xl font-extrabold tracking-tight text-plum-900 dark:text-cream">
            هاپگو
          </span>
        </span>
      )}
    </span>
  );
}
