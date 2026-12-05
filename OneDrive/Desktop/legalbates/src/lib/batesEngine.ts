import { PDFDocument, rgb, StandardFonts, PageSizes } from 'pdf-lib';
import type { BatesConfig, PDFFile } from '../types';

export interface BatesStampOptions {
  prefix: string;
  suffix: string;
  startNumber: number;
  zeroPadding: number;
  placement: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
  margin: { x: number; y: number };
  fontSize: number;
  fontColor: 'black' | 'navy' | 'red' | 'gray';
  secondaryStamp?: string;
  secondaryStampEnabled: boolean;
}

const COLOR_MAP: Record<'black' | 'navy' | 'red' | 'gray', [number, number, number]> = {
  black: [0, 0, 0],
  navy: [0.117, 0.227, 0.372],
  red: [0.6, 0.105, 0.105],
  gray: [0.392, 0.427, 0.478],
};

function getPlacementCoordinates(
  placement: BatesStampOptions['placement'],
  pageWidth: number,
  pageHeight: number,
  margin: { x: number; y: number },
  textWidth: number,
  textHeight: number,
  secondaryTextWidth: number = 0
): { x: number; y: number; secondaryY?: number } {
  const marginX = margin.x * 72;
  const marginY = margin.y * 72;

  let x: number;
  let y: number;

  switch (placement) {
    case 'top-left':
      x = marginX;
      y = pageHeight - marginY - textHeight;
      break;
    case 'top-center':
      x = (pageWidth - textWidth) / 2;
      y = pageHeight - marginY - textHeight;
      break;
    case 'top-right':
      x = pageWidth - marginX - textWidth;
      y = pageHeight - marginY - textHeight;
      break;
    case 'bottom-left':
      x = marginX;
      y = marginY;
      break;
    case 'bottom-center':
      x = (pageWidth - textWidth) / 2;
      y = marginY;
      break;
    case 'bottom-right':
      x = pageWidth - marginX - textWidth;
      y = marginY;
      break;
  }

  let secondaryY: number | undefined;
  if (secondaryTextWidth > 0) {
    const secondaryHeight = 10;
    switch (placement) {
      case 'top-left':
      case 'top-center':
      case 'top-right':
        secondaryY = y - secondaryHeight - 4;
        break;
      case 'bottom-left':
      case 'bottom-center':
      case 'bottom-right':
        secondaryY = y + textHeight + 4;
        break;
    }
  }

  return { x, y, secondaryY };
}

export async function applyBatesNumbering(
  files: PDFFile[],
  options: BatesStampOptions,
  onProgress?: (current: number, total: number, filename: string) => void
): Promise<Blob[]> {
  const results: Blob[] = [];
  let currentNumber = options.startNumber;
  let fileIndex = 0;

  for (const file of files) {
    if (onProgress) onProgress(fileIndex + 1, files.length, file.name);

    try {
      const arrayBuffer = await file.file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const pages = pdfDoc.getPages();
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      const [r, g, b] = COLOR_MAP[options.fontColor];
      const fontColor = rgb(r, g, b);

      for (let pageIndex = 0; pageIndex < pages.length; pageIndex++) {
        const page = pages[pageIndex];
        const { width: pageWidth, height: pageHeight } = page.getSize();

        const batesNumber = formatBatesNumber(options, currentNumber - options.startNumber);
        currentNumber++;

        const textWidth = helveticaFont.widthOfTextAtSize(batesNumber, options.fontSize);
        const textHeight = options.fontSize;

        const { x, y, secondaryY } = getPlacementCoordinates(
          options.placement,
          pageWidth,
          pageHeight,
          options.margin,
          textWidth,
          textHeight
        );

        page.drawText(batesNumber, {
          x,
          y,
          size: options.fontSize,
          font: helveticaFont,
          color: fontColor,
        });

        if (options.secondaryStampEnabled && options.secondaryStamp) {
          const secondaryText = options.secondaryStamp;
          const secondaryWidth = helveticaBold.widthOfTextAtSize(secondaryText, options.fontSize * 0.7);
          const secondaryHeight = options.fontSize * 0.7;

          const { x: secondaryX, y: secondaryYPos } = getPlacementCoordinates(
            options.placement,
            pageWidth,
            pageHeight,
            options.margin,
            secondaryWidth,
            secondaryHeight
          );

          page.drawText(secondaryText, {
            x: secondaryX,
            y: secondaryYPos ?? (secondaryY ?? y),
            size: options.fontSize * 0.7,
            font: helveticaBold,
            color: fontColor,
          });
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      results.push(blob);
    } catch (error) {
      console.error(`Failed to process ${file.name}:`, error);
      throw new Error(`Failed to apply Bates numbering to ${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    fileIndex++;
  }

  return results;
}

export async function mergePDFsWithBates(
  files: PDFFile[],
  options: BatesStampOptions,
  onProgress?: (current: number, total: number, filename: string) => void
): Promise<Blob> {
  const mergedPdf = await PDFDocument.create();
  const helveticaFont = await mergedPdf.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await mergedPdf.embedFont(StandardFonts.HelveticaBold);

  const [r, g, b] = COLOR_MAP[options.fontColor];
  const fontColor = rgb(r, g, b);

  let currentNumber = options.startNumber;
  let fileIndex = 0;

  for (const file of files) {
    if (onProgress) onProgress(fileIndex + 1, files.length, file.name);

    try {
      const arrayBuffer = await file.file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const pages = pdfDoc.getPages();

      for (let pageIndex = 0; pageIndex < pages.length; pageIndex++) {
        const [copiedPage] = await mergedPdf.copyPages(pdfDoc, [pageIndex]);
        const { width: pageWidth, height: pageHeight } = copiedPage.getSize();

        const batesNumber = formatBatesNumber(options, currentNumber - options.startNumber);
        currentNumber++;

        const textWidth = helveticaFont.widthOfTextAtSize(batesNumber, options.fontSize);
        const textHeight = options.fontSize;

        const { x, y, secondaryY } = getPlacementCoordinates(
          options.placement,
          pageWidth,
          pageHeight,
          options.margin,
          textWidth,
          textHeight
        );

        copiedPage.drawText(batesNumber, {
          x,
          y,
          size: options.fontSize,
          font: helveticaFont,
          color: fontColor,
        });

        if (options.secondaryStampEnabled && options.secondaryStamp) {
          const secondaryText = options.secondaryStamp;
          const secondaryWidth = helveticaBold.widthOfTextAtSize(secondaryText, options.fontSize * 0.7);
          const secondaryHeight = options.fontSize * 0.7;

          const { x: secondaryX, y: secondaryYPos } = getPlacementCoordinates(
            options.placement,
            pageWidth,
            pageHeight,
            options.margin,
            secondaryWidth,
            secondaryHeight
          );

          copiedPage.drawText(secondaryText, {
            x: secondaryX,
            y: secondaryYPos ?? (secondaryY ?? y),
            size: options.fontSize * 0.7,
            font: helveticaBold,
            color: fontColor,
          });
        }

        mergedPdf.addPage(copiedPage);
      }
    } catch (error) {
      console.error(`Failed to process ${file.name}:`, error);
      throw new Error(`Failed to process ${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    fileIndex++;
  }

  const pdfBytes = await mergedPdf.save();
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

export function formatBatesNumber(options: BatesStampOptions, index: number): string {
  const number = options.startNumber + index;
  const padded = number.toString().padStart(options.zeroPadding, '0');
  return `${options.prefix}${padded}${options.suffix}`;
}

export function generatePreviewText(options: BatesStampOptions): string {
  return formatBatesNumber(options, 0);
}

export function validateBatesConfig(config: Partial<BatesConfig>): string[] {
  const errors: string[] = [];

  if (!config.prefix || config.prefix.trim() === '') {
    errors.push('Prefix is required');
  }

  if (config.startNumber !== undefined && config.startNumber < 1) {
    errors.push('Start number must be at least 1');
  }

  if (config.zeroPadding !== undefined && (config.zeroPadding < 3 || config.zeroPadding > 8)) {
    errors.push('Zero padding must be between 3 and 8');
  }

  if (config.fontSize !== undefined && (config.fontSize < 8 || config.fontSize > 18)) {
    errors.push('Font size must be between 8 and 18 points');
  }

  if (config.margin) {
    if (config.margin.x < 0 || config.margin.x > 2) {
      errors.push('Horizontal margin must be between 0 and 2 inches');
    }
    if (config.margin.y < 0 || config.margin.y > 2) {
      errors.push('Vertical margin must be between 0 and 2 inches');
    }
  }

  return errors;
}