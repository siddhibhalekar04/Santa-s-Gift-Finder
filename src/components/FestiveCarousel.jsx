import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Sparkles } from 'lucide-react';
import {
  AnimatedGiftBox,
  CutePineTree,
  CuteReindeer,
  CuteSantaIcon,
  CuteSnowman,
  HangingOrnament,
} from './FestiveDecorations';

const SLIDES = [
  {
    id: 'slide-everyone',
    eyebrow: 'Holiday Discovery',
    title: 'Find the Perfect Gift for Everyone',
    subtitle:
      'Filter by age, relationship, interests, and INR budget to uncover thoughtful ideas for partners, parents, siblings, friends, and kids.',
    ctaLabel: 'Start Gift Finder',
    ctaHref: '#find-gifts',
    gradient: 'from-emerald-950/90 via-navy-900/90 to-navy-950/95',
    glow: 'bg-emerald-500/20',
    visual: 'tree-gifts',
  },
  {
    id: 'slide-happiness',
    eyebrow: 'Winter Cheer',
    title: 'Spread Christmas Happiness',
    subtitle:
      'Explore 40 curated inspirations organized into cozy categories—from home décor and books to experiences and personalized keepsakes.',
    ctaLabel: 'Explore All Suggestions',
    ctaHref: '#all-suggestions',
    gradient: 'from-navy-900/95 via-emerald-950/75 to-navy-950/95',
    glow: 'bg-gold-500/18',
    visual: 'snowman',
  },
  {
    id: 'slide-unforgettable',
    eyebrow: 'Thoughtful Gifting',
    title: "Gifts They'll Never Forget",
    subtitle:
      'Compare ideas side by side, shortlist favorites to your local wishlist, and open official Indian stores directly—zero affiliates or sign-ups.',
    ctaLabel: 'Open My Wishlist',
    ctaHref: '#wishlist',
    gradient: 'from-crimson-700/35 via-navy-900/95 to-navy-950/95',
    glow: 'bg-crimson-500/20',
    visual: 'reindeer',
  },
  {
    id: 'slide-santa',
    eyebrow: 'Smart Rule-Based Picker',
    title: 'Let Santa Help You Choose!',
    subtitle:
      'Undecided? Enter your preferences and tap Surprise Me to reveal a festive pick matched by our transparent 100-point scoring rules.',
    ctaLabel: 'Try the Finder',
    ctaHref: '#find-gifts',
    gradient: 'from-navy-950/95 via-navy-850/90 to-emerald-950/85',
    glow: 'bg-gold-400/18',
    visual: 'santa',
  },
];

const CAROUSEL_FLAKES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 7.2 + 4) % 94}%`,
  size: `${2.5 + (i % 3) * 1.4}px`,
  duration: `${7 + (i % 5) * 1.6}s`,
  delay: `${-((i * 1.1) % 9)}s`,
  drift: `${(i % 2 === 0 ? 1 : -1) * (8 + (i % 3) * 6)}px`,
}));

function SlideIllustration({ kind }) {
  if (kind === 'snowman') {
    return (
      <div className="relative flex items-center justify-center gap-4">
        <CutePineTree className="hidden h-24 w-20 sm:block" />
        <CuteSnowman className="h-28 w-24 drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)] sm:h-32 sm:w-28" />
        <AnimatedGiftBox color="emerald" className="h-16 w-16 self-end sm:h-20 sm:w-20" />
      </div>
    );
  }
  if (kind === 'reindeer') {
    return (
      <div className="relative flex items-center justify-center gap-4">
        <AnimatedGiftBox color="crimson" className="h-16 w-16 self-end sm:h-20 sm:w-20" />
        <CuteReindeer className="h-28 w-28 drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)] sm:h-32 sm:w-32" />
        <AnimatedGiftBox color="emerald" className="hidden h-14 w-14 self-end sm:block" />
      </div>
    );
  }
  if (kind === 'santa') {
    return (
      <div className="relative flex items-center justify-center gap-4">
        <CutePineTree className="hidden h-20 w-16 sm:block" />
        <CuteSantaIcon className="h-28 w-28 drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)] sm:h-32 sm:w-32" />
        <AnimatedGiftBox color="crimson" className="h-16 w-16 self-end sm:h-20 sm:w-20" />
      </div>
    );
  }
  return (
    <div className="relative flex items-center justify-center gap-3">
      <AnimatedGiftBox color="crimson" className="h-16 w-16 self-end sm:h-20 sm:w-20" />
      <CutePineTree className="h-28 w-24 drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)] sm:h-32 sm:w-28" />
      <AnimatedGiftBox color="emerald" className="h-14 w-14 self-end sm:h-16 sm:w-16" />
    </div>
  );
}

export default function FestiveCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  // Respect prefers-reduced-motion for auto-rotation
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIsAutoPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!isAutoPlaying || isHovered) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isAutoPlaying, isHovered]);

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % SLIDES.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Christmas gift highlights"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative py-8 sm:py-10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-gold-400/25 shadow-[0_24px_65px_rgba(0,0,0,0.45)]">
          {/* Hanging ornaments in upper right corner */}
          <div className="pointer-events-none absolute top-0 right-12 z-20 hidden gap-3 md:flex" aria-hidden="true">
            <HangingOrnament color="gold" size="sm" delay="0.2s" />
            <HangingOrnament color="crimson" size="sm" delay="1.4s" />
          </div>

          {/* Soft internal snowfall */}
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
            {CAROUSEL_FLAKES.map((flake) => (
              <span
                key={flake.id}
                className="carousel-snowflake"
                style={{
                  left: flake.left,
                  width: flake.size,
                  height: flake.size,
                  animationDuration: flake.duration,
                  animationDelay: flake.delay,
                  '--snow-drift': flake.drift,
                }}
              />
            ))}
          </div>

          {/* Slides Track */}
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
          >
            {SLIDES.map((slide, idx) => (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`Slide ${idx + 1} of ${SLIDES.length}: ${slide.title}`}
                aria-hidden={idx !== activeIndex}
                className={`relative min-w-full bg-gradient-to-r px-6 py-9 sm:px-12 sm:py-11 lg:px-16 ${slide.gradient}`}
              >
                <div
                  className={`pointer-events-none absolute top-1/2 left-1/3 h-64 w-64 -translate-y-1/2 rounded-full blur-[90px] ${slide.glow}`}
                  aria-hidden="true"
                />

                <div className="relative z-20 grid items-center gap-6 md:grid-cols-12">
                  <div className="md:col-span-7">
                    <p className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/30 bg-gold-500/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-gold-200 uppercase">
                      <Sparkles className="h-3 w-3 text-gold-400" aria-hidden="true" />
                      <span>{slide.eyebrow}</span>
                    </p>
                    <h2 className="mt-3 font-display text-2xl leading-tight font-semibold text-ivory sm:text-3xl lg:text-4xl">
                      {slide.title}
                    </h2>
                    <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                      {slide.subtitle}
                    </p>
                    <a
                      href={slide.ctaHref}
                      tabIndex={idx === activeIndex ? 0 : -1}
                      className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-full border border-gold-400/45 bg-gold-500/15 px-5 py-2 text-xs font-semibold text-gold-100 transition-all hover:bg-gold-500 hover:text-navy-950 sm:text-sm"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>

                  <div className="flex items-center justify-center md:col-span-5">
                    <SlideIllustration kind={slide.visual} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Arrows & Dots Bar */}
          <div className="relative z-20 flex items-center justify-between gap-4 border-t border-white/10 bg-navy-950/75 px-4 py-2.5 backdrop-blur-sm sm:px-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ivory transition-colors hover:border-gold-400/50 hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ivory transition-colors hover:border-gold-400/50 hover:bg-white/10"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Pagination indicators */}
            <div className="flex items-center gap-2" role="group" aria-label="Slide pagination">
              {SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                  aria-current={idx === activeIndex ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === activeIndex
                      ? 'w-7 bg-gold-400'
                      : 'w-2 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>

            {/* WCAG 2.2.2 Pause / Play toggle */}
            <button
              type="button"
              onClick={() => setIsAutoPlaying((prev) => !prev)}
              aria-label={isAutoPlaying ? 'Pause carousel auto-rotation' : 'Play carousel auto-rotation'}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 text-[11px] font-medium text-slate-300 transition-colors hover:border-gold-400/40 hover:text-ivory"
            >
              {isAutoPlaying ? (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span className="hidden sm:inline">Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span className="hidden sm:inline">Play</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
