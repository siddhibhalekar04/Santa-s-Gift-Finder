import { CheckCircle2, Compass, HeartHandshake, ShieldCheck, Sliders, Sparkles } from 'lucide-react';

const SCORING_WEIGHTS = [
  {
    label: 'Interest Overlap',
    weight: 35,
    description: 'Rewards gifts matching one or more of the recipient’s chosen interests.',
    color: 'from-emerald-500 to-emerald-400',
  },
  {
    label: 'Age Compatibility',
    weight: 25,
    description: 'Hard-filters unsuitable picks and gives full points inside each gift’s ideal age band.',
    color: 'from-gold-500 to-gold-300',
  },
  {
    label: 'Relationship Fit',
    weight: 15,
    description: 'Prioritizes options suited for a Partner, Parent, Sibling, Friend, or Child.',
    color: 'from-emerald-400 to-gold-400',
  },
  {
    label: 'Budget Sweet Spot',
    weight: 15,
    description: 'Strictly filters within your min–max INR range and favors balanced value.',
    color: 'from-gold-400 to-gold-200',
  },
  {
    label: 'Gift Style Match',
    weight: 10,
    description: 'Boosts Practical, Creative, Fun, Luxury, Educational, or Surprise preferences.',
    color: 'from-crimson-500 to-crimson-300',
  },
];

const PILLARS = [
  {
    icon: Sliders,
    title: 'Deterministic & Explainable',
    text: 'Every match score is calculated with weighted rules directly in your browser—no black boxes, no randomness, and no misleading AI claims.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by Design',
    text: 'Zero accounts, zero API keys, and zero tracking. Your search filters and wishlist stay strictly inside localStorage on your device.',
  },
  {
    icon: HeartHandshake,
    title: 'Built for Real Gifting',
    text: 'Curated with realistic INR pricing, multi-generational age bands, and honest reasons so you can choose with confidence in seconds.',
  },
];

export default function AboutSection({ catalogueCount }) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-t border-white/5 bg-navy-900/50 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          {/* Left Narrative */}
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/25 bg-gold-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-gold-200 uppercase">
              <Compass className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              <span>About the Engine</span>
            </p>
            <h2
              id="about-heading"
              className="mt-4 font-display text-3xl font-semibold tracking-tight text-ivory sm:text-4xl"
            >
              Thoughtful Recommendations, Backed by Clear Rules
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              Santa&apos;s Gift Finder is powered by a transparent, rule-based scoring engine
              evaluating a curated local catalogue of{' '}
              <strong className="tabular-nums font-semibold text-ivory">
                {catalogueCount} holiday gifts
              </strong>
              . Instead of generating vague guesses, it runs measurable checks so you always
              know exactly why a gift earned its spot.
            </p>

            <ul className="mt-7 space-y-4">
              {PILLARS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-900/40 text-emerald-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-ivory">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-400">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Scoring Breakdown Card */}
          <div className="lg:col-span-7">
            <div className="glass-panel rounded-3xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
                <div>
                  <h3 className="font-display text-xl font-semibold text-ivory sm:text-2xl">
                    100-Point Rule-Based Scoring
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    How each gift is evaluated after strict budget &amp; age filtering
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Transparent Logic</span>
                </span>
              </div>

              <div className="mt-6 space-y-5">
                {SCORING_WEIGHTS.map((factor) => (
                  <div key={factor.label}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 font-medium text-ivory">
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-gold-400"
                          aria-hidden="true"
                        />
                        {factor.label}
                      </span>
                      <span className="tabular-nums font-bold text-gold-200">
                        {factor.weight} pts
                      </span>
                    </div>
                    <div
                      className="h-2 w-full overflow-hidden rounded-full bg-white/10"
                      aria-hidden="true"
                    >
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${factor.color}`}
                        style={{ width: `${(factor.weight / 35) * 100}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400">{factor.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
