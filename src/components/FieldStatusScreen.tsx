import { FieldSurface } from './hud/FieldHudChrome';

interface FieldStatusScreenProps {
  title: string;
  message?: string;
  tone?: 'loading' | 'error';
}

export default function FieldStatusScreen({
  title,
  message,
  tone = 'loading',
}: FieldStatusScreenProps) {
  const isError = tone === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-label={title}
      className="relative grid min-h-screen place-items-center overflow-hidden bg-noesis-void px-6 text-noesis-parchment"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.07]"
        style={{
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          backgroundImage: `
            repeating-linear-gradient(0deg, transparent 0 39px, #C5A017 39px 40px),
            repeating-linear-gradient(90deg, transparent 0 39px, #C5A017 39px 40px)
          `,
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(16,181,167,0.12) 0%, rgba(45,0,80,0.24) 42%, transparent 72%)',
        }}
      />

      <FieldSurface className="relative z-10 w-[min(34rem,calc(100vw-2rem))] px-8 py-7 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-noesis-parchment/45">
          Tryambakam Noesis
        </p>
        <h1
          className={`mt-3 font-display text-2xl uppercase tracking-[0.28em] ${
            isError ? 'text-noesis-terracotta' : 'text-noesis-gold'
          }`}
        >
          {title}
        </h1>
        {message && (
          <p className="mx-auto mt-4 max-w-[36ch] font-mono text-xs uppercase tracking-[0.18em] text-noesis-parchment/60">
            {message}
          </p>
        )}
        {!isError && (
          <div className="mx-auto mt-6 h-px w-40 overflow-hidden bg-noesis-gold/20">
            <div className="h-full w-1/2 bg-noesis-emerald motion-safe:animate-pulse" />
          </div>
        )}
      </FieldSurface>
    </div>
  );
}
