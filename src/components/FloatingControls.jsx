import { useEffect, useRef, useState } from 'react';
import {
  ChevronUp,
  Music,
  Pause,
  Play,
  SlidersHorizontal,
  Snowflake,
  Volume2,
  VolumeX,
} from 'lucide-react';

const AUDIO_SRC = '/audio/christmas-music.mp3';
const MUSIC_PREF_KEY = 'santas-gift-finder-music-pref';

function loadSessionPref() {
  try {
    const raw = window.sessionStorage.getItem(MUSIC_PREF_KEY);
    if (!raw) return { volume: 0.2, muted: false };
    const parsed = JSON.parse(raw);
    return {
      volume: typeof parsed.volume === 'number' ? Math.min(1, Math.max(0, parsed.volume)) : 0.2,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { volume: 0.2, muted: false };
  }
}

export default function FloatingControls({ snowEnabled, onToggleSnow }) {
  const audioRef = useRef(null);
  const initialPref = loadSessionPref();

  const [expanded, setExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(initialPref.volume);
  const [muted, setMuted] = useState(initialPref.muted);
  const [audioStatus, setAudioStatus] = useState('idle'); // 'idle' | 'ready' | 'missing'

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        MUSIC_PREF_KEY,
        JSON.stringify({ volume, muted })
      );
    } catch {
      // Ignore storage errors
    }
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted;
  }, [volume, muted]);

  const handleTogglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      audio.volume = volume;
      audio.muted = muted;
      await audio.play();
      setAudioStatus('ready');
      setIsPlaying(true);
    } catch {
      // Honest handling: never pretend audio is playing when file is missing or blocked
      setIsPlaying(false);
      setAudioStatus('missing');
      setExpanded(true);
    }
  };

  return (
    <aside
      aria-label="Christmas ambiance controls"
      className="fixed bottom-4 left-4 z-40 max-w-[calc(100vw-2rem)] sm:bottom-5 sm:left-5"
    >
      {/* Hidden optional audio element — never autoplays */}
      <audio
        ref={audioRef}
        src={AUDIO_SRC}
        loop
        preload="none"
        onCanPlay={() => setAudioStatus('ready')}
        onError={() => {
          setIsPlaying(false);
          setAudioStatus('missing');
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      <div className="overflow-hidden rounded-2xl border border-gold-400/30 bg-navy-900/92 shadow-[0_16px_42px_rgba(0,0,0,0.55)] backdrop-blur-md">
        {/* Compact always-visible pill bar */}
        <div className="flex items-center gap-1.5 p-1.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pause Christmas music' : 'Play Christmas instrumental music'}
            title={isPlaying ? 'Pause music' : 'Play music'}
            className={`relative inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-all ${
              isPlaying
                ? 'border-emerald-400/55 bg-emerald-500/20 text-emerald-200 shadow-[0_0_16px_rgba(52,211,153,0.3)]'
                : 'border-white/10 bg-white/5 text-gold-200 hover:border-gold-400/45 hover:bg-gold-500/15'
            }`}
          >
            {isPlaying && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-0.5 -right-0.5 h-2.5 w-2.5 animate-pulse rounded-full bg-gold-400 ring-2 ring-navy-900"
              />
            )}
            {isPlaying ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {isPlaying && (
            <span
              aria-hidden="true"
              className="flex h-4 items-end gap-0.5 px-0.5"
              title="Music playing"
            >
              <span className="w-0.5 animate-pulse rounded-full bg-emerald-300" style={{ height: '55%', animationDelay: '0s' }} />
              <span className="w-0.5 animate-pulse rounded-full bg-gold-300" style={{ height: '100%', animationDelay: '0.2s' }} />
              <span className="w-0.5 animate-pulse rounded-full bg-emerald-300" style={{ height: '70%', animationDelay: '0.4s' }} />
            </span>
          )}

          <button
            type="button"
            onClick={onToggleSnow}
            aria-label={snowEnabled ? 'Turn snowfall off' : 'Turn snowfall on'}
            title={snowEnabled ? 'Snowfall On' : 'Snowfall Off'}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-semibold transition-colors ${
              snowEnabled
                ? 'border-gold-400/35 bg-gold-500/15 text-gold-200'
                : 'border-white/10 bg-white/5 text-slate-400 hover:text-ivory'
            }`}
          >
            <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{snowEnabled ? 'Snow' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            aria-label={expanded ? 'Collapse ambiance controls' : 'Expand volume and ambiance controls'}
            className="inline-flex h-9 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-ivory"
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4 rotate-180" aria-hidden="true" />
            ) : (
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Expanded volume & audio status panel */}
        {expanded && (
          <div className="w-64 border-t border-white/10 px-3.5 py-3 text-xs">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-semibold text-ivory">
                <Music className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                Christmas Music
              </span>
              <button
                type="button"
                onClick={() => setMuted((prev) => !prev)}
                aria-label={muted ? 'Unmute music' : 'Mute music'}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-200 hover:bg-white/10"
              >
                {muted || volume === 0 ? (
                  <VolumeX className="h-3.5 w-3.5 text-crimson-300" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                )}
                <span>{muted ? 'Muted' : `${Math.round(volume * 100)}%`}</span>
              </button>
            </div>

            <label className="block">
              <span className="visually-hidden">Music volume</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setVolume(next);
                  if (muted && next > 0) setMuted(false);
                }}
                className="h-1.5 w-full cursor-pointer accent-gold-400"
              />
            </label>

            {audioStatus === 'missing' ? (
              <p className="mt-2.5 rounded-lg border border-gold-400/25 bg-gold-500/10 p-2 text-[11px] leading-snug text-gold-200">
                Could not load audio at{' '}
                <code className="text-[10px] text-ivory">
                  /audio/christmas-music.mp3
                </code>
                . Make sure the file exists in <code className="text-[10px] text-ivory">public/audio/</code>.
              </p>
            ) : (
              <p className="mt-2 text-[10px] text-slate-400">
                {isPlaying
                  ? 'Playing gentle Christmas melody — continues as you browse.'
                  : 'Click play to start gentle music (20% default volume).'}
              </p>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
