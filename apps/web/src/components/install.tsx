import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

const managers = [
  { pm: 'pnpm', cmd: 'pnpm create suraido my-deck' },
  { pm: 'npm', cmd: 'npm create suraido@latest my-deck' },
  { pm: 'yarn', cmd: 'yarn create suraido my-deck' },
  { pm: 'bun', cmd: 'bun create suraido my-deck' },
];

/** The create command in a copyable box, with the package manager picked underneath. */
export function Install({ className = '' }: { className?: string }) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const { cmd } = managers[active];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard blocked, the command stays selectable
    }
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <div className="flex h-11 items-center gap-3 rounded-md border bg-fd-card ps-4 pe-1.5 font-mono text-sm">
        <span className="select-none text-fd-muted-foreground">$</span>
        <code className="min-w-0 flex-1 truncate">{cmd}</code>
        <button
          type="button"
          onClick={copy}
          aria-label="Copy command"
          className="grid size-8 place-items-center rounded-md text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground"
        >
          {copied ? <Check className="size-3.5 text-racing" /> : <Copy className="size-3.5" />}
        </button>
      </div>
      <div className="flex items-center gap-1 font-mono text-xs" role="tablist" aria-label="Package manager">
        {managers.map((m, i) => (
          <button
            key={m.pm}
            type="button"
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={`rounded-sm px-2 py-1 transition-colors ${i === active ? 'bg-fd-accent text-fd-foreground' : 'text-fd-muted-foreground hover:text-fd-foreground'}`}
          >
            {m.pm}
          </button>
        ))}
      </div>
    </div>
  );
}
