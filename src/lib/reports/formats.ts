import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import { AlignmentType, Document, Packer, PageOrientation, Paragraph, ShadingType, Table, TableCell, TableRow, TextRun, WidthType } from "docx";
import { fmt, localDay } from "./format";
import type { Col, Row } from "./reports.registry";

export type Meta = { title: string; lines: string[]; about: [string, string][] };
const INK = "#1F1E1B", MUTED = "#6B675F", SAND = "#EFE8DA", PAPER = "#FAF8F4";

/* ---------------------------------------------------------------- CSV */
export function toCsv(cols: Col[], rows: Row[], tz: string) {
  const q = (s: string, guard: boolean) => `"${((guard && /^[=+\-@\t\r]/.test(s)) ? `'${s}` : s).replace(/"/g, '""')}"`; // stops formulas running in Excel
  const lines = [cols.map((c) => q(c.label, false)).join(","), ...rows.map((r) => cols.map((c) => q(fmt(r[c.key], c.type, tz), c.type === "text")).join(","))];
  return Buffer.from("\uFEFF" + lines.join("\r\n"), "utf8"); // BOM so Excel reads UTF-8
}

/* --------------------------------------------------------------- XLSX */
export async function toXlsx(meta: Meta, cols: Col[], rows: Row[], tz: string) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "ARGUS";
  wb.created = new Date();
  const ws = wb.addWorksheet("Report", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = cols.map((c) => ({ header: c.label, key: c.key, width: c.width + 2 }));

  cols.forEach((c, i) => {
    const col = ws.getColumn(i + 1);
    if (c.type === "date" || c.type === "day") col.numFmt = "dd mmm yyyy";
    if (c.type === "number") col.alignment = { horizontal: "right" };
  });
  for (const r of rows) {
    ws.addRow(cols.map((c) => {
      const v = r[c.key];
      if (v instanceof Date) return c.type === "day" ? localDay(v, tz) : c.type === "date" ? v : fmt(v, c.type, tz);
      return v ?? "";
    }));
  }
  const head = ws.getRow(1);
  head.height = 24;
  head.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FF1F1E1B" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEFE8DA" } };
    cell.alignment = { vertical: "middle", horizontal: cols[Number(cell.col) - 1]?.type === "number" ? "right" : "left" };
    cell.border = { bottom: { style: "thin", color: { argb: "FFB9B2A3" } } };
  });
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: cols.length } };

  const about = wb.addWorksheet("About");
  about.columns = [{ width: 18 }, { width: 70 }];
  about.addRow([meta.title]).font = { bold: true, size: 14 };
  about.addRow([]);
  meta.about.forEach(([k, v]) => { const r = about.addRow([k, v]); r.getCell(1).font = { bold: true }; });
  return Buffer.from(await wb.xlsx.writeBuffer());
}

/* ---------------------------------------------------------------- PDF
   Helvetica covers Latin text only. Names in other scripts are better exported as Excel. */
export function toPdf(meta: Meta, cols: Col[], rows: Row[], tz: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const landscape = cols.length > 5;
    const doc = new PDFDocument({ size: "A4", layout: landscape ? "landscape" : "portrait", margin: 36, bufferPages: true, info: { Title: meta.title, Author: "ARGUS" } });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const L = doc.page.margins.left;
    const W = doc.page.width - L - doc.page.margins.right;
    doc.font("Helvetica-Bold").fontSize(19).fillColor(INK).text(meta.title, L, 36, { width: W });
    doc.font("Helvetica").fontSize(9.5).fillColor(MUTED);
    meta.lines.forEach((l) => doc.text(l, L, doc.y + 2, { width: W }));

    const sum = cols.reduce((n, c) => n + c.width, 0);
    const widths = cols.map((c) => (c.width / sum) * W);
    const H = 22;
    const limit = () => doc.page.height - doc.page.margins.bottom - 18;
    let y = doc.y + 14;

    const cell = (text: string, i: number, x: number, bold: boolean) => {
      doc.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(9).fillColor(INK)
        .text(text, x + 6, y + 6, { width: widths[i] - 12, height: 12, ellipsis: true, align: cols[i].type === "number" ? "right" : "left" });
    };
    const header = () => {
      doc.rect(L, y, W, H).fill(SAND);
      let x = L;
      cols.forEach((c, i) => { cell(c.label, i, x, true); x += widths[i]; });
      y += H;
    };
    header();

    rows.forEach((r, n) => {
      if (y + H > limit()) { doc.addPage(); y = doc.page.margins.top; header(); }
      if (n % 2) doc.rect(L, y, W, H).fill(PAPER);
      let x = L;
      cols.forEach((c, i) => { cell(fmt(r[c.key], c.type, tz), i, x, false); x += widths[i]; });
      y += H;
    });
    if (rows.length === 0) doc.font("Helvetica").fontSize(11).fillColor(MUTED).text("No rows match these filters.", L, y + 14);

    const range = doc.bufferedPageRange();
    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(range.start + i);
      const keep = doc.page.margins.bottom;
      doc.page.margins.bottom = 0; // lets the footer sit inside the margin without adding a page
      doc.font("Helvetica").fontSize(8.5).fillColor(MUTED).text(`ARGUS  ·  Page ${i + 1} of ${range.count}`, L, doc.page.height - 28, { width: W, align: "right" });
      doc.page.margins.bottom = keep;
    }
    doc.end();
  });
}

/* --------------------------------------------------------------- DOCX */
export async function toDocx(meta: Meta, cols: Col[], rows: Row[], tz: string) {
  const landscape = cols.length > 5;
  const usable = (landscape ? 16838 : 11906) - 1440;
  const sum = cols.reduce((n, c) => n + c.width, 0);
  const widths = cols.map((c) => Math.floor((c.width / sum) * usable));
  const mk = (text: string, i: number, head: boolean, shade: boolean) =>
    new TableCell({
      width: { size: widths[i], type: WidthType.DXA },
      shading: head ? { type: ShadingType.CLEAR, fill: "EFE8DA", color: "auto" } : shade ? { type: ShadingType.CLEAR, fill: "FAF8F4", color: "auto" } : undefined,
      margins: { top: 70, bottom: 70, left: 100, right: 100 },
      children: [new Paragraph({ alignment: cols[i].type === "number" ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [new TextRun({ text, bold: head, size: 18, color: "1F1E1B" })] })],
    });

  const table = new Table({
    width: { size: usable, type: WidthType.DXA },
    columnWidths: widths,
    rows: [
      new TableRow({ tableHeader: true, cantSplit: true, children: cols.map((c, i) => mk(c.label, i, true, false)) }),
      ...rows.map((r, n) => new TableRow({ cantSplit: true, children: cols.map((c, i) => mk(fmt(r[c.key], c.type, tz), i, false, n % 2 === 1)) })),
    ],
  });

  const doc = new Document({
    creator: "ARGUS",
    title: meta.title,
    styles: { default: { document: { run: { font: "Calibri", size: 20 } } } },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838, orientation: landscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT }, margin: { top: 720, right: 720, bottom: 720, left: 720 } } },
      children: [
        new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: meta.title, bold: true, size: 36, color: "1F1E1B" })] }),
        ...meta.lines.map((l) => new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: l, size: 19, color: "6B675F" })] })),
        new Paragraph({ spacing: { after: 200 }, children: [] }),
        table,
      ],
    }],
  });
  return Buffer.from(await Packer.toBuffer(doc));
}