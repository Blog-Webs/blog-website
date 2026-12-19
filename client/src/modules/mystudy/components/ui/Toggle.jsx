import { motion } from 'motion/react';
import { spring } from '../../config/motion';

export function Toggle({ checked, onChange, disabled = false, ariaLabel = 'Toggle switch' }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className="relative inline-flex items-center shrink-0 rounded-full p-[2px] cursor-pointer disabled:opacity-50 transition-colors"
      style={{
        width: 51,
        height: 31,
        background: checked ? 'var(--green)' : 'var(--fill-strong)',
        transitionDuration: '200ms',
      }}
    >
      <motion.span
        layout
        transition={spring.snappy}
        className="block rounded-full bg-white"
        style={{
          width: 27,
          height: 27,
          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)',
          marginLeft: checked ? 'auto' : 0,
        }}
        whileTap={{ width: 32 }}
      />
    </button>
  );
}

export default Toggle;
