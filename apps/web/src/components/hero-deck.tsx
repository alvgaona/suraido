import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useState } from 'react';

/* Sizes are in cqw, so every slide scales with its frame like a letterboxed deck. */
const eyebrow = 'font-mono text-[1.5cqw] uppercase tracking-[0.25em] text-fd-muted-foreground';
const title = 'font-mono text-[5.6cqw] leading-[1.05] tracking-[-0.04em]';

const slides: { name: string; steps: number; render: (step: number) => ReactNode }[] = [
  {
    name: 'Cover',
    steps: 0,
    render: () => (
      <div className="flex h-full flex-col justify-between">
        <span className={eyebrow}>Astro meetup · 2026</span>
        <div className="flex flex-col gap-[2.4cqw]">
          <span className="h-[0.7cqw] w-[9cqw] bg-racing" />
          <p className={title}>
            Ship the talk,
            <br />
            not the slides.
          </p>
          <p className="text-[2.2cqw] text-fd-muted-foreground">Decks as Astro components</p>
        </div>
        <span className="font-mono text-[1.5cqw] text-fd-muted-foreground">suraido</span>
      </div>
    ),
  },
  {
    name: 'Why',
    steps: 3,
    render: (step) => (
      <div className="flex h-full flex-col gap-[4cqw]">
        <span className={eyebrow}>Why suraido</span>
        <p className={title}>Three ones.</p>
        <ol className="flex flex-col gap-[2cqw] text-[2.6cqw]">
          {['One Astro file per slide', 'One static page to host', 'One PDF to hand out'].map((t, i) => (
            <li
              key={t}
              className={`flex items-baseline gap-[2cqw] transition-all duration-300 ${i < step ? 'opacity-100' : 'translate-y-[1cqw] opacity-0'}`}
            >
              <span className="font-mono text-[1.6cqw] text-racing">0{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
      </div>
    ),
  },
  {
    name: 'Chart',
    steps: 0,
    render: () => (
      <div className="flex h-full flex-col gap-[3cqw]">
        <span className={eyebrow}>Traction</span>
        <p className={title}>Talks shipped.</p>
        <div className="flex flex-1 items-end gap-[3cqw] border-b border-fd-border pb-[0.5cqw]">
          {[28, 41, 57, 86].map((h, i) => (
            <div key={h} className="flex h-full flex-1 flex-col justify-end gap-[1cqw]">
              <span className="font-mono text-[1.4cqw] text-fd-muted-foreground">{h}</span>
              <div className={i === 3 ? 'bg-racing' : 'bg-fd-muted-foreground/30'} style={{ height: `${h}%` }} />
              <span className="font-mono text-[1.4cqw] text-fd-muted-foreground">Q{i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    name: 'Theorem',
    steps: 0,
    render: () => (
      <div className="flex h-full flex-col gap-[3.5cqw]">
        <span className={eyebrow}>Mathematics</span>
        <p className={title}>Theorems number themselves.</p>
        <div className="border-s-[0.5cqw] border-racing bg-fd-card ps-[3cqw] py-[2.2cqw] text-[2.3cqw]">
          <b>Theorem 1</b> <span className="text-fd-muted-foreground">(Euclid)</span>. There are infinitely many
          primes.
          <p className="mt-[1.5cqw] font-serif text-[2.6cqw] italic">
            N = p<sub>1</sub> p<sub>2</sub> ⋯ p<sub>n</sub> + 1
          </p>
        </div>
      </div>
    ),
  },
  {
    name: 'Closing',
    steps: 0,
    render: () => (
      <div className="flex h-full items-center">
        <p className={title}>
          Now go give a <span className="text-racing">great talk.</span>
        </p>
      </div>
    ),
  },
];

function Frame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`@container relative aspect-video overflow-hidden ${className}`}>
      <div className="absolute inset-0 p-[6cqw]">{children}</div>
    </div>
  );
}

/** A playable deck in the hero. Arrows step through slides and fragments, O opens the overview. */
export function HeroDeck() {
  const [pos, setPos] = useState({ slide: 0, step: 0 });
  const [overview, setOverview] = useState(false);
  const last = slides.length - 1;

  const next = () =>
    setPos(({ slide, step }) =>
      step < slides[slide].steps ? { slide, step: step + 1 } : { slide: Math.min(slide + 1, last), step: 0 },
    );
  const back = () =>
    setPos(({ slide, step }) =>
      step > 0 ? { slide, step: step - 1 } : slide > 0 ? { slide: slide - 1, step: slides[slide - 1].steps } : { slide, step },
    );
  const go = (slide: number) => {
    setPos({ slide, step: slides[slide].steps });
    setOverview(false);
  };

  const onKey = (e: KeyboardEvent) => {
    const handlers: Record<string, () => void> = {
      ArrowRight: next,
      ArrowDown: next,
      ' ': next,
      ArrowLeft: back,
      ArrowUp: back,
      o: () => setOverview((v) => !v),
      O: () => setOverview((v) => !v),
      Escape: () => setOverview(false),
    };
    const run = handlers[e.key];
    if (run) {
      e.preventDefault();
      run();
    }
  };

  const progress = ((pos.slide + 1) / slides.length) * 100;
  const control = 'grid size-8 place-items-center rounded-md border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground disabled:opacity-40';

  return (
    <div
      role="region"
      aria-roledescription="slide deck"
      aria-label="suraido demo deck, use the arrow keys"
      tabIndex={0}
      onKeyDown={onKey}
      className="inverse overflow-hidden rounded-md outline-none ring-racing/60 focus-visible:ring-2"
    >
      {overview ? (
        <div className="grid aspect-video grid-cols-3 content-center gap-[1.5%] p-[3%]">
          {slides.map((s, i) => (
            <button
              key={s.name}
              type="button"
              onClick={() => go(i)}
              aria-label={`Go to slide ${i + 1}, ${s.name}`}
              className={`rounded-sm border text-start transition-colors hover:border-racing ${i === pos.slide ? 'border-racing' : ''}`}
            >
              <Frame>{s.render(s.steps)}</Frame>
            </button>
          ))}
        </div>
      ) : (
        <Frame>
          <div key={pos.slide} className="h-full animate-fd-fade-in">
            {slides[pos.slide].render(pos.step)}
          </div>
        </Frame>
      )}
      <div className="h-0.5 bg-fd-muted">
        <div className="h-full bg-racing transition-[width] duration-300" style={{ width: `${progress}%` }} />
      </div>
      <div className="flex items-center gap-2 border-t px-3 py-2 font-mono text-xs text-fd-muted-foreground">
        <button type="button" onClick={back} className={control} aria-label="Previous">
          <ChevronLeft className="size-4" />
        </button>
        <button type="button" onClick={next} className={control} aria-label="Next">
          <ChevronRight className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => setOverview((v) => !v)}
          className={`${control} ${overview ? 'text-racing' : ''}`}
          aria-label="Overview"
          aria-pressed={overview}
        >
          <LayoutGrid className="size-3.5" />
        </button>
        <span className="ms-2 max-sm:hidden">← → to step · O for overview</span>
        <span className="ms-auto tabular-nums">
          {String(pos.slide + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}
