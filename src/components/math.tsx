import { useMemo } from "react";
import katex from "katex";

function render(tex: string, displayMode: boolean) {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      output: "html",
      strict: "ignore",
    });
  } catch {
    return tex;
  }
}

export function MathInline({ tex }: { tex: string }) {
  const html = useMemo(() => render(tex, false), [tex]);
  return <span className="font-mono" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function MathBlock({ tex }: { tex: string }) {
  const html = useMemo(() => render(tex, true), [tex]);
  return (
    <div
      className="my-2 overflow-x-auto rounded-lg bg-surface/70 px-4 py-3 ring-1 ring-border/60"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
