import katex from "katex";
// jsPDF is dynamically imported to reduce bundle size.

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
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export interface HtmlBlock {
  type: "text" | "inline-math" | "display-math";
  html: string;
}

/**
 * Convert a chunk of text that may contain LaTeX delimiters
 * ($...$, $$...$$, \(...\), \[...\]) into HTML with KaTeX-rendered math.
 */
export function convertToHtmlBlocks(input: string): HtmlBlock[] {
  const blocks: HtmlBlock[] = [];
  let i = 0;
  let buf = "";

  const flushText = () => {
    if (buf) {
      blocks.push({ type: "text", html: escapeHtml(buf).replace(/\n/g, "<br/>") });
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
        const mathHtml = renderTex(input.slice(i + 2, end), true);
        blocks.push({ type: "display-math", html: mathHtml });
        i = end + 2;
        continue;
      }
    }
    if (ch === "\\" && next === "(") {
      const end = input.indexOf("\\)", i + 2);
      if (end !== -1) {
        flushText();
        const mathHtml = renderTex(input.slice(i + 2, end), false);
        blocks.push({ type: "inline-math", html: mathHtml });
        i = end + 2;
        continue;
      }
    }
    if (ch === "$" && next === "$") {
      const end = input.indexOf("$$", i + 2);
      if (end !== -1) {
        flushText();
        const mathHtml = renderTex(input.slice(i + 2, end), true);
        blocks.push({ type: "display-math", html: mathHtml });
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
          const mathHtml = renderTex(inner, false);
          blocks.push({ type: "inline-math", html: mathHtml });
          i = j + 1;
          continue;
        }
      }
    }
    buf += ch;
    i++;
  }
  flushText();
  return blocks;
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
 * Strip LaTeX delimiters and return plain text for PDF text rendering.
 */
function stripLatex(text: string): string {
  return text
    .replace(/\$\$(.*?)\$\$/g, "$1")
    .replace(/\$(.*?)\$/g, "$1")
    .replace(/\\\[(.*?)\\\]/g, "$1")
    .replace(/\\\((.*?)\\\)/g, "$1");
}

/**
 * Export tutor conversation to PDF using pure jsPDF text rendering.
 * This approach avoids html2canvas entirely (which has oklch() color issues).
 */
export async function exportBlocksToPdf(opts: ExportOpts): Promise<void> {
  const { title, subtitle, blocks, fileName } = opts;

  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 40;
  const usableW = pageWidth - margin * 2;
  let y = margin;

  const addPage = () => {
    pdf.addPage();
    y = margin;
  };

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - margin) {
      addPage();
    }
  };

  // ── Title ──
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(18);
  pdf.setTextColor(15, 23, 42); // slate-900
  const titleLines = pdf.splitTextToSize(title, usableW);
  checkPageBreak(titleLines.length * 22);
  pdf.text(titleLines, margin, y);
  y += titleLines.length * 22;

  // ── Subtitle ──
  if (subtitle) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(100, 116, 139); // slate-500
    pdf.text(subtitle, margin, y);
    y += 18;
  }

  // ── Separator line ──
  y += 6;
  pdf.setDrawColor(226, 232, 240); // slate-200
  pdf.setLineWidth(0.5);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 14;

  // ── Blocks ──
  for (const block of blocks) {
    // Label (role header)
    if (block.label) {
      checkPageBreak(30);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(11);
      pdf.setTextColor(
        block.role === "user" ? 30 : 67,
        block.role === "user" ? 41 : 56,
        block.role === "user" ? 59 : 202,
      );
      pdf.text(block.label, margin, y);
      y += 16;
    }

    // Body text
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10.5);
    pdf.setTextColor(15, 23, 42); // slate-900

    const plainText = stripLatex(block.text);
    const lines = pdf.splitTextToSize(plainText, usableW);

    for (const line of lines) {
      checkPageBreak(14);
      pdf.text(line, margin, y);
      y += 14;
    }

    y += 8; // gap between blocks
  }

  // ── Footer on each page ──
  const totalPages = pdf.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(148, 163, 184); // slate-400
    pdf.text(`MathGenius AI — Page ${p} of ${totalPages}`, pageWidth / 2, pageHeight - 20, {
      align: "center",
    });
  }

  pdf.save(fileName);
}
