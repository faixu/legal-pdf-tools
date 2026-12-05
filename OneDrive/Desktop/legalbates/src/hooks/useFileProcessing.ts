import { useState, useCallback, useRef } from 'react';
import type { PDFFile, ProcessingResult } from '../types';
import { validateFile, formatFileSize, MAX_FILE_SIZE } from '../lib/metadataEngine';
import { getPageCount } from '../lib/metadataEngine';

export function useFileProcessing() {
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  const addFiles = useCallback(async (newFiles: FileList | File[]): Promise<PDFFile[]> => {
    const validFiles: PDFFile[] = [];
    const errors: string[] = [];

    for (const file of Array.from(newFiles)) {
      const validation = validateFile(file);
      if (!validation.valid) {
        errors.push(validation.error!);
        continue;
      }

      const existingIndex = files.findIndex(f => f.name === file.name && f.size === file.size);
      if (existingIndex >= 0) {
        errors.push(`File "${file.name}" is already added`);
        continue;
      }

      const objectUrl = URL.createObjectURL(file);
      objectUrlsRef.current.push(objectUrl);

      let pageCount: number;
      try {
        pageCount = await getPageCount({ id: '', file, name: file.name, size: file.size });
      } catch {
        pageCount = 0;
      }

      const pdfFile: PDFFile = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        file,
        name: file.name,
        size: file.size,
        pageCount,
        previewUrl: objectUrl,
      };

      validFiles.push(pdfFile);
    }

    if (validFiles.length > 0) {
      setFiles(prev => [...prev, ...validFiles]);
    }

    if (errors.length > 0) {
      setError(errors.join('\n'));
      setTimeout(() => setError(null), 5000);
    }

    return validFiles;
  }, [files]);

  const removeFile = useCallback((id: string) => {
    setFiles(prev => {
      const file = prev.find(f => f.id === id);
      if (file?.previewUrl) {
        URL.revokeObjectURL(file.previewUrl);
        objectUrlsRef.current = objectUrlsRef.current.filter(url => url !== file.previewUrl);
      }
      return prev.filter(f => f.id !== id);
    });
  }, []);

  const clearFiles = useCallback(() => {
    for (const url of objectUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    objectUrlsRef.current = [];
    setFiles([]);
  }, []);

  const reorderFiles = useCallback((fromIndex: number, toIndex: number) => {
    setFiles(prev => {
      const newFiles = [...prev];
      const [removed] = newFiles.splice(fromIndex, 1);
      newFiles.splice(toIndex, 0, removed);
      return newFiles;
    });
  }, []);

  const updateFileMetadata = useCallback(async (id: string, metadata: Partial<PDFFile>) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, ...metadata } : f));
  }, []);

  const revokeAllObjectUrls = useCallback(() => {
    for (const url of objectUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    objectUrlsRef.current = [];
  }, []);

  return {
    files,
    isProcessing,
    error,
    addFiles,
    removeFile,
    clearFiles,
    reorderFiles,
    updateFileMetadata,
    revokeAllObjectUrls,
    setIsProcessing,
    setError,
  };
}

export function useDragAndDrop(onFilesSelected: (files: File[]) => void) {
  const [isDragging, setIsDragging] = useState(false);
  const dragCounter = useRef(0);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragging(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current = 0;
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(Array.from(e.dataTransfer.files));
    }
  }, [onFilesSelected]);

  return {
    isDragging,
    dragProps: {
      onDragEnter: handleDragEnter,
      onDragLeave: handleDragLeave,
      onDragOver: handleDragOver,
      onDrop: handleDrop,
    },
  };
}

export function useFileInput(onFilesSelected: (files: File[]) => void) {
  const inputRef = useRef<HTMLInputElement>(null);

  const openFileDialog = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(Array.from(e.target.files));
      e.target.value = '';
    }
  }, [onFilesSelected]);

  return {
    inputRef,
    openFileDialog,
    handleFileChange,
  };
}