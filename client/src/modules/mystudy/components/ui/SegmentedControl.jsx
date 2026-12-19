import { motion } from 'motion/react';
import { spring } from '../../config/motion';

export function SegmentedControl({
  options = [],
  value,
  onChange,
  layoutId = 'ms-segment-thumb',
  size = 'md',
  className = '',
  ariaLabel = 'Options',
}) {
  const pad = size === 'sm' ? 'px-3 py-1.5 text-[13px]' : 'px-4 py-2 text-[14px]';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center p-1 rounded-full relative ${className}`}
      style={{ background: 'var(--fill)' }}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 font-medium rounded-full transition-colors cursor-pointer whitespace-nowrap min-h-[34px] ${pad}`}
            style={{ color: active ? 'var(--text)' : 'var(--text-secondary)' }}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={spring.snappy}
                className="absolute inset-0 rounded-full -z-10"
                style={{
                  background: 'var(--bg-elevated)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              />
            )}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedControl;
