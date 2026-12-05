import React, { useEffect, useRef, useCallback, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, RotateCw, ZoomIn, ZoomOut, Download, Maximize2, Minimize2 } from 'lucide-react';
import type { PDFFile, RedactionBox } from '../types';

interface PreviewViewerProps {
  file: PDFFile | null;
  currentPage: number;
  onPageChange: (page: number) => void;
  onRotate: (delta: number) => void;
  onZoom: (scale: number) => void;
  scale: number;
  rotation: number;
  redactionBoxes: RedactionBox[];
  batesPreview?: {
    text: string;
    x: number;
    y: number;
    fontSize: number;
    color: string;
    secondaryText?: string;
  };
  disabled?: boolean;
}

const MIN_SCALE = 0.5;
const MAX_SCALE = 3;
const SCALE_STEP = 0.25;

export function PreviewViewer({
  file,
  currentPage,
  onPageChange,
  onRotate,
  onZoom,
  scale,
  rotation,
  redactionBoxes,
  batesPreview,
  disabled = false,
}: PreviewViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pdfDocRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  const pageBoxes = redactionBoxes.filter(box => box.pageNumber === currentPage);

  const loadPdf = useCallback(async () => {
    if (!file) return;

    setIsLoading(true);
    setError(null);

    try {
      const pdfjsLib = await import('pdfjs-dist');
      const pdfWorker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
      pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker.default;

      const arrayBuffer = await file.file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      pdfDocRef.current = await loadingTask.promise;

      await renderPage();
    } catch (err) {
      console.error('Failed to load PDF:', err);
      setError('Failed to load PDF preview');
    } finally {
      setIsLoading(false);
    }
  }, [file]);

  const renderPage = useCallback(async () => {
    if (!pdfDocRef.current || !canvasRef.current || !containerRef.current) return;

    try {
      const page = await pdfDocRef.current.getPage(currentPage);
      const viewport = page.getViewport({ scale, rotation });

      const containerWidth = containerRef.current.clientWidth;
      const maxWidth = Math.min(viewport.width, containerWidth - 32);

      const adjustedScale = maxWidth / viewport.width;
      const adjustedViewport = page.getViewport({ scale: adjustedScale, rotation });

      const canvas = canvasRef.current;
      const context = canvas.getContext('2d')!;

      canvas.width = adjustedViewport.width;
      canvas.height = adjustedViewport.height;
      setCanvasSize({ width: adjustedViewport.width, height: adjustedViewport.height });

      const renderContext = {
        canvasContext: context,
        viewport: adjustedViewport,
      };

      await page.render(renderContext).promise;

      drawOverlays(context, adjustedViewport);
    } catch (err) {
      console.error('Failed to render page:', err);
      setError('Failed to render page');
    }
  }, [currentPage, scale, rotation, redactionBoxes, batesPreview]);

  const drawOverlays = (ctx: CanvasRenderingContext2D, viewport: any) => {
    const scaleX = viewport.width / (canvasRef.current?.width || 1);
    const scaleY = viewport.height / (canvasRef.current?.height || 1);

    ctx.save();
    ctx.scale(scaleX, scaleY);

    for (const box of pageBoxes) {
      ctx.strokeStyle = box.color || '#991B1B';
      ctx.lineWidth = 2 / Math.min(scaleX, scaleY);
      ctx.fillStyle = `${box.color || '#991B1B'}40`;

      ctx.fillRect(box.x, box.y, box.width, box.height);
      ctx.strokeRect(box.x, box.y, box.width, box.height);

      if (box.reasonCode) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold ${Math.max(8, box.height * 0.5)}px Helvetica, Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(box.reasonCode, box.x + box.width / 2, box.y + box.height / 2);
      }
    }

    if (batesPreview) {
      const colorMap: Record<string, string> = {
        black: '#000000',
        navy: '#1E3A5F',
        red: '#991B1B',
        gray: '#64748B',
      };

      ctx.fillStyle = colorMap[batesPreview.color] || '#000000';
      ctx.font = `bold ${batesPreview.fontSize}px Helvetica, Arial, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(batesPreview.text, batesPreview.x, batesPreview.y);

      if (batesPreview.secondaryText) {
        ctx.font = `bold ${batesPreview.fontSize * 0.7}px Helvetica, Arial, sans-serif`;
        ctx.fillText(batesPreview.secondaryText, batesPreview.x, batesPreview.y - batesPreview.fontSize - 4);
      }
    }

    ctx.restore();
  };

  useEffect(() => {
    loadPdf();
  }, [loadPdf]);

  useEffect(() => {
    if (pdfDocRef.current) {
      renderPage();
    }
  }, [currentPage, scale, rotation, renderPage]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale - e.deltaY * 0.001));
      onZoom(Math.round(newScale * 100) / 100);
    }
  }, [scale, onZoom]);

  const goToPage = (delta: number) => {
    if (!file) return;
    const newPage = Math.max(1, Math.min(file.pageCount || 1, currentPage + delta));
    onPageChange(newPage);
  };

  if (!file) {
    return (
      <div className="canvas-container flex-1 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <svg className="w-16 h-16 mx-auto text-nordic-border mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          <p className="text-nordic-heading font-medium">No file selected</p>
          <p className="text-nordic-body text-nordic-muted mt-1">Upload a PDF to see preview</p>
        </div>
      </div>
    );
  }

  return (
    <div className="canvas-container flex-1 flex flex-col" onWheel={handleWheel}>
      <div className="flex items-center justify-between p-3 border-b border-nordic-border bg-nordic-off-white">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => goToPage(-1)}
            disabled={disabled || currentPage <= 1}
            className="page-nav-btn"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <span className="text-nordic-heading font-mono text-lg">
            Page {currentPage} of {file.pageCount || '?'}
          </span>

          <button
            type="button"
            onClick={() => goToPage(1)}
            disabled={disabled || currentPage >= (file.pageCount || 1)}
            className="page-nav-btn"
            aria-label="Next page"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onRotate(-90)}
            disabled={disabled}
            className="page-nav-btn"
            aria-label="Rotate counter-clockwise"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onRotate(90)}
            disabled={disabled}
            className="page-nav-btn"
            aria-label="Rotate clockwise"
          >
            <RotateCw className="w-5 h-5" />
          </button>

          <div className="divider h-6 mx-1" />

          <button
            type="button"
            onClick={() => onZoom(Math.max(MIN_SCALE, scale - SCALE_STEP))}
            disabled={disabled || scale <= MIN_SCALE}
            className="page-nav-btn"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-5 h-5" />
          </button>

          <span className="text-nordic-body font-mono text-sm w-16 text-center">
            {Math.round(scale * 100)}%
          </span>

          <button
            type="button"
            onClick={() => onZoom(Math.min(MAX_SCALE, scale + SCALE_STEP))}
            disabled={disabled || scale >= MAX_SCALE}
            className="page-nav-btn"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onZoom(1)}
            disabled={disabled || scale === 1}
            className="page-nav-btn"
            aria-label="Reset zoom"
            title="Reset zoom"
          >
            <Maximize2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="canvas-wrapper flex-1 overflow-auto bg-nordic-off-white flex items-center justify-center p-4"
        role="region"
        aria-label="PDF preview"
        tabIndex={0}
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-nordic-off-white/80 z-10">
            <div className="text-center">
              <div className="w-10 h-10 border-2 border-nordic-accent-navy border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-nordic-heading">Rendering page {currentPage}...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-nordic-off-white/80 z-10">
            <div className="text-center p-6">
              <svg className="w-12 h-12 mx-auto text-nordic-accent-crimson mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <p className="text-nordic-heading">{error}</p>
            </div>
          </div>
        )}

        <canvas
          ref={canvasRef}
          className="shadow-editorial"
          style={{
            width: canvasSize.width,
            height: canvasSize.height,
            maxWidth: '100%',
          }}
          aria-label={`Page ${currentPage} of ${file.name}`}
        />
      </div>

      <div className="flex items-center justify-center gap-2 p-3 border-t border-nordic-border bg-nordic-off-white">
        <span className="text-nordic-caption text-nordic-muted">
          {file.name} • {formatFileSize(file.size)} • {file.pageCount} page{file.pageCount !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}