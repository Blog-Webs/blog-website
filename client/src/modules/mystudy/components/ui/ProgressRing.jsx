import { motion } from 'motion/react';
import { easeOut } from '../../config/motion';

export function ProgressRing({
  progress = 0,
  size = 48,
  strokeWidth = 5,
  color = 'var(--blue)',
  trackColor = 'var(--fill)',
  children,
}) {
  const pct = Math.max(0, Math.min(100, Number(progress) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`${Math.round(pct)}% complete`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.9, ease: easeOut }}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center ms-tabular">
          {children}
        </div>
      )}
    </div>
  );
}

/**
 * Concentric Apple Fitness-style Activity Rings for Today dashboard.
 * Smooth sweep-in + subtle ambient breathing glow so the rings feel alive.
 * rings: [{ value: 0..100, color, label }]
 */
export function ActivityRings({ rings = [], size = 148, strokeWidth = 11 }) {
  const gap = 5;

  return (
    <motion.div
      className="relative inline-flex items-center justify-center shrink-0"
      whileHover={{ scale: 1.04 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
    >
      <motion.svg
        width={size}
        height={size}
        className="-rotate-90 shrink-0"
        role="img"
        aria-label="Daily study activity rings"
        animate={{ rotate: [-90, -87, -90] }}
        transition={{ repeat: Infinity, duration: 7, ease: 'easeInOut' }}
      >
        {rings.map((ring, idx) => {
          const radius = size / 2 - strokeWidth / 2 - idx * (strokeWidth + gap);
          if (radius <= 6) return null;
          const circumference = 2 * Math.PI * radius;
          const pct = Math.max(0, Math.min(100, Number(ring.value) || 0));
          const offset = circumference - (pct / 100) * circumference;

          return (
            <g key={ring.label || idx}>
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={ring.color}
                strokeOpacity={0.18}
                strokeWidth={strokeWidth}
              />
              <motion.circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={ring.color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference, strokeOpacity: 0.85 }}
                animate={{
                  strokeDashoffset: offset,
                  strokeOpacity: [0.88, 1, 0.88],
                }}
                transition={{
                  strokeDashoffset: { duration: 1.05, delay: idx * 0.14, ease: easeOut },
                  strokeOpacity: {
                    repeat: Infinity,
                    duration: 2.6 + idx * 0.4,
                    ease: 'easeInOut',
                  },
                }}
                style={{
                  filter: `drop-shadow(0 0 6px color-mix(in srgb, ${ring.color} 55%, transparent))`,
                }}
              />
            </g>
          );
        })}
      </motion.svg>
    </motion.div>
  );
}

export default ProgressRing;
