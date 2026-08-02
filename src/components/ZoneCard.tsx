import { motion } from 'framer-motion';
import {
  BAND_META,
  type ZoneReading,
  cityOf,
  classifyHour,
  dayOffsetLabel,
  formatClock,
  regionOf,
} from '../lib/time';
import { cardPop, hover, springy, tap } from '../lib/motion';

interface Props {
  reading: ZoneReading;
  expanded: boolean;
  onToggle: () => void;
  onRemove?: () => void;
  onMakeHome?: () => void;
  isHome?: boolean;
  hour12: boolean;
}

export default function ZoneCard({
  reading,
  expanded,
  onToggle,
  onRemove,
  onMakeHome,
  isHome = false,
  hour12,
}: Props) {
  const band = BAND_META[reading.band];
  const dayLabel = dayOffsetLabel(reading.dayOffset);
  const panelId = `zone-panel-${reading.zone.replace(/[^a-zA-Z0-9]/g, '-')}`;

  return (
    <motion.article
      layout
      layoutId={`zone-${reading.zone}`}
      variants={cardPop}
      initial="hidden"
      animate="show"
      exit="exit"
      transition={springy}
      className={[
        'glass relative overflow-hidden p-5',
        isHome ? 'ring-1 ring-accent/40' : '',
      ].join(' ')}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-accent/15 blur-3xl"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-lg font-semibold">{cityOf(reading.zone)}</h3>
            {isHome && (
              <span className="rounded-full border border-accent/40 bg-accent/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-accent-soft">
                Home
              </span>
            )}
          </div>
          <p className="truncate text-xs text-white/40">
            {regionOf(reading.zone)} · {reading.offsetLabel}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onMakeHome && (
            <motion.button
              type="button"
              onClick={onMakeHome}
              whileTap={tap}
              whileHover={hover}
              transition={springy}
              aria-label={`Swap ${cityOf(reading.zone)} with the home timezone`}
              className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-white/55 hover:border-accent/50 hover:text-white"
            >
              <SwapIcon />
            </motion.button>
          )}
          {onRemove && (
            <motion.button
              type="button"
              onClick={onRemove}
              whileTap={tap}
              whileHover={hover}
              transition={springy}
              aria-label={`Remove ${cityOf(reading.zone)}`}
              className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-white/45 hover:border-rose-400/50 hover:text-rose-300"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </motion.button>
          )}
        </div>
      </div>

      <div className="relative mt-4 flex items-end gap-3">
        <p className="tabular text-4xl font-semibold leading-none">
          {formatClock(reading.hour, reading.minute, hour12)}
        </p>
        {dayLabel && (
          <span className="mb-1 rounded-full border border-white/[0.12] bg-white/[0.05] px-2 py-0.5 text-[11px] text-white/60">
            {dayLabel}
          </span>
        )}
      </div>

      <p className="relative mt-1 text-sm text-white/45">{reading.date}</p>

      <div
        className={`relative mt-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${band.chip} ${band.text}`}
      >
        <span className={`h-2 w-2 rounded-full ${band.dot}`} aria-hidden="true" />
        <span>{band.label}</span>
        <span className="text-white/35">· {band.description}</span>
      </div>

      <DayStrip minutes={reading.minutes} />

      <motion.button
        type="button"
        onClick={onToggle}
        whileTap={tap}
        transition={springy}
        aria-expanded={expanded}
        aria-controls={panelId}
        className="relative mt-4 w-full rounded-xl border border-white/10 bg-white/[0.03] py-2 text-xs text-white/55 hover:text-white"
      >
        {expanded ? 'Hide hourly breakdown' : 'Show hourly breakdown'}
      </motion.button>

      {expanded && (
        <motion.div
          id={panelId}
          layout
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="relative mt-4 overflow-hidden"
        >
          <HourGrid reading={reading} hour12={hour12} />
        </motion.div>
      )}
    </motion.article>
  );
}

/** Twenty-four coloured slivers: a day at a glance, with "now" marked. */
function DayStrip({ minutes }: { minutes: number }) {
  const activeHour = Math.floor(minutes / 60);
  return (
    <div className="relative mt-4 flex h-3 items-center gap-[2px]" aria-hidden="true">
      {Array.from({ length: 24 }, (_, h) => {
        const band = classifyHour(h);
        const tone =
          band === 'work'
            ? 'bg-emerald-400/75'
            : band === 'waking'
              ? 'bg-amber-400/55'
              : 'bg-white/20';
        return (
          <span
            key={h}
            className={[
              'flex-1 rounded-[2px] transition-all',
              tone,
              h === activeHour ? 'h-3 bg-white shadow-glow' : 'h-1.5',
            ].join(' ')}
          />
        );
      })}
    </div>
  );
}

function HourGrid({ reading, hour12 }: { reading: ZoneReading; hour12: boolean }) {
  const activeHour = reading.hour;
  return (
    <div className="glass-inset grid grid-cols-6 gap-1.5 p-3">
      {Array.from({ length: 24 }, (_, h) => {
        const band = BAND_META[classifyHour(h)];
        const isActive = h === activeHour;
        return (
          <div
            key={h}
            title={`${formatClock(h, 0, hour12)} — ${band.label}`}
            className={[
              'tabular rounded-lg border px-1 py-1.5 text-center text-[11px]',
              band.chip,
              isActive ? 'border-white/70 text-white' : `${band.text} border-transparent`,
            ].join(' ')}
          >
            {String(h).padStart(2, '0')}
          </div>
        );
      })}
    </div>
  );
}

function SwapIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 8h13" />
      <path d="m14 5 3 3-3 3" />
      <path d="M20 16H7" />
      <path d="m10 13-3 3 3 3" />
    </svg>
  );
}
