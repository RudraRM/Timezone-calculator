import { motion } from 'framer-motion';
import { cardPop, stagger } from '../lib/motion';

interface Chain {
  name: string;
  symbol: string;
  /** Smallest denomination, i.e. the "unit" this chain counts in. */
  baseUnit: string;
  decimals: number;
  blockTime: string;
  accent: string;
}

/**
 * Static showcase of the chain denominations the converter's unit engine can be
 * pointed at. Nothing here touches the network — the numbers are protocol
 * constants, so the panel stays true to the app's zero-API promise.
 */
const CHAINS: Chain[] = [
  { name: 'Ethereum', symbol: 'ETH', baseUnit: 'wei', decimals: 18, blockTime: '12s', accent: 'from-indigo-400/30 to-violet-500/10' },
  { name: 'Bitcoin', symbol: 'BTC', baseUnit: 'satoshi', decimals: 8, blockTime: '~10m', accent: 'from-amber-400/30 to-orange-500/10' },
  { name: 'Solana', symbol: 'SOL', baseUnit: 'lamport', decimals: 9, blockTime: '400ms', accent: 'from-teal-400/30 to-emerald-500/10' },
  { name: 'Polygon', symbol: 'POL', baseUnit: 'wei', decimals: 18, blockTime: '2s', accent: 'from-fuchsia-400/30 to-purple-500/10' },
  { name: 'Cosmos', symbol: 'ATOM', baseUnit: 'uatom', decimals: 6, blockTime: '6s', accent: 'from-sky-400/30 to-blue-500/10' },
  { name: 'Cardano', symbol: 'ADA', baseUnit: 'lovelace', decimals: 6, blockTime: '20s', accent: 'from-blue-400/30 to-cyan-500/10' },
];

export default function ChainShowcase() {
  return (
    <section aria-labelledby="chains-heading" className="mt-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="chains-heading" className="text-xl font-semibold tracking-tight">
            Multi-chain denominations
          </h2>
          <p className="mt-1 text-sm text-white/45">
            Protocol constants, resolved offline — the same conversion engine, pointed at chain
            base units.
          </p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-white/45">
          Showcase
        </span>
      </div>

      <motion.ul
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {CHAINS.map((chain) => (
          <motion.li
            key={chain.name}
            variants={cardPop}
            whileHover={{ y: -4 }}
            transition={{ type: 'spring', stiffness: 400, damping: 26 }}
            className="glass relative overflow-hidden p-5"
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${chain.accent} opacity-40`}
            />
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-base font-semibold">{chain.name}</p>
                <p className="text-xs text-white/45">
                  1 {chain.symbol} = 10<sup>{chain.decimals}</sup> {chain.baseUnit}
                </p>
              </div>
              <span className="tabular rounded-xl border border-white/[0.12] bg-black/30 px-2.5 py-1 text-xs text-white/70">
                {chain.symbol}
              </span>
            </div>

            <dl className="relative mt-4 flex gap-6 text-xs">
              <div>
                <dt className="text-white/35">Block time</dt>
                <dd className="tabular mt-0.5 text-white/80">{chain.blockTime}</dd>
              </div>
              <div>
                <dt className="text-white/35">Decimals</dt>
                <dd className="tabular mt-0.5 text-white/80">{chain.decimals}</dd>
              </div>
            </dl>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}
