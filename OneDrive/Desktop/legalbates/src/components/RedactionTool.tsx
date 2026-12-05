import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Search, X, Eye, EyeOff, Trash2, Scan, AlertTriangle } from 'lucide-react';
import type { RedactionConfig, RedactionBox, ReasonCode, PIIPattern } from '../types';
import { REASON_CODES, PII_PATTERNS } from '../lib/piiPatterns';
import { findPIIMatches, createRedactionBoxFromMatch } from '../lib/redactionEngine';

interface RedactionToolProps {
  config: RedactionConfig;
  onConfigChange: (config: Partial<RedactionConfig>) => void;
  files: Array<{ id: string; name: string; pageCount: number }>;
  currentPage: number;
  onPageChange: (page: number) => void;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  containerRef: React.RefObject<HTMLDivElement>;
  pdfWidth: number;
  pdfHeight: number;
  disabled?: boolean;
}

export function RedactionTool({
  config,
  onConfigChange,
  files,
  currentPage,
  onPageChange,
  canvasRef,
  containerRef,
  pdfWidth,
  pdfHeight,
  disabled = false,
}: RedactionToolProps) {
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [currentPos, setCurrentPos] = useState<{ x: number; y: number } | null>(null);
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(null);
  const [showReasonCodes, setShowReasonCodes] = useState(config.reasonCodesEnabled);
  const [piiScanResults, setPiiScanResults] = useState<Array<{ box: RedactionBox; patternName: string }>>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState({ page: 0, total: 0 });
  const [customKeyword, setCustomKeyword] = useState('');

  const pageBoxes = config.boxes.filter(box => box.pageNumber === currentPage);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setStartPos({ x, y });
    setCurrentPos({ x, y });
    setIsDrawing(true);
    setSelectedBoxId(null);
  }, [disabled]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !startPos) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setCurrentPos({ x, y });
  }, [isDrawing, startPos]);

  const handleMouseUp = useCallback(() => {
    if (!isDrawing || !startPos || !currentPos) {
      setIsDrawing(false);
      setStartPos(null);
      setCurrentPos(null);
      return;
    }

    const x = Math.min(startPos.x, currentPos.x);
    const y = Math.min(startPos.y, currentPos.y);
    const width = Math.abs(currentPos.x - startPos.x);
    const height = Math.abs(currentPos.y - startPos.y);

    if (width > 5 && height > 5) {
      const scaleX = pdfWidth / (canvasRef.current?.width || 1);
      const scaleY = pdfHeight / (canvasRef.current?.height || 1);

      const newBox: RedactionBox = {
        id: `redaction-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        pageNumber: currentPage,
        x: x * scaleX,
        y: (canvasRef.current?.height || 1 - y) * scaleY,
        width: width * scaleX,
        height: height * scaleY,
        reasonCode: config.defaultReasonCode,
        label: config.defaultReasonCode,
        color: '#991B1B',
      };

      onConfigChange({
        boxes: [...config.boxes, newBox],
      });
      setSelectedBoxId(newBox.id);
    }

    setIsDrawing(false);
    setStartPos(null);
    setCurrentPos(null);
  }, [isDrawing, startPos, currentPos, currentPage, pdfWidth, pdfHeight, config.defaultReasonCode, config.boxes, onConfigChange, canvasRef]);

  const handleDeleteBox = useCallback((boxId: string) => {
    onConfigChange({
      boxes: config.boxes.filter(b => b.id !== boxId),
    });
    if (selectedBoxId === boxId) {
      setSelectedBoxId(null);
    }
  }, [config.boxes, onConfigChange, selectedBoxId]);

  const handleReasonCodeChange = useCallback((boxId: string, reasonCode: ReasonCode) => {
    onConfigChange({
      boxes: config.boxes.map(b =>
        b.id === boxId ? { ...b, reasonCode, label: reasonCode, color: '#991B1B' } : b
      ),
    });
  }, [config.boxes, onConfigChange]);

  const handleScanPII = useCallback(async () => {
    if (!files.length || isScanning) return;

    setIsScanning(true);
    setPiiScanResults([]);
    setScanProgress({ page: 0, total: files.reduce((sum, f) => sum + f.pageCount, 0) });

    const enabledPatterns = PII_PATTERNS.filter(p => p.enabled);

    for (const file of files) {
      try {
        const mockFile = {
          id: file.id,
          file: new File([], file.name),
          name: file.name,
          size: 0,
          pageCount: file.pageCount,
        } as any;

        const matches = await findPIIMatches(mockFile, enabledPatterns, (page, total) => {
          setScanProgress(prev => ({ ...prev, page: prev.page + 1 }));
        });

        for (const match of matches) {
          const patternConfig = enabledPatterns.find(p => p.id === match.patternId);
          if (patternConfig) {
            const box = createRedactionBoxFromMatch(match, patternConfig.reasonCode as ReasonCode);
            setPiiScanResults(prev => [...prev, { box, patternName: patternConfig.name }]);
          }
        }
      } catch (error) {
        console.error(`Failed to scan ${file.name}:`, error);
      }
    }

    setIsScanning(false);
  }, [files, isScanning]);

  const handleApplyPIIResults = useCallback(() => {
    const newBoxes = piiScanResults.map(({ box }) => box);
    onConfigChange({
      boxes: [...config.boxes, ...newBoxes],
    });
    setPiiScanResults([]);
  }, [config.boxes, onConfigChange, piiScanResults]);

  const handleAddCustomKeyword = useCallback(() => {
    if (!customKeyword.trim()) return;
    onConfigChange({
      customKeywords: [...config.customKeywords, customKeyword.trim()],
    });
    setCustomKeyword('');
  }, [config.customKeywords, onConfigChange, customKeyword]);

  const handleRemoveCustomKeyword = useCallback((keyword: string) => {
    onConfigChange({
      customKeywords: config.customKeywords.filter(k => k !== keyword),
    });
  }, [config.customKeywords, onConfigChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedBoxId(null);
        setIsDrawing(false);
        setStartPos(null);
        setCurrentPos(null);
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedBoxId) {
          handleDeleteBox(selectedBoxId);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedBoxId, handleDeleteBox]);

  return (
    <div className="space-y-6">
      <div className="panel p-4">
        <h3 className="text-nordic-heading font-medium mb-4 flex items-center gap-2">
          <span className="w-8 h-8 bg-nordic-accent-crimson/10 rounded-editorial flex items-center justify-center">
            <svg className="w-5 h-5 text-nordic-accent-crimson" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </span>
          Redaction Tools
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={handleScanPII}
            disabled={disabled || isScanning || !files.length}
            className="btn-secondary justify-center gap-2"
          >
            <Scan className="w-4 h-4" />
            <span>{isScanning ? `Scanning... ${scanProgress.page}/${scanProgress.total}` : 'Scan for PII'}</span>
          </button>

          <button
            type="button"
            onClick={() => onConfigChange({ boxes: [] })}
            disabled={disabled || config.boxes.length === 0}
            className="btn-ghost text-nordic-accent-crimson justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Clear All
          </button>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showReasonCodes}
              onChange={(e) => {
                setShowReasonCodes(e.target.checked);
                onConfigChange({ reasonCodesEnabled: e.target.checked });
              }}
              disabled={disabled}
              className="checkbox"
            />
            <span className="text-nordic-body text-sm">Show Reason Codes</span>
          </label>

          <div className="flex items-center gap-2">
            <select
              value={config.defaultReasonCode}
              onChange={(e) => onConfigChange({ defaultReasonCode: e.target.value as ReasonCode })}
              disabled={disabled}
              className="select flex-1 text-sm"
            >
              {REASON_CODES.map((code) => (
                <option key={code.value} value={code.value}>
                  {code.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isScanning && (
          <div className="mt-4">
            <div className="progress-bar">
              <div
                className="progress-bar-fill"
                style={{ width: `${(scanProgress.page / Math.max(1, scanProgress.total)) * 100}%` }}
              />
            </div>
            <p className="text-nordic-caption text-nordic-muted text-center mt-1">
              Scanning page {scanProgress.page} of {scanProgress.total}...
            </p>
          </div>
        )}

        {piiScanResults.length > 0 && (
          <div className="mt-4 p-3 bg-nordic-accent-crimson/5 border border-nordic-accent-crimson/20 rounded-editorial">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-nordic-accent-crimson">
                Found {piiScanResults.length} potential PII matches
              </p>
            </div>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
              {piiScanResults.map((result, index) => (
                <span key={index} className="badge badge-crimson text-xs">
                  {result.patternName}: "{result.box.label}"
                </span>
              ))}
            </div>
            <div className="flex gap-2 mt-3">
              <button
                type="button"
                onClick={handleApplyPIIResults}
                className="btn-danger text-sm"
              >
                Apply All ({piiScanResults.length})
              </button>
              <button
                type="button"
                onClick={() => setPiiScanResults([])}
                className="btn-ghost text-sm"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="panel p-4">
        <h3 className="text-nordic-heading font-medium mb-4">PII Detection Patterns</h3>
        <div className="space-y-2">
          {PII_PATTERNS.map((pattern) => (
            <label key={pattern.id} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={pattern.enabled}
                onChange={(e) => {
                  const updated = PII_PATTERNS.map(p =>
                    p.id === pattern.id ? { ...p, enabled: e.target.checked } : p
                  );
                }}
                disabled={disabled}
                className="checkbox"
              />
              <span className="text-nordic-body text-sm flex-1">{pattern.name}</span>
              <span className="badge badge-navy text-xs">{pattern.reasonCode}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="panel p-4">
        <h3 className="text-nordic-heading font-medium mb-4">Custom Keywords</h3>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={customKeyword}
            onChange={(e) => setCustomKeyword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddCustomKeyword()}
            placeholder="Add custom keyword to redact..."
            disabled={disabled}
            className="input flex-1"
            aria-label="Custom keyword"
          />
          <button
            type="button"
            onClick={handleAddCustomKeyword}
            disabled={disabled || !customKeyword.trim()}
            className="btn-primary"
          >
            Add
          </button>
        </div>

        {config.customKeywords.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {config.customKeywords.map((keyword) => (
              <span key={keyword} className="badge badge-navy flex items-center gap-1">
                {keyword}
                <button
                  type="button"
                  onClick={() => handleRemoveCustomKeyword(keyword)}
                  disabled={disabled}
                  className="hover:text-nordic-accent-crimson"
                  aria-label={`Remove ${keyword}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="panel p-4">
        <h3 className="text-nordic-heading font-medium mb-4">Redaction Boxes on Page {currentPage}</h3>
        {pageBoxes.length === 0 ? (
          <p className="text-nordic-muted text-center py-8">
            No redaction boxes on this page. Click and drag on the preview to create one.
          </p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {pageBoxes.map((box) => (
              <div
                key={box.id}
                className={`flex items-center gap-3 p-3 rounded-editorial border transition-colors ${
                  selectedBoxId === box.id
                    ? 'bg-nordic-accent-navy/5 border-nordic-accent-navy'
                    : 'bg-white border-nordic-border hover:border-nordic-accent-navy/50'
                }`}
              >
                <div className="w-8 h-8 flex-shrink-0 rounded border-2" style={{ borderColor: box.color }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-nordic-heading truncate">
                    {box.reasonCode || 'REDACTED'}
                  </p>
                  <p className="text-nordic-caption text-nordic-muted">
                    {Math.round(box.x)}×{Math.round(box.y)} • {Math.round(box.width)}×{Math.round(box.height)}px
                  </p>
                </div>
                <select
                  value={box.reasonCode || config.defaultReasonCode}
                  onChange={(e) => handleReasonCodeChange(box.id, e.target.value as ReasonCode)}
                  disabled={disabled}
                  className="select text-sm py-1"
                >
                  {REASON_CODES.map((code) => (
                    <option key={code.value} value={code.value}>
                      {code.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleDeleteBox(box.id)}
                  disabled={disabled}
                  className="p-2 text-nordic-muted hover:text-nordic-accent-crimson hover:bg-nordic-accent-crimson/5 rounded-editorial"
                  aria-label="Delete redaction box"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card p-4">
        <h3 className="text-nordic-heading font-medium mb-3">Instructions</h3>
        <ul className="space-y-2 text-nordic-body text-sm">
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 flex-shrink-0 bg-nordic-accent-navy/10 rounded-full flex items-center justify-center">
              <span className="text-nordic-accent-navy text-xs font-medium">1</span>
            </span>
            Click and drag on the PDF preview to draw a redaction box
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 flex-shrink-0 bg-nordic-accent-navy/10 rounded-full flex items-center justify-center">
              <span className="text-nordic-accent-navy text-xs font-medium">2</span>
            </span>
            Use <kbd className="px-1.5 py-0.5 bg-nordic-off-white border border-nordic-border rounded text-nordic-muted text-xs">Scan for PII</kbd> to auto-detect sensitive data
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 flex-shrink-0 bg-nordic-accent-navy/10 rounded-full flex items-center justify-center">
              <span className="text-nordic-accent-navy text-xs font-medium">3</span>
            </span>
            Add custom keywords for project-specific terms
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 flex-shrink-0 bg-nordic-accent-navy/10 rounded-full flex items-center justify-center">
              <span className="text-nordic-accent-navy text-xs font-medium">4</span>
            </span>
            Enable reason codes to label each redaction
          </li>
          <li className="flex items-start gap-2 text-nordic-accent-crimson">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>Redactions are PERMANENT - text is burned into rasterized pages</span>
          </li>
        </ul>
      </div>
    </div>
  );
}