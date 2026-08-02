import { motion } from 'framer-motion';
import { formatClock } from '../lib/time';
import { hover, springy, tap } from '../lib/motion';

interface Props {
  minutes: number;
  onChange: (minutes: number) => void;
  onNow: () => void;
  hour12: boolean;
  zoneLabel: string;
}

const STEP = 5;

/** Slider across a full day (00:00 – 23:55 in five-minute steps). */
export default function TimeSlider({ minutes, onChange, onNow, hour12, zoneLabel }: Props) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const percent = (minutes / (24 * 60 - STEP)) * 100;

  return (
    <div className="glass p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/45">
            Reference time · {zoneLabel}
          </p>
          <p className="tabular mt-1 text-4xl font-semibold leading-none sm:text-5xl">
            {formatClock(hour, minute, hour12)}
          </p>
        </div>

        <motion.button
          type="button"
          onClick={onNow}
          whileTap={tap}
          whileHover={hover}
          transition={springy}
          className="rounded-full border border-white/[0.12] bg-white/[0.05] px-4 py-2 text-sm text-white/75 hover:border-accent/50 hover:text-white"
        >
          Jump to now
        </motion.button>
      </div>

      <div className="relative mt-6">
        {/* Filled portion of the track, drawn under the native input. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent-soft to-accent-cyan"
            style={{ width: `${percent}%` }}
          />
        </div>

        <input
          type="range"
          min={0}
          max={24 * 60 - STEP}
          step={STEP}
          value={minutes}
          onChange={(e) => onChange(Number(e.target.value))}
          className="slider relative w-full cursor-grab"
          aria-label={`Reference time in ${zoneLabel}`}
          aria-valuetext={formatClock(hour, minute, hour12)}
        />
      </div>

      <div className="mt-3 flex justify-between text-[11px] tabular text-white/30">
        {['00:00', '06:00', '12:00', '18:00', '23:55'].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </div>
  );
}
