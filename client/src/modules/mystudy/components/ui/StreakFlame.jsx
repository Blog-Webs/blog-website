import { Flame } from 'lucide-react';
import { motion } from 'motion/react';
import { spring } from '../../config/motion';

export function StreakFlame({ streak = 0, studiedToday = false, compact = false }) {
  const atRisk = streak > 0 && !studiedToday;

  return (
    <div className="flex items-center gap-3">
      <motion.div
        key={streak}
        initial={{ scale: 1.28 }}
        animate={{ scale: 1 }}
        transition={spring.bouncy}
        className={`ms-squircle ${studiedToday ? 'ms-breathe' : ''}`}
        style={{
          width: compact ? 38 : 52,
          height: compact ? 38 : 52,
          background: studiedToday
            ? 'rgba(255, 149, 0, 0.18)'
            : 'var(--fill)',
          opacity: atRisk ? 0.65 : 1,
        }}
      >
        <Flame
          size={compact ? 20 : 28}
          strokeWidth={1.9}
          style={{
            color: streak > 0 ? 'var(--orange)' : 'var(--text-tertiary)',
            fill: studiedToday ? 'var(--orange)' : 'transparent',
            fillOpacity: studiedToday ? 0.32 : 0,
          }}
        />
      </motion.div>

      <div className="min-w-0">
        <div className="flex items-baseline gap-1.5">
          <span
            className={`font-bold ms-tabular leading-none ${compact ? 'text-[20px]' : 'text-[30px]'}`}
            style={{ color: 'var(--text)' }}
          >
            {streak}
          </span>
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
