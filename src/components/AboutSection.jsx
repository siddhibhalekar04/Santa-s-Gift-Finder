import { CheckCircle2, Compass, HeartHandshake, ShieldCheck, Sliders, Sparkles, Store, ExternalLink } from 'lucide-react';
import RetailerBadge from './RetailerBadge';
import { RETAILERS } from '../integrations/retailerRegistry';

const SCORING_WEIGHTS = [
  {
    label: 'Interest Overlap',
    weight: 35,
    description: 'Matches selected interests across categories and keywords.',
    color: 'from-emerald-500 to-emerald-400',
  },
  {
    label: 'Age Compatibility',
    weight: 25,
    description: 'Filters unsuitable ages and prioritizes exact age-band matches.',
    color: 'from-gold-500 to-gold-300',
  },
  {
    label: 'Relationship Fit',
    weight: 15,
    description: 'Prioritizes gifts suited for Partner, Parent, Sibling, Friend, or Child.',
    color: 'from-emerald-400 to-gold-400',
  },
  {
    label: 'Budget Sweet Spot',
    weight: 15,
    description: 'Strictly filters priced recommendations within your min–max INR range.',
    color: 'from-gold-400 to-gold-200',
  },
  {
    label: 'Gift Style Match',
    weight: 10,
    description: 'Boosts Practical, Creative, Fun, Luxury, Educational, or Surprise styles.',
    color: 'from-crimson-500 to-crimson-300',
  },
];

const PILLARS = [
  {
    icon: Sliders,
    title: 'Transparent Rule-Based Engine',
    text: 'Every match score comes from measurable weighted rules—no black boxes and no misleading AI claims.',
  },
  {
    icon: ShieldCheck,
    title: 'Independent & Affiliate-Free',
    text: 'Zero affiliate registration, zero tracking IDs, and zero commissions. Every link takes you directly to the official shopping website.',
  },
  {
    icon: HeartHandshake,
    title: 'Honest Labels Everywhere',
    text: 'We clearly separate Verified Product, Retailer Search, and Demo Idea—and show “Price unavailable” instead of inventing store prices.',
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
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/25 bg-gold-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-gold-200 uppercase">
              <Compass className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              <span>How It Works</span>
            </p>
            <h2
              id="about-heading"
              className="mt-4 font-display text-3xl font-semibold tracking-tight text-ivory sm:text-4xl"
            >
              Independent Gift Discovery Across India&apos;s Favorite Stores
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              Santa&apos;s Gift Finder helps you discover thoughtful gift ideas using a clear
              100-point rule-based engine and{' '}
              <strong className="tabular-nums font-semibold text-ivory">
                {catalogueCount} curated inspirations
              </strong>
              , then links you straight to 6 official Indian shopping platforms—no sign-ups,
              no affiliate tracking, and no commissions.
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

          <div className="space-y-6 lg:col-span-7">
            <div className="glass-panel rounded-3xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
                <div>
                  <h3 className="font-display text-xl font-semibold text-ivory sm:text-2xl">
                    100-Point Rule-Based Scoring
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Ranks recommendations clearly after budget and age filtering
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Transparent Logic</span>
                </span>
              </div>

              <div className="mt-6 space-y-4">
                {SCORING_WEIGHTS.map((factor) => (
                  <div key={factor.label}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 font-medium text-ivory">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                        {factor.label}
                      </span>
                      <span className="tabular-nums font-bold text-gold-200">{factor.weight} pts</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${factor.color}`}
                        style={{ width: `${(factor.weight / 35) * 100}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{factor.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Shopping Platforms */}
            <div className="glass-panel rounded-3xl p-6 sm:p-8">
              <div className="mb-4 flex items-center gap-2.5 border-b border-white/10 pb-4">
                <Store className="h-5 w-5 text-gold-400" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-xl font-semibold text-ivory">
                    Supported Shopping Websites
                  </h3>
                  <p className="text-xs text-slate-400">
                    Direct official search links · Zero affiliate tracking IDs
                  </p>
                </div>
              </div>

              <ul className="grid gap-3 sm:grid-cols-2">
                {RETAILERS.map((store) => (
                  <li
                    key={store.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-navy-950/60 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <RetailerBadge retailerId={store.id} name={store.name} size="xs" />
                      <a
                        href={store.homepageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-sky-200 transition-colors hover:bg-sky-500/20"
                      >
                        <span>Visit</span>
                        <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                      </a>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                      {store.note}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
