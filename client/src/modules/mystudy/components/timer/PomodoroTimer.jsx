import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { ProgressRing } from '../ui/ProgressRing';
import { Button } from '../ui/Button';
import { SegmentedControl } from '../ui/SegmentedControl';

const MODES = [
  { value: 'focus', label: 'Focus 25m', seconds: 25 * 60, color: 'var(--blue)' },
  { value: 'break', label: 'Break 5m', seconds: 5 * 60, color: 'var(--green)' },
];

export function PomodoroTimer({ onCompleteSession }) {
  const [mode, setMode] = useState('focus');
  const activeMode = MODES.find((m) => m.value === mode) || MODES[0];
  const [remaining, setRemaining] = useState(activeMode.seconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setRunning(false);
    setRemaining(activeMode.seconds);
  }, [mode, activeMode.seconds]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (mode === 'focus') {
            onCompleteSession?.(25);
          }
          return activeMode.seconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, mode, activeMode.seconds, onCompleteSession]);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const pct = ((activeMode.seconds - remaining) / activeMode.seconds) * 100;
  const lowTime = running && remaining <= 10;

  return (
    <div className="flex flex-col items-center text-center gap-4">
      <SegmentedControl
        layoutId="ms-pomodoro-mode"
        size="sm"
        value={mode}
        onChange={setMode}
        options={MODES.map((m) => ({ value: m.value, label: m.label }))}
        ariaLabel="Timer mode"
      />

      <motion.div
        animate={
          lowTime
            ? {
                scale: [1, 1.06, 1],
                filter: [
                  'drop-shadow(0 0 8px rgba(255,59,48,0.4))',
                  'drop-shadow(0 0 22px rgba(255,59,48,0.85))',
                  'drop-shadow(0 0 8px rgba(255,59,48,0.4))',
                ],
              }
            : running
              ? {
                  scale: [1, 1.03, 1],
                  filter: [
                    `drop-shadow(0 0 6px color-mix(in srgb, ${activeMode.color} 30%, transparent))`,
                    `drop-shadow(0 0 18px color-mix(in srgb, ${activeMode.color} 60%, transparent))`,
                    `drop-shadow(0 0 6px color-mix(in srgb, ${activeMode.color} 30%, transparent))`,
                  ],
                }
              : {
                  scale: [1, 1.018, 1],
                  filter: `drop-shadow(0 0 10px color-mix(in srgb, ${activeMode.color} 22%, transparent))`,
                }
        }
        transition={{
          repeat: Infinity,
          duration: lowTime ? 0.9 : running ? 2.2 : 3.6,
          ease: 'easeInOut',
        }}
        className="rounded-full"
      >
        <ProgressRing
          progress={pct}
          size={136}
          strokeWidth={10}
          color={lowTime ? 'var(--red)' : activeMode.color}
        >
          <div>
            <div className="text-[28px] font-bold ms-tabular leading-none" style={{ color: 'var(--text)' }}>
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
            <div className="text-[11px] font-medium mt-1 uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
              {mode === 'focus' ? 'Focus' : 'Break'}
            </div>
          </div>
        </ProgressRing>
      </motion.div>

      <div className="flex items-center gap-2">
        <Button
          size="sm"
          onClick={() => setRunning((r) => !r)}
        >
          {running ? <Pause size={15} /> : <Play size={15} />}
          <span>{running ? 'Pause' : 'Start'}</span>
        </Button>

        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setRunning(false);
            setRemaining(activeMode.seconds);
          }}
          aria-label="Reset timer"
        >
          <RotateCcw size={15} />
        </Button>
      </div>
    </div>
  );
}

export default PomodoroTimer;
