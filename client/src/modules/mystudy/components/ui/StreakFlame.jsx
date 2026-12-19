import { motion } from 'motion/react';
import { spring } from '../../config/motion';
import { TelegramEmoji } from './TelegramEmoji';

export function StreakFlame({ streak = 0, studiedToday = false, compact = false }) {
  const atRisk = streak > 0 && !studiedToday;
  const active = streak > 0;

  return (
    <div className="flex items-center gap-3">
      <motion.div
        key={streak}
        initial={{ scale: 1.28 }}
        animate={
          active
            ? {
                scale: [1, 1.07, 1],
                boxShadow: studiedToday
                  ? [
                      '0 0 0 rgba(255,149,0,0)',
                      '0 0 18px rgba(255,149,0,0.45)',
                      '0 0 0 rgba(255,149,0,0)',
                    ]
                  : [
                      '0 0 0 rgba(255,149,0,0)',
                      '0 0 12px rgba(255,149,0,0.28)',
                      '0 0 0 rgba(255,149,0,0)',
                    ],
              }
            : { scale: 1 }
        }
        transition={
          active
            ? {
                scale: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' },
                boxShadow: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' },
              }
            : spring.bouncy
        }
        whileHover={{ scale: 1.14 }}
        className="ms-squircle relative flex items-center justify-center shrink-0"
        style={{
          width: compact ? 38 : 52,
          height: compact ? 38 : 52,
          background: active
            ? studiedToday
              ? 'rgba(255, 149, 0, 0.22)'
              : 'rgba(255, 149, 0, 0.14)'
            : 'var(--fill)',
          opacity: active ? 1 : 0.72,
        }}
      >
        <TelegramEmoji
          char="🔥"
          size={compact ? 24 : 34}
          animated
          interactive={false}
          label="Streak flame"
        />
      </motion.div>

      <div className="min-w-0">
        <div className="flex items-baseline gap-1.5">
          <motion.span
            key={streak}
            initial={{ y: -6, opacity: 0.5, scale: 1.2 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={spring.bouncy}
            className={`font-bold ms-tabular leading-none inline-block ${compact ? 'text-[20px]' : 'text-[30px]'}`}
            style={{ color: 'var(--text)' }}
          >
            {streak}
          </motion.span>
          <span className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            day streak
          </span>
        </div>
        {!compact && (
          <p className="text-[12px] mt-1" style={{ color: atRisk ? 'var(--orange)' : 'var(--text-secondary)' }}>
            {atRisk
              ? `Study today to keep your ${streak}-day streak`
              : studiedToday
                ? 'Active today. Keep going.'
                : 'Start studying to light your streak.'}
          </p>
        )}
      </div>
    </div>
  );
}

export default StreakFlame;
