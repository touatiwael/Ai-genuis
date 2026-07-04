import { BlockMath, InlineMath } from "react-katex";

export function MathInline({ tex }: { tex: string }) {
  return (
    <span className="font-mono">
      <InlineMath math={tex} />
    </span>
  );
}

export function MathBlock({ tex }: { tex: string }) {
  return (
    <div className="my-2 overflow-x-auto rounded-lg bg-surface/70 px-4 py-3 ring-1 ring-border/60">
      <BlockMath math={tex} />
    </div>
  );
}
