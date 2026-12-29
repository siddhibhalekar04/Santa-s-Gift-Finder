// Deterministic layered snowflake data (gentle, crisp, zero flicker on re-render)
const SNOWFLAKES = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  left: `${(i * 3.1 + 1.5) % 98}%`,
  size: `${i % 4 === 0 ? 5.5 : i % 3 === 0 ? 4 : 2.8}px`,
  duration: `${10 + (i % 8) * 2.1}s`,
  delay: `${-((i * 1.35) % 18)}s`,
  drift: `${(i % 2 === 0 ? 1 : -1) * (14 + (i % 5) * 8)}px`,
  opacity: `${i % 4 === 0 ? 0.78 : i % 2 === 0 ? 0.62 : 0.42}`,
  desktopOnly: i >= 18,
}));

export default function SnowfallLayer() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className={`snowflake ${flake.desktopOnly ? 'hidden sm:block' : ''}`}
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            '--snow-drift': flake.drift,
            '--snow-opacity': flake.opacity,
          }}
        />
      ))}
    </div>
  );
}
