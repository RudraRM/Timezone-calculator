import { motion } from 'framer-motion';

export type TabId = 'units' | 'timezones';

const TABS: { id: TabId; label: string }[] = [
  { id: 'units', label: 'Unit Converter' },
  { id: 'timezones', label: 'Timezone Calculator' },
];

interface Props {
  active: TabId;
  onChange: (id: TabId) => void;
}

/**
 * ARIA tablist with a sliding accent underline. Arrow keys move between tabs,
 * matching the expected keyboard behaviour for a tab widget.
 */
export default function Tabs({ active, onChange }: Props) {
  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const index = TABS.findIndex((t) => t.id === active);
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    onChange(TABS[(index + delta + TABS.length) % TABS.length].id);
  }

  return (
    <div
      role="tablist"
      aria-label="Converter mode"
      onKeyDown={onKeyDown}
      className="relative inline-flex rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 backdrop-blur-xl"
    >
      {TABS.map((tab) => {
        const isActive = tab.id === active;
        return (
          <motion.button
            key={tab.id}
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className={[
              'relative rounded-xl px-4 py-2.5 text-sm font-medium transition-colors sm:px-6',
              isActive ? 'text-white' : 'text-white/50 hover:text-white/80',
            ].join(' ')}
          >
            <span className="relative z-10">{tab.label}</span>

            {isActive && (
              <>
                <motion.span
                  layoutId="tab-surface"
                  className="absolute inset-0 rounded-xl bg-white/[0.06]"
                  transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                />
                <motion.span
                  layoutId="tab-underline"
                  className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-accent-soft via-accent to-accent-cyan shadow-glow"
                  transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                />
              </>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
