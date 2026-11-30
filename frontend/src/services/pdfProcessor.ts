import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export interface BatesConfig {
  prefix: string;
  suffix: string;
  startNumber: number;
  zeroPadding: number;
  fontName: 'helv' | 'tiro' | 'cou';
  fontSize: number;
  color: string;
  position: 'bottom_right' | 'bottom_center' | 'bottom_left' | 'top_right' | 'top_center' | 'top_left';
  enableBates: boolean;
  scrubMetadata: boolean;
}

export interface RedactionRect {
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ProcessingResult {
  blob: Blob;
  pageCount: number;
  processingTimeMs: number;
}

const FONT_MAP = {
  tiro: 'Times-Roman',
  helv: 'Helvetica',
  cou: 'Courier',
} as const;

const POSITION_MAP = {
  bottom_right: { x: 'right', y: 'bottom' },
  bottom_center: { x: 'center', y: 'bottom' },
  bottom_left: { x: 'left', y: 'bottom' },
  top_right: { x: 'right', y: 'top' },
  top_center: { x: 'center', y: 'top' },
  top_left: { x: 'left', y: 'top' },
} as const;

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return {
    r: ((bigint >> 16) & 255) / 255,
    g: ((bigint >> 8) & 255) / 255,
    b: (bigint & 255) / 255,
  };
}

export async function processBatesStamp(
  file: File,
  config: BatesConfig
): Promise<ProcessingResult> {
  const startTime = performance.now();

  const pdfBytes = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(pdfBytes);

  if (config.scrubMetadata) {
    pdfDoc.setTitle('');
    pdfDoc.setAuthor('');
    pdfDoc.setSubject('');
    pdfDoc.setKeywords([]);
    pdfDoc.setProducer('');
    pdfDoc.setCreator('');
    pdfDoc.setCreationDate(new Date());
    pdfDoc.setModificationDate(new Date());
  }

  const pages = pdfDoc.getPages();
  const pageCount = pages.length;

  if (config.enableBates) {
    const fontName = FONT_MAP[config.fontName];
    const font = await pdfDoc.embedFont(StandardFonts[fontName as keyof typeof StandardFonts]);
    const color = hexToRgb(config.color);
    const fontSize = config.fontSize;
    const padding = 36; // 0.5 inch margin

    for (let i = 0; i < pageCount; i++) {
      const page = pages[i];
      const { width, height } = page.getSize();
      const number = config.startNumber + i;
      const batesText = `${config.prefix}${String(number).padStart(config.zeroPadding, '0')}${config.suffix}`;

      const textWidth = font.widthOfTextAtSize(batesText, fontSize);

      let x: number;
      let y: number;

      const pos = POSITION_MAP[config.position];

      if (pos.x === 'left') {
        x = padding;
      } else if (pos.x === 'center') {
        x = (width - textWidth) / 2;
      } else {
        x = width - textWidth - padding;
      }

      if (pos.y === 'bottom') {
        y = padding;
      } else {
        y = height - fontSize - padding;
      }

      page.drawText(batesText, {
        x,
        y,
        size: fontSize,
        font,
        color: rgb(color.r, color.g, color.b),
      });
    }
  }

  const processedPdfBytes = await pdfDoc.save({
    useObjectStreams: false,
    addDefaultPage: false,
  });

  const processingTimeMs = performance.now() - startTime;

  return {
    blob: new Blob([processedPdfBytes as unknown as ArrayBuffer], { type: 'application/pdf' }),
    pageCount,
    processingTimeMs,
  };
}

export async function processRedaction(
  file: File,
  redactions: RedactionRect[]
): Promise<ProcessingResult> {
  const startTime = performance.now();

  const pdfBytes = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pages = pdfDoc.getPages();
  const pageCount = pages.length;

  // Group redactions by page
  const redactionsByPage = new Map<number, RedactionRect[]>();
  for (const rect of redactions) {
    if (!redactionsByPage.has(rect.page)) {
      redactionsByPage.set(rect.page, []);
    }
    redactionsByPage.get(rect.page)!.push(rect);
  }

  // Apply redactions by drawing black rectangles over content
  for (const [pageIndex, rects] of redactionsByPage) {
    const page = pages[pageIndex - 1]; // Convert to 0-indexed
    if (!page) continue;

    const { height } = page.getSize();

    for (const rect of rects) {
      // Convert from PDF coordinate system (origin at bottom-left)
      // to pdf-lib coordinate system (origin at bottom-left)
      // The rect coordinates should already be in PDF points from the canvas
      page.drawRectangle({
        x: rect.x,
        y: height - rect.y - rect.height, // Flip Y coordinate
        width: rect.width,
        height: rect.height,
        color: rgb(0, 0, 0),
        opacity: 1,
      });
    }
  }

  const processedPdfBytes = await pdfDoc.save({
    useObjectStreams: false,
    addDefaultPage: false,
  });

  const processingTimeMs = performance.now() - startTime;

  return {
    blob: new Blob([processedPdfBytes as unknown as ArrayBuffer], { type: 'application/pdf' }),
    pageCount,
    processingTimeMs,
  };
}

export function createObjectUrl(blob: Blob): string {
  return URL.createObjectURL(blob);
}

export function revokeObjectUrl(url: string): void {
  URL.revokeObjectURL(url);
}