import { ArrowDownRight, Sparkles, SlidersHorizontal, ShieldCheck, IndianRupee } from 'lucide-react';
import heroIllustration from '../assets/hero-christmas.jpg';
import { FairyLightsString, HangingOrnament } from './FestiveDecorations';

const HIGHLIGHTS = [
  {
    icon: SlidersHorizontal,
    title: 'Rule-Based Engine',
    detail: 'Transparent 5-factor scoring',
  },
  {
    icon: IndianRupee,
    title: '6 Indian Retailers',
    detail: 'Amazon, Flipkart, Croma & more',
  },
  {
    icon: ShieldCheck,
    title: 'Independent Discovery',
    detail: 'No affiliates, ads, or sign-ups',
  },
];

export default function Hero({ catalogueCount }) {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-white/5 pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24"
    >
      {/* Subtle festive fairy lights garland & swinging ornaments */}
      <FairyLightsString className="absolute top-0 right-0 left-0 opacity-75" />
      <div className="pointer-events-none absolute top-0 left-6 hidden gap-4 lg:flex" aria-hidden="true">
        <HangingOrnament color="gold" delay="0s" />
        <HangingOrnament color="emerald" size="sm" delay="1.1s" />
      </div>
      <div className="pointer-events-none absolute top-0 right-8 hidden gap-4 xl:flex" aria-hidden="true">
        <HangingOrnament color="crimson" size="sm" delay="0.6s" />
        <HangingOrnament color="gold" delay="1.7s" />
      </div>

      {/* Subtle festive background glows */}
      <div
        className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-emerald-800/20 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-0 bottom-0 h-80 w-80 rounded-full bg-gold-500/10 blur-[110px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Copy Column */}
        <div className="lg:col-span-6">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-500/10 px-3.5 py-1.5 text-xs font-medium tracking-wide text-gold-200">
            <Sparkles className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
            <span>Multi-store gift discovery · India · {catalogueCount} demo ideas</span>
          </div>

          <h1 className="font-display text-4xl leading-[1.12] font-semibold tracking-tight text-ivory sm:text-5xl lg:text-[3.5rem]">
            Find the Perfect Gift.{' '}
            <span className="text-gold-gradient italic">
              Spread the Christmas Magic.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Stop guessing what to buy this holiday season. Enter their age, relationship,
            favorite interests, and budget in INR—our transparent rule-based engine ranks
            thoughtful gifts and explains every single match.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#find-gifts"
              className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 px-7 py-3 text-sm font-semibold text-navy-950 shadow-[0_12px_32px_rgba(212,175,55,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(212,175,55,0.38)]"
            >
              <span>Find Your Perfect Gift</span>
              <ArrowDownRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </a>
            <a
              href="#about"
              className="inline-flex min-h-[50px] items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-ivory transition-colors hover:border-gold-400/40 hover:bg-white/10"
            >
              How the Engine Works
            </a>
          </div>

          {/* Trust Row */}
          <dl className="mt-10 grid grid-cols-1 gap-4 border-t border-white/10 pt-7 sm:grid-cols-3">
            {HIGHLIGHTS.map(({ icon: Icon, title, detail }) => (
              <div key={title} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-400/25 bg-emerald-900/40 text-emerald-300">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-sm font-semibold text-ivory">{title}</dt>
                  <dd className="text-xs text-slate-400">{detail}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        {/* Festive Illustration Column */}
        <div className="relative lg:col-span-6">
          <div className="relative mx-auto max-w-xl">
            <div
              className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-emerald-800/35 via-gold-500/15 to-crimson-700/20 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative overflow-hidden rounded-3xl">
              <img
                src={heroIllustration}
                alt="Festive holiday illustration showing emerald green, midnight navy, and crimson velvet wrapped gift boxes with champagne gold ribbons beside a glowing gold-trimmed evergreen tree and a brass star compass"
                className="hero-art-mask aspect-[4/3] h-auto w-full object-cover"
                loading="eager"
                fetchPriority="high"
              />
            </div>

            {/* Subtle floating summary card */}
            <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-gold-400/20 bg-navy-900/85 px-5 py-3.5 backdrop-blur-md sm:absolute sm:right-4 sm:bottom-4 sm:mt-0 sm:max-w-xs sm:shadow-[0_18px_40px_rgba(0,0,0,0.5)]">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-gold-300 uppercase">
                  Transparent Scoring
                </p>
                <p className="text-xs text-slate-300">
                  Interests, age, relationship, budget &amp; style ranked instantly.
                </p>
              </div>
              <span className="tabular-nums shrink-0 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-1.5 text-sm font-bold text-emerald-300">
                100 pt
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
