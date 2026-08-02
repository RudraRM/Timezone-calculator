import { AnimatePresence, motion } from 'framer-motion';
import Tabs, { type TabId } from './components/Tabs';
import UnitConverter from './components/UnitConverter';
import TimezoneCalculator from './components/TimezoneCalculator';
import ChainShowcase from './components/ChainShowcase';
import { usePersistentState } from './lib/storage';
import { fadeUp, stagger } from './lib/motion';

export default function App() {
  const [tab, setTab] = usePersistentState<TabId>('tab', 'units');

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <AmbientGlow />

      <main className="relative mx-auto w-full max-w-6xl px-4 pb-24 pt-10 sm:px-6 sm:pt-16">
        <motion.header variants={stagger} initial="hidden" animate="show" className="mb-10">
          <motion.p
            variants={fadeUp}
            className="text-xs uppercase tracking-[0.32em] text-accent-soft/80"
          >
            Offline · Zero API keys
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="mt-3 text-4xl font-semibold tracking-tight sm:text-6xl"
          >
            Chrono
            <span className="bg-gradient-to-r from-accent-soft via-accent to-accent-cyan bg-clip-text text-transparent">
              .
            </span>
          </motion.h1>

          <motion.p variants={fadeUp} className="mt-3 max-w-xl text-sm text-white/50 sm:text-base">
            A unit converter and timezone calculator that runs entirely in your browser, on the
            engine's own <code className="text-white/70">Intl</code> time zone database.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8">
            <Tabs active={tab} onChange={setTab} />
          </motion.div>
        </motion.header>

        <AnimatePresence mode="wait">
          <motion.section
            key={tab}
            id={`panel-${tab}`}
            role="tabpanel"
            aria-labelledby={`tab-${tab}`}
            tabIndex={0}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="focus-visible:outline-none"
          >
            {tab === 'units' ? <UnitConverter /> : <TimezoneCalculator />}
          </motion.section>
        </AnimatePresence>

        <ChainShowcase />

        <footer className="mt-16 border-t border-white/[0.08] pt-6 text-xs text-white/30">
          Built with React, Tailwind CSS and Framer Motion. No network calls, no tracking —
          everything is computed on your device.
        </footer>
      </main>
    </div>
  );
}

/** Slow-drifting background orbs behind the glass surfaces. */
function AmbientGlow() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="animate-drift absolute -left-32 -top-32 h-[38rem] w-[38rem] rounded-full bg-accent/20 blur-[120px]" />
      <div
        className="animate-drift absolute -right-40 top-1/3 h-[32rem] w-[32rem] rounded-full bg-accent-cyan/12 blur-[130px]"
        style={{ animationDelay: '-6s' }}
      />
      <div
        className="animate-drift absolute bottom-[-14rem] left-1/3 h-[30rem] w-[30rem] rounded-full bg-accent-lime/8 blur-[140px]"
        style={{ animationDelay: '-12s' }}
      />
    </div>
  );
}
