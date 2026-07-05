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
 * Render blocks to a hidden HTML container, snapshot with html2canvas,
 * and paginate into a jsPDF. Math renders via KaTeX.
 */
export async function exportBlocksToPdf(opts: ExportOpts): Promise<void> {
  const { title, subtitle, blocks, fileName } = opts;

  const container = document.createElement("div");
  container.style.position = "fixed";
  container.style.left = "-10000px";
  container.style.top = "0";
  container.style.width = "780px";
  container.style.padding = "32px";
  container.style.background = "#ffffff";
  container.style.color = "#0f172a";
  container.style.fontFamily = "system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
  container.style.fontSize = "14px";
  container.style.lineHeight = "1.55";

  const parts: string[] = [];
  parts.push(
    `<h1 style="font-size:22px;margin:0 0 6px;font-weight:700;">${escapeHtml(title)}</h1>`,
  );
  if (subtitle) {
    parts.push(
      `<div style="color:#64748b;font-size:12px;margin-bottom:18px;">${escapeHtml(subtitle)}</div>`,
    );
  }
  for (const b of blocks) {
    if (b.label) {
      const color = b.role === "user" ? "#1e293b" : "#4338ca";
      parts.push(
        `<div style="font-weight:700;color:${color};margin-top:14px;margin-bottom:4px;">${escapeHtml(b.label)}</div>`,
      );
    }
    parts.push(
      `<div style="margin-bottom:10px;white-space:normal;">${mathTextToHtml(b.text)}</div>`,
    );
  }
  container.innerHTML = parts.join("");
  document.body.appendChild(container);

  try {
    // Wait a frame so KaTeX styles apply.
    await new Promise((r) => requestAnimationFrame(() => r(null)));

    const canvas = await html2canvas(container, {
      backgroundColor: "#ffffff",
      scale: 2,
      useCORS: true,
      logging: false,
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
        canvas,
        0,
        renderedPx,
        canvas.width,
        sliceHeightPx,
        0,
        0,
        canvas.width,
        sliceHeightPx,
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
    container.remove();
  }
}
