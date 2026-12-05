import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import type { RedactionBox, PDFFile, ReasonCode } from '../types';
import { getReasonCodeColor } from './piiPatterns';

const REDACTION_DPI = 200;
const SCALE_FACTOR = REDACTION_DPI / 72;

export interface RedactionOptions {
  boxes: RedactionBox[];
  reasonCodesEnabled: boolean;
  defaultReasonCode: ReasonCode;
}

async function loadPdfJs() {
  const pdfjsLib = await import('pdfjs-dist');
  const pdfWorker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker.default;
  return pdfjsLib;
}

async function renderPageToCanvas(
  pdfjsLib: any,
  pdfData: ArrayBuffer,
  pageNumber: number,
  scale: number = SCALE_FACTOR
): Promise<HTMLCanvasElement> {
  const loadingTask = pdfjsLib.getDocument({ data: pdfData });
  const pdfDocument = await loadingTask.promise;
  const page = await pdfDocument.getPage(pageNumber);
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  canvas.width = viewport.width;
  canvas.height = viewport.height;

  const renderContext = {
    canvasContext: context,
    viewport,
  };

  await page.render(renderContext).promise;
  return canvas;
}

function drawRedactionBoxesOnCanvas(
  canvas: HTMLCanvasElement,
  boxes: RedactionBox[],
  pageNumber: number,
  reasonCodesEnabled: boolean,
  defaultReasonCode: ReasonCode
): void {
  const ctx = canvas.getContext('2d')!;
  const pageBoxes = boxes.filter(box => box.pageNumber === pageNumber);

  for (const box of pageBoxes) {
    const color = box.color || getReasonCodeColor(box.reasonCode || defaultReasonCode);

    ctx.fillStyle = '#000000';
    ctx.fillRect(box.x, box.y, box.width, box.height);

    if (reasonCodesEnabled && box.reasonCode) {
      const textColor = '#FFFFFF';
      const fontSize = Math.max(8, Math.min(box.height * 0.6, 14));
      ctx.font = `${fontSize}px Helvetica, Arial, sans-serif`;
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const textX = box.x + box.width / 2;
      const textY = box.y + box.height / 2;
      ctx.fillText(box.reasonCode, textX, textY);
    }
  }
}

export async function applyPermanentRedaction(
  file: PDFFile,
  options: RedactionOptions,
  onProgress?: (stage: string, progress: number) => void
): Promise<Blob> {
  if (onProgress) onProgress('Loading PDF...', 10);

  const arrayBuffer = await file.file.arrayBuffer();
  const pdfjsLib = await loadPdfJs();

  if (onProgress) onProgress('Rendering pages...', 20);

  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDocument = await loadingTask.promise;
  const pageCount = pdfDocument.numPages;

  const pdfDoc = await PDFDocument.create();
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    if (onProgress) onProgress(`Processing page ${pageNum} of ${pageCount}...`, 20 + (pageNum / pageCount) * 70);

    const canvas = await renderPageToCanvas(pdfjsLib, arrayBuffer, pageNum);
    drawRedactionBoxesOnCanvas(
      canvas,
      options.boxes,
      pageNum,
      options.reasonCodesEnabled,
      options.defaultReasonCode
    );

    const imageBytes = canvas.toDataURL('image/png').split(',')[1];
    const imageBuffer = Uint8Array.from(atob(imageBytes), c => c.charCodeAt(0));
    const pngImage = await pdfDoc.embedPng(imageBuffer);

    const page = pdfDoc.addPage([canvas.width / SCALE_FACTOR, canvas.height / SCALE_FACTOR]);
    page.drawImage(pngImage, {
      x: 0,
      y: 0,
      width: canvas.width / SCALE_FACTOR,
      height: canvas.height / SCALE_FACTOR,
    });
  }

  if (onProgress) onProgress('Finalizing PDF...', 95);

  const pdfBytes = await pdfDoc.save({
    useObjectStreams: false,
    addDefaultPage: false,
  });

  if (onProgress) onProgress('Complete', 100);

  return new Blob([pdfBytes], { type: 'application/pdf' });
}

export async function applyRedactionToMultipleFiles(
  files: PDFFile[],
  options: RedactionOptions,
  onProgress?: (fileIndex: number, totalFiles: number, stage: string, progress: number) => void
): Promise<Blob[]> {
  const results: Blob[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const fileProgress = (stage: string, progress: number) => {
      if (onProgress) onProgress(i, files.length, stage, progress);
    };

    const blob = await applyPermanentRedaction(file, options, fileProgress);
    results.push(blob);
  }

  return results;
}

export function convertCanvasCoordsToPdfCoords(
  canvasX: number,
  canvasY: number,
  canvasWidth: number,
  canvasHeight: number,
  pdfWidth: number,
  pdfHeight: number
): { x: number; y: number; width: number; height: number } {
  const scaleX = pdfWidth / canvasWidth;
  const scaleY = pdfHeight / canvasHeight;

  return {
    x: canvasX * scaleX,
    y: (canvasHeight - canvasY) * scaleY,
    width: 0,
    height: 0,
  };
}

export function convertPdfCoordsToCanvasCoords(
  pdfX: number,
  pdfY: number,
  pdfWidth: number,
  pdfHeight: number,
  canvasWidth: number,
  canvasHeight: number
): { x: number; y: number } {
  const scaleX = canvasWidth / pdfWidth;
  const scaleY = canvasHeight / pdfHeight;

  return {
    x: pdfX * scaleX,
    y: canvasHeight - (pdfY * scaleY),
  };
}

export interface TextMatch {
  pageNumber: number;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  patternId: string;
}

export async function findPIIMatches(
  file: PDFFile,
  patterns: { id: string; pattern: RegExp; enabled: boolean; reasonCode: string }[],
  onProgress?: (page: number, total: number) => void
): Promise<TextMatch[]> {
  const arrayBuffer = await file.file.arrayBuffer();
  const pdfjsLib = await loadPdfJs();

  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDocument = await loadingTask.promise;
  const pageCount = pdfDocument.numPages;

  const matches: TextMatch[] = [];

  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    if (onProgress) onProgress(pageNum, pageCount);

    const page = await pdfDocument.getPage(pageNum);
    const textContent = await page.getTextContent();
    const viewport = page.getViewport({ scale: 1 });

    for (const item of textContent.items) {
      if ('str' in item && item.str.trim()) {
        const text = item.str;

        for (const patternConfig of patterns) {
          if (!patternConfig.enabled) continue;

          const matches_found = text.matchAll(patternConfig.pattern);
          for (const match of matches_found) {
            if (match.index !== undefined) {
              const [x, y] = item.transform.slice(4, 6);
              const fontSize = Math.abs(item.transform[0]) || 12;

              matches.push({
                pageNumber: pageNum,
                text: match[0],
                x: x * SCALE_FACTOR,
                y: (viewport.height - y - fontSize) * SCALE_FACTOR,
                width: (match[0].length / text.length) * (item.width || 100) * SCALE_FACTOR,
                height: fontSize * SCALE_FACTOR * 1.2,
                patternId: patternConfig.id,
              });
            }
          }
        }
      }
    }
  }

  return matches;
}

export function createRedactionBoxFromMatch(
  match: TextMatch,
  reasonCode: ReasonCode,
  padding: number = 4
): RedactionBox {
  return {
    id: `redaction-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    pageNumber: match.pageNumber,
    x: Math.max(0, match.x - padding),
    y: Math.max(0, match.y - padding),
    width: match.width + padding * 2,
    height: match.height + padding * 2,
    reasonCode,
    label: reasonCode,
    color: getReasonCodeColor(reasonCode),
  };
}

export async function getPageDimensions(file: PDFFile): Promise<{ width: number; height: number }[]> {
  const arrayBuffer = await file.file.arrayBuffer();
  const pdfjsLib = await loadPdfJs();

  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDocument = await loadingTask.promise;
  const pageCount = pdfDocument.numPages;

  const dimensions: { width: number; height: number }[] = [];

  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    const page = await pdfDocument.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });
    dimensions.push({ width: viewport.width, height: viewport.height });
  }

  return dimensions;
}