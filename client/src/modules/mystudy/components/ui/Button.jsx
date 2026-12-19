import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { spring } from '../../config/motion';

const VARIANTS = {
  primary: {
    background: 'var(--blue)',
    color: '#ffffff',
  },
  secondary: {
    background: 'var(--fill)',
    color: 'var(--blue)',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--text-secondary)',
  },
  danger: {
    background: 'rgba(255, 59, 48, 0.14)',
    color: 'var(--red)',
  },
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  pill = true,
  className = '',
  style,
  type = 'button',
  ...props
}) {
  const sizeClass =
    size === 'sm'
      ? 'px-3.5 text-[13px] min-h-[36px] gap-1.5'
      : size === 'lg'
        ? 'px-6 text-[16px] min-h-[48px] gap-2'
        : 'px-4.5 text-[15px] min-h-[44px] gap-2';

  const radius = pill ? 'rounded-full' : 'rounded-[var(--r-sm)]';

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      whileTap={disabled || loading ? undefined : { scale: 0.97 }}
      transition={spring.snappy}
      className={`inline-flex items-center justify-center font-semibold select-none transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${sizeClass} ${radius} ${className}`}
      style={{ ...VARIANTS[variant], ...style }}
      {...props}
    >
      <span className={`inline-flex items-center gap-2 ${loading ? 'opacity-0' : 'opacity-100'}`}>
        {children}
      </span>
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <Loader2 size={16} className="animate-spin" />
        </span>
      )}
    </motion.button>
  );
}

export default Button;
