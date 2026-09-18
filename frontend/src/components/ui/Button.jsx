import { cx } from '@/lib/utils';

export default function Button({ children, variant = 'primary', className = '', ...props }) {
  return (
    <button
      className={cx(
        'h-9 px-3.5 rounded-lg text-sm font-semibold transition-all active:scale-[.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2',
        variant === 'primary' && 'bg-accent text-textPrimary hover:brightness-95',
        variant === 'outline' && 'border border-textSecondary text-textSecondary hover:bg-nested',
        variant === 'ghost' && 'text-textSecondary hover:bg-nested',
        variant === 'danger' && 'bg-danger text-white hover:brightness-95',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
