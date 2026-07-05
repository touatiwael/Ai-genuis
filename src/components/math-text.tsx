import { Fragment, useMemo } from "react";
import katex from "katex";

function renderTex(tex: string, displayMode: boolean): string {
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

type Segment =
  | { type: "text"; value: string }
  | { type: "math"; value: string; display: boolean };

// Parse text into interleaved plain-text and math segments.
// Supports $$...$$ (display), \[...\] (display), $...$ (inline), \(...\) (inline).
function parseSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  let i = 0;
  let buf = "";
  const flush = () => {
    if (buf) {
      segments.push({ type: "text", value: buf });
      buf = "";
    }
  };
  while (i < input.length) {
    const ch = input[i];
    const next = input[i + 1];
    // \[ ... \]
    if (ch === "\\" && next === "[") {
      const end = input.indexOf("\\]", i + 2);
      if (end !== -1) {
        flush();
        segments.push({ type: "math", value: input.slice(i + 2, end), display: true });
        i = end + 2;
        continue;
      }
    }
    // \( ... \)
    if (ch === "\\" && next === "(") {
      const end = input.indexOf("\\)", i + 2);
      if (end !== -1) {
        flush();
        segments.push({ type: "math", value: input.slice(i + 2, end), display: false });
        i = end + 2;
        continue;
      }
    }
    // $$ ... $$
    if (ch === "$" && next === "$") {
      const end = input.indexOf("$$", i + 2);
      if (end !== -1) {
        flush();
        segments.push({ type: "math", value: input.slice(i + 2, end), display: true });
        i = end + 2;
        continue;
      }
    }
    // $ ... $  (avoid escaped \$)
    if (ch === "$" && input[i - 1] !== "\\") {
      // find matching unescaped $ on same or nearby content
      let j = i + 1;
      while (j < input.length) {
        if (input[j] === "$" && input[j - 1] !== "\\") break;
        j++;
      }
      if (j < input.length && j > i + 1) {
        const inner = input.slice(i + 1, j);
        // Skip cases that look like currency: "$5" with no closing math
        if (!/^\s*$/.test(inner)) {
          flush();
          segments.push({ type: "math", value: inner, display: false });
          i = j + 1;
          continue;
        }
      }
    }
    buf += ch;
    i++;
  }
  flush();
  return segments;
}

export function MathText({ text }: { text: string }) {
  const segments = useMemo(() => parseSegments(text), [text]);
  return (
    <>
      {segments.map((seg, idx) => {
        if (seg.type === "text") {
          return <Fragment key={idx}>{seg.value}</Fragment>;
        }
        const html = renderTex(seg.value, seg.display);
        if (seg.display) {
          return (
            <div
              key={idx}
              className="my-2 overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return <span key={idx} dangerouslySetInnerHTML={{ __html: html }} />;
      })}
    </>
  );
}
