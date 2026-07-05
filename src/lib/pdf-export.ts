import html2canvas from "html2canvas";
import katex from "katex";
import { jsPDF } from "jspdf";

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

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Convert a chunk of text that may contain LaTeX delimiters
 * ($...$, $$...$$, \(...\), \[...\]) into HTML with KaTeX-rendered math.
 */
export function mathTextToHtml(input: string): string {
  let out = "";
  let i = 0;
  let buf = "";
  const flushText = () => {
    if (buf) {
      out += escapeHtml(buf).replace(/\n/g, "<br/>");
      buf = "";
    }
  };
  while (i < input.length) {
    const ch = input[i];
    const next = input[i + 1];
    if (ch === "\\" && next === "[") {
      const end = input.indexOf("\\]", i + 2);
      if (end !== -1) {
        flushText();
        out += `<div style="margin:6px 0;">${renderTex(input.slice(i + 2, end), true)}</div>`;
        i = end + 2;
        continue;
      }
    }
    if (ch === "\\" && next === "(") {
      const end = input.indexOf("\\)", i + 2);
      if (end !== -1) {
        flushText();
        out += renderTex(input.slice(i + 2, end), false);
        i = end + 2;
        continue;
      }
    }
    if (ch === "$" && next === "$") {
      const end = input.indexOf("$$", i + 2);
      if (end !== -1) {
        flushText();
        out += `<div style="margin:6px 0;">${renderTex(input.slice(i + 2, end), true)}</div>`;
        i = end + 2;
        continue;
      }
    }
    if (ch === "$" && input[i - 1] !== "\\") {
      let j = i + 1;
      while (j < input.length) {
        if (input[j] === "$" && input[j - 1] !== "\\") break;
        j++;
      }
      if (j < input.length && j > i + 1) {
        const inner = input.slice(i + 1, j);
        if (!/^\s*$/.test(inner)) {
          flushText();
          out += renderTex(inner, false);
          i = j + 1;
          continue;
        }
      }
    }
    buf += ch;
    i++;
  }
  flushText();
  return out;
}

export interface PdfBlock {
  role?: "user" | "assistant";
  label?: string;
  text: string;
}

export interface ExportOpts {
  title: string;
  subtitle?: string;
  blocks: PdfBlock[];
  fileName: string;
}

/**
 * Render blocks inside an isolated iframe (so the app's oklch/tailwind CSS
 * doesn't leak into html2canvas), snapshot with html2canvas, paginate to jsPDF.
 */
export async function exportBlocksToPdf(opts: ExportOpts): Promise<void> {
  const { title, subtitle, blocks, fileName } = opts;

  // Find the KaTeX stylesheet already loaded by the app so math glyphs render.
  const katexHref = Array.from(document.styleSheets)
    .map((s) => s.href)
    .find((h): h is string => !!h && h.includes("katex"));

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.left = "-10000px";
  iframe.style.top = "0";
  iframe.style.width = "820px";
  iframe.style.height = "600px";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  try {
    const doc = iframe.contentDocument;
    if (!doc) throw new Error("iframe document unavailable");

    const body: string[] = [];
    body.push(
      `<h1 style="font-size:22px;margin:0 0 6px;font-weight:700;color:#0f172a;">${escapeHtml(title)}</h1>`,
    );
    if (subtitle) {
      body.push(
        `<div style="color:#64748b;font-size:12px;margin-bottom:18px;">${escapeHtml(subtitle)}</div>`,
      );
    }
    for (const b of blocks) {
      if (b.label) {
        const color = b.role === "user" ? "#1e293b" : "#4338ca";
        body.push(
          `<div style="font-weight:700;color:${color};margin-top:14px;margin-bottom:4px;">${escapeHtml(b.label)}</div>`,
        );
      }
      body.push(
        `<div style="margin-bottom:10px;color:#0f172a;">${mathTextToHtml(b.text)}</div>`,
      );
    }

    doc.open();
    doc.write(`<!doctype html><html><head><meta charset="utf-8"/>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.17.0/dist/katex.min.css"/>
      ${katexHref ? `<link rel="stylesheet" href="${katexHref}"/>` : ""}
      <style>
        html,body{margin:0;padding:0;background:#ffffff;color:#0f172a;}
        body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:14px;line-height:1.55;padding:32px;width:756px;box-sizing:border-box;}
        .katex{color:#0f172a;}
      </style></head><body>${body.join("")}</body></html>`);
    doc.close();

    // Wait for stylesheet + fonts to load.
    await new Promise<void>((resolve) => {
      if (doc.readyState === "complete") resolve();
      else iframe.addEventListener("load", () => resolve(), { once: true });
    });
    if (doc.fonts && doc.fonts.ready) {
      try { await doc.fonts.ready; } catch { /* ignore */ }
    }
    await new Promise((r) => requestAnimationFrame(() => r(null)));

    const target = doc.body;
    iframe.style.height = `${target.scrollHeight}px`;

    const canvas = await html2canvas(target, {
      backgroundColor: "#ffffff",
      scale: 2,
      useCORS: true,
      logging: false,
      windowWidth: target.scrollWidth,
      windowHeight: target.scrollHeight,
    });

    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 24;
    const usableW = pageWidth - margin * 2;
    const usableH = pageHeight - margin * 2;

    const imgWidth = usableW;
    const pxPerPt = canvas.width / imgWidth;
    const pageHeightPx = usableH * pxPerPt;

    let renderedPx = 0;
    let pageIndex = 0;
    while (renderedPx < canvas.height) {
      const sliceHeightPx = Math.min(pageHeightPx, canvas.height - renderedPx);
      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceHeightPx;
      const ctx = pageCanvas.getContext("2d");
      if (!ctx) break;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      ctx.drawImage(
        canvas, 0, renderedPx, canvas.width, sliceHeightPx,
        0, 0, canvas.width, sliceHeightPx,
      );
      const imgData = pageCanvas.toDataURL("image/png");
      if (pageIndex > 0) pdf.addPage();
      const drawH = (sliceHeightPx / canvas.width) * imgWidth;
      pdf.addImage(imgData, "PNG", margin, margin, imgWidth, drawH);
      renderedPx += sliceHeightPx;
      pageIndex++;
    }

    pdf.save(fileName);
  } finally {
    iframe.remove();
  }
}

