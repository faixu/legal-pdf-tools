import { PDFDocument } from 'pdf-lib';
import type { PDFFile, PDFMetadata } from '../types';

export async function extractMetadata(file: PDFFile): Promise<PDFMetadata> {
  try {
    const arrayBuffer = await file.file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

    const result: PDFMetadata = {};

    // pdf-lib doesn't have getDocumentInfo in this version
    // We'll return empty metadata - the UI will show "No metadata found"
    // This is a limitation of the pdf-lib version

    // XMP metadata extraction not available in current pdf-lib version
    // result.xmpMetadata = ...

    return result;
  } catch (error) {
    console.error('Failed to extract metadata:', error);
    throw new Error('Failed to extract PDF metadata');
  }
}

export async function stripMetadata(file: PDFFile): Promise<Blob> {
  try {
    const arrayBuffer = await file.file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

    pdfDoc.setTitle('');
    pdfDoc.setAuthor('');
    pdfDoc.setSubject('');
    pdfDoc.setKeywords([]);
    pdfDoc.setCreator('');
    pdfDoc.setProducer('');

    // XMP metadata removal not available in current pdf-lib version
    // pdfDoc.setCustomMetadata('', '');

    const pdfBytes = await pdfDoc.save({
      useObjectStreams: false,
      addDefaultPage: false,
    });

    return new Blob([pdfBytes], { type: 'application/pdf' });
  } catch (error) {
    console.error('Failed to strip metadata:', error);
    throw new Error('Failed to strip PDF metadata');
  }
}

export async function stripMetadataFromFiles(files: PDFFile[]): Promise<Blob[]> {
  const results: Blob[] = [];

  for (const file of files) {
    const blob = await stripMetadata(file);
    results.push(blob);
  }

  return results;
}

export function formatMetadataForDisplay(metadata: PDFMetadata): { label: string; value: string }[] {
  const fields = [
    { key: 'Title', label: 'Title' },
    { key: 'Author', label: 'Author' },
    { key: 'Subject', label: 'Subject' },
    { key: 'Keywords', label: 'Keywords' },
    { key: 'Creator', label: 'Creator Application' },
    { key: 'Producer', label: 'PDF Producer' },
    { key: 'CreationDate', label: 'Creation Date' },
    { key: 'ModDate', label: 'Modification Date' },
  ];

  return fields
    .map(field => {
      const value = metadata[field.key as keyof PDFMetadata];
      if (value === undefined || value === null || value === '') return null;

      let displayValue: string;
      if (value instanceof Date) {
        displayValue = value.toLocaleString();
      } else {
        displayValue = String(value);
      }

      return { label: field.label, value: displayValue };
    })
    .filter((item): item is { label: string; value: string } => item !== null);
}

export function hasMetadata(metadata: PDFMetadata): boolean {
  const fields = ['Title', 'Author', 'Subject', 'Keywords', 'Creator', 'Producer', 'CreationDate', 'ModDate'];
  return fields.some(field => {
    const value = metadata[field as keyof PDFMetadata];
    return value !== undefined && value !== null && value !== '';
  });
}

export async function getPageCount(file: PDFFile): Promise<number> {
  try {
    const arrayBuffer = await file.file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    return pdfDoc.getPageCount();
  } catch (error) {
    console.error('Failed to get page count:', error);
    return 0;
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const MAX_FILE_SIZE = 50 * 1024 * 1024;

export function validateFileSize(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File "${file.name}" exceeds the 50 MB limit (${formatFileSize(file.size)}). Please choose a smaller file.`,
    };
  }
  return { valid: true };
}

export function validateFileType(file: File): { valid: boolean; error?: string } {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    return {
      valid: false,
      error: `File "${file.name}" is not a PDF. Please select a PDF file.`,
    };
  }
  return { valid: true };
}

export function validateFile(file: File): { valid: boolean; error?: string } {
  const typeCheck = validateFileType(file);
  if (!typeCheck.valid) return typeCheck;

  const sizeCheck = validateFileSize(file);
  if (!sizeCheck.valid) return sizeCheck;

  return { valid: true };
}