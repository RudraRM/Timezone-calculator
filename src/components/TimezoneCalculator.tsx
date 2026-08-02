import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import TimezoneSelect, { buildZoneOptions } from './TimezoneSelect';
import TimeSlider from './TimeSlider';
import ZoneCard from './ZoneCard';
import { usePersistentState } from '../lib/storage';
import { fadeUp, hover, springy, stagger, tap } from '../lib/motion';
import {
  BAND_META,
  cityOf,
  formatOffset,
  instantFromZonedTime,
  listTimeZones,
  localTimeZone,
  nowMinutesIn,
  offsetMinutesAt,
  readZone,
  todayInZone,
} from '../lib/time';

const DEFAULT_TARGETS = ['America/New_York', 'Europe/London', 'Asia/Tokyo'];

export default function TimezoneCalculator() {
  const zones = useMemo(() => listTimeZones(), []);
  const home0 = useMemo(() => localTimeZone(), []);

  const [home, setHome] = usePersistentState<string>('tz.home', home0);
  const [targets, setTargets] = usePersistentState<string[]>('tz.targets', DEFAULT_TARGETS);
  const [minutes, setMinutes] = usePersistentState<number>('tz.minutes', nowMinutesIn(home0));
  const [hour12, setHour12] = usePersistentState<boolean>('tz.hour12', false);
  const [expanded, setExpanded] = useState<string | null>(null);

  // Reference date is "today" in the home zone; the slider only moves the clock.
  const [day, setDay] = useState(() => todayInZone(home0));

  useEffect(() => {
    setDay(todayInZone(home));
  }, [home]);

  const instant = useMemo(
    () => instantFromZonedTime(home, day.year, day.month, day.day, minutes),
    [home, day, minutes],
  );

  const options = useMemo(
    () => buildZoneOptions(zones, (z) => formatOffset(offsetMinutesAt(z, new Date()))),
    [zones],
  );

  const validTargets = useMemo(
    () => targets.filter((z) => z !== home && zones.includes(z)),
    [targets, home, zones],
  );

  const homeReading = useMemo(
    () => readZone(home, instant, home, hour12),
    [home, instant, hour12],
  );

  const targetReadings = useMemo(
    () => validTargets.map((zone) => readZone(zone, instant, home, hour12)),
    [validTargets, instant, home, hour12],
  );

  const workingCount = targetReadings.filter((r) => r.band === 'work').length;
  const totalZones = targetReadings.length + 1;
  const workingTotal = workingCount + (homeReading.band === 'work' ? 1 : 0);

  function addTarget(zone: string) {
    setTargets((prev) => (prev.includes(zone) || zone === home ? prev : [...prev, zone]));
  }

  function removeTarget(zone: string) {
    setTargets((prev) => prev.filter((z) => z !== zone));
    setExpanded((e) => (e === zone ? null : e));
  }

  /** Swap a target with the home zone, keeping the same absolute instant. */
  function makeHome(zone: string) {
    const previousHome = home;
    const wc = readZone(zone, instant, home, hour12);
    setTargets((prev) => [previousHome, ...prev.filter((z) => z !== zone)]);
    setHome(zone);
    setDay(todayInZone(zone));
    setMinutes(wc.minutes);
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={fadeUp} className="grid gap-4 md:grid-cols-2">
        <div className="glass p-5">
          <TimezoneSelect
            label="Home timezone"
            value={home}
            options={options}
            onSelect={(zone) => {
              setTargets((prev) => {
                const next = prev.filter((z) => z !== zone);
                return next.includes(home) || home === zone ? next : [home, ...next];
              });
              setHome(zone);
            }}
            caption={`${home} · ${homeReading.offsetLabel}`}
          />
        </div>

        <div className="glass p-5">
          <TimezoneSelect
            label="Add a target timezone"
            value={null}
            options={options}
            onSelect={addTarget}
            clearOnSelect
            disabledZones={[home, ...validTargets]}
            caption={
              validTargets.length
                ? `${validTargets.length} target zone${validTargets.length === 1 ? '' : 's'} tracked`
                : 'Search by city, region or GMT offset'
            }
          />
        </div>
      </motion.div>

      <motion.div variants={fadeUp}>
        <TimeSlider
          minutes={minutes}
          onChange={setMinutes}
          onNow={() => {
            setDay(todayInZone(home));
            setMinutes(nowMinutesIn(home));
          }}
          hour12={hour12}
          zoneLabel={cityOf(home)}
        />
      </motion.div>

      {/* Legend + overlap summary + clock format toggle */}
      <motion.div
        variants={fadeUp}
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] px-5 py-4"
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {(['work', 'waking', 'night'] as const).map((band) => (
            <span key={band} className="flex items-center gap-2 text-xs text-white/55">
              <span className={`h-2 w-2 rounded-full ${BAND_META[band].dot}`} aria-hidden="true" />
              {BAND_META[band].label}
              <span className="text-white/30">{BAND_META[band].description}</span>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <p className="text-xs text-white/55" aria-live="polite">
            <span className="tabular font-semibold text-white">
              {workingTotal}/{totalZones}
            </span>{' '}
            zones in working hours
          </p>

          <motion.button
            type="button"
            onClick={() => setHour12((v) => !v)}
            whileTap={tap}
            whileHover={hover}
            transition={springy}
            aria-pressed={hour12}
            className="rounded-full border border-white/[0.12] bg-white/[0.05] px-3 py-1.5 text-xs text-white/70 hover:border-accent/50 hover:text-white"
          >
            {hour12 ? '12-hour' : '24-hour'}
          </motion.button>
        </div>
      </motion.div>

      <motion.div
        variants={fadeUp}
        className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        <ZoneCard
          reading={homeReading}
          isHome
          expanded={expanded === home}
          onToggle={() => setExpanded((e) => (e === home ? null : home))}
          hour12={hour12}
        />

        <AnimatePresence mode="popLayout">
          {targetReadings.map((reading) => (
            <ZoneCard
              key={reading.zone}
              reading={reading}
              expanded={expanded === reading.zone}
              onToggle={() =>
                setExpanded((e) => (e === reading.zone ? null : reading.zone))
              }
              onRemove={() => removeTarget(reading.zone)}
              onMakeHome={() => makeHome(reading.zone)}
              hour12={hour12}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {targetReadings.length === 0 && (
        <motion.p variants={fadeUp} className="text-center text-sm text-white/40">
          Add a target timezone above to compare meeting windows.
        </motion.p>
      )}
    </motion.div>
  );
}
