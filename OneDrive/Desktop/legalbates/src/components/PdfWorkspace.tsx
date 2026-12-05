import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Download, FileText, RotateCcw, RotateCw, RefreshCw, X, Check, Settings, Shield } from 'lucide-react';
import type { PDFFile, BatesConfig, RedactionConfig, WorkspaceMode } from '../types';
import { applyBatesNumbering, mergePDFsWithBates, formatBatesNumber } from '../lib/batesEngine';
import { applyPermanentRedaction, applyRedactionToMultipleFiles } from '../lib/redactionEngine';
import { stripMetadataFromFiles, MAX_FILE_SIZE } from '../lib/metadataEngine';
import { FileDropzone } from './FileDropzone';
import { PreviewViewer } from './PreviewViewer';
import { BatesConfigPanel } from './BatesConfigPanel';
import { RedactionTool } from './RedactionTool';
import { MetadataPanel } from './MetadataPanel';
import { ProgressIndicator } from './ProgressIndicator';
import { useFileProcessing } from '../hooks/useFileProcessing';
import { PII_PATTERNS } from '../lib/piiPatterns';
import toast from 'react-hot-toast';

const DEFAULT_BATES_CONFIG: BatesConfig = {
  prefix: 'EXH-',
  suffix: '',
  startNumber: 1,
  zeroPadding: 5,
  placement: 'bottom-right',
  margin: { x: 0.5, y: 0.5 },
  fontSize: 10,
  fontColor: 'navy',
  secondaryStamp: 'CONFIDENTIAL',
  secondaryStampEnabled: false,
};

const DEFAULT_REDACTION_CONFIG: RedactionConfig = {
  boxes: [],
  reasonCodesEnabled: true,
  defaultReasonCode: 'REDACTED',
  piiDetectionEnabled: true,
  piiPatterns: PII_PATTERNS,
  customKeywords: [],
};

interface PdfWorkspaceProps {
  mode?: WorkspaceMode;
  preset?: 'full' | 'bates' | 'redaction' | 'metadata' | 'batch';
  defaultBatesConfig?: Partial<BatesConfig>;
  defaultRedactionConfig?: Partial<RedactionConfig>;
  onProcessingComplete?: (results: Blob[], filenames: string[]) => void;
}

export function PdfWorkspace({
  preset = 'full',
  defaultBatesConfig = {},
  defaultRedactionConfig = {},
  onProcessingComplete,
}: PdfWorkspaceProps) {
  const {
    files,
    isProcessing,
    error,
    addFiles,
    removeFile,
    clearFiles,
    reorderFiles,
    revokeAllObjectUrls,
    setIsProcessing,
    setError,
  } = useFileProcessing();

  const [activeTab, setActiveTab] = useState<'bates' | 'redaction' | 'metadata' | 'batch'>('bates');
  const [batesConfig, setBatesConfig] = useState<BatesConfig>({ ...DEFAULT_BATES_CONFIG, ...defaultBatesConfig });
  const [redactionConfig, setRedactionConfig] = useState<RedactionConfig>({ ...DEFAULT_REDACTION_CONFIG, ...defaultRedactionConfig });
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [processingStage, setProcessingStage] = useState<'idle' | 'preparing' | 'processing' | 'finalizing' | 'complete' | 'error'>('idle');
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingMessage, setProcessingMessage] = useState('');
  const [processingDetails, setProcessingDetails] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(true);
  const [results, setResults] = useState<{ blob: Blob; filename: string }[]>([]);
  const [showResults, setShowResults] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pdfWidthRef = useRef(612);
  const pdfHeightRef = useRef(792);

  const availableTabs = getAvailableTabs(preset);
  if (!availableTabs.includes(activeTab)) {
    setActiveTab(availableTabs[0]);
  }

  const selectedFile = files[selectedFileIndex] || null;
  const totalPages = selectedFile?.pageCount || 0;

  useEffect(() => {
    if (selectedFile && currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [selectedFile, totalPages]);

  useEffect(() => {
    if (selectedFile && selectedFile.pageCount) {
      setCurrentPage(1);
      setScale(1);
      setRotation(0);
    }
  }, [selectedFileIndex]);

  const handleFileSelect = useCallback(async (newFiles: File[]) => {
    await addFiles(newFiles);
    if (files.length === 0 && newFiles.length > 0) {
      setSelectedFileIndex(0);
    }
  }, [addFiles, files.length]);

  const handleRemoveFile = useCallback((id: string) => {
    const index = files.findIndex(f => f.id === id);
    removeFile(id);
    if (files.length === 1) {
      setSelectedFileIndex(0);
    } else if (selectedFileIndex >= files.length - 1) {
      setSelectedFileIndex(Math.max(0, files.length - 2));
    }
  }, [files, removeFile, selectedFileIndex]);

  const handleClearFiles = useCallback(() => {
    clearFiles();
    setSelectedFileIndex(0);
    setResults([]);
    setShowResults(false);
    revokeAllObjectUrls();
  }, [clearFiles, revokeAllObjectUrls]);

  const handleProcessBates = useCallback(async () => {
    if (!files.length) return;

    setIsProcessing(true);
    setProcessingStage('preparing');
    setProcessingProgress(10);
    setProcessingMessage('Preparing Bates numbering...');
    setProcessingDetails(['Validating configuration', 'Loading PDF files']);
    setShowResults(false);

    try {
      setProcessingStage('processing');
      setProcessingMessage('Applying Bates numbers to pages...');

      const results: { blob: Blob; filename: string }[] = [];

      if (preset === 'batch' && files.length > 1) {
        setProcessingDetails(['Merging all PDFs with sequential numbering']);
        const blob = await mergePDFsWithBates(files, batesConfig, (current, total, filename) => {
          setProcessingProgress(20 + (current / total) * 60);
          setProcessingMessage(`Processing ${filename} (${current}/${total})`);
          setProcessingDetails([`File ${current} of ${total}: ${filename}`]);
        });
        results.push({
          blob,
          filename: `bates-merged-${Date.now()}.pdf`,
        });
      } else {
        const blobs = await applyBatesNumbering(files, batesConfig, (current, total, filename) => {
          setProcessingProgress(20 + (current / total) * 60);
          setProcessingMessage(`Processing ${filename} (${current}/${total})`);
          setProcessingDetails([`File ${current} of ${total}: ${filename}`]);
        });

        for (let i = 0; i < blobs.length; i++) {
          const originalName = files[i].name.replace(/\.pdf$/i, '');
          results.push({
            blob: blobs[i],
            filename: `${originalName}-bates.pdf`,
          });
        }
      }

      setProcessingStage('finalizing');
      setProcessingProgress(90);
      setProcessingMessage('Finalizing output...');
      setProcessingDetails(['Preparing downloads']);

      setResults(results);
      setShowResults(true);
      setProcessingStage('complete');
      setProcessingProgress(100);
      setProcessingMessage('Bates numbering complete!');

      if (onProcessingComplete) {
        onProcessingComplete(results.map(r => r.blob), results.map(r => r.filename));
      }

      toast.success(`${results.length} file${results.length > 1 ? 's' : ''} processed successfully`);
    } catch (err) {
      console.error('Bates processing error:', err);
      setProcessingStage('error');
      setProcessingMessage('Failed to apply Bates numbering');
      setError(err instanceof Error ? err.message : 'Unknown error');
      toast.error('Failed to apply Bates numbering');
    } finally {
      setIsProcessing(false);
    }
  }, [files, batesConfig, preset, setIsProcessing, setError, onProcessingComplete]);

  const handleProcessRedaction = useCallback(async () => {
    if (!files.length) return;
    if (redactionConfig.boxes.length === 0) {
      toast.error('No redaction boxes defined. Draw boxes or scan for PII first.');
      return;
    }

    setIsProcessing(true);
    setProcessingStage('preparing');
    setProcessingProgress(10);
    setProcessingMessage('Preparing permanent redaction...');
    setProcessingDetails(['Validating redaction boxes', 'Loading PDF files']);
    setShowResults(false);

    try {
      setProcessingStage('processing');
      setProcessingMessage('Burning redactions into pages (this may take a moment)...');

      const results: { blob: Blob; filename: string }[] = [];

      if (files.length === 1) {
        const file = files[0];
        const blob = await applyPermanentRedaction(file, redactionConfig, (stage, progress) => {
          setProcessingProgress(20 + progress * 0.6);
          setProcessingMessage(stage);
        });
        results.push({
          blob,
          filename: file.name.replace(/\.pdf$/i, '') + '-redacted.pdf',
        });
      } else {
        const blobs = await applyRedactionToMultipleFiles(files, redactionConfig, (fileIndex, totalFiles, stage, progress) => {
          setProcessingProgress(20 + ((fileIndex + progress / 100) / totalFiles) * 60);
          setProcessingMessage(`${stage} (file ${fileIndex + 1}/${totalFiles})`);
        });

        for (let i = 0; i < blobs.length; i++) {
          results.push({
            blob: blobs[i],
            filename: files[i].name.replace(/\.pdf$/i, '') + '-redacted.pdf',
          });
        }
      }

      setProcessingStage('finalizing');
      setProcessingProgress(90);
      setProcessingMessage('Finalizing output...');
      setProcessingDetails(['Preparing downloads']);

      setResults(results);
      setShowResults(true);
      setProcessingStage('complete');
      setProcessingProgress(100);
      setProcessingMessage('Permanent redaction complete!');

      if (onProcessingComplete) {
        onProcessingComplete(results.map(r => r.blob), results.map(r => r.filename));
      }

      toast.success(`${results.length} file${results.length > 1 ? 's' : ''} permanently redacted`);
    } catch (err) {
      console.error('Redaction error:', err);
      setProcessingStage('error');
      setProcessingMessage('Failed to apply permanent redaction');
      setError(err instanceof Error ? err.message : 'Unknown error');
      toast.error('Failed to apply permanent redaction');
    } finally {
      setIsProcessing(false);
    }
  }, [files, redactionConfig, setIsProcessing, setError, onProcessingComplete]);

  const handleProcessMetadata = useCallback(async () => {
    if (!files.length) return;

    setIsProcessing(true);
    setProcessingStage('preparing');
    setProcessingProgress(10);
    setProcessingMessage('Preparing metadata removal...');
    setShowResults(false);

    try {
      setProcessingStage('processing');
      setProcessingMessage('Stripping metadata from files...');

      const blobs = await stripMetadataFromFiles(files);
      const results = blobs.map((blob, i) => ({
        blob,
        filename: files[i].name.replace(/\.pdf$/i, '') + '-clean.pdf',
      }));

      setProcessingStage('finalizing');
      setProcessingProgress(90);
      setProcessingMessage('Finalizing output...');

      setResults(results);
      setShowResults(true);
      setProcessingStage('complete');
      setProcessingProgress(100);
      setProcessingMessage('Metadata stripped successfully!');

      if (onProcessingComplete) {
        onProcessingComplete(results.map(r => r.blob), results.map(r => r.filename));
      }

      toast.success(`${results.length} file${results.length > 1 ? 's' : ''} cleaned`);
    } catch (err) {
      console.error('Metadata error:', err);
      setProcessingStage('error');
      setProcessingMessage('Failed to strip metadata');
      setError(err instanceof Error ? err.message : 'Unknown error');
      toast.error('Failed to strip metadata');
    } finally {
      setIsProcessing(false);
    }
  }, [files, setIsProcessing, setError, onProcessingComplete]);

  const handleDownload = useCallback((blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${filename}`);
  }, []);

  const handleDownloadAll = useCallback(() => {
    results.forEach(({ blob, filename }) => handleDownload(blob, filename));
  }, [results, handleDownload]);

  const handleTryAnother = useCallback(() => {
    handleClearFiles();
    setProcessingStage('idle');
    setProcessingProgress(0);
    setProcessingMessage('');
    setProcessingDetails([]);
  }, [handleClearFiles]);

  const getBatesPreview = useCallback(() => {
    if (!selectedFile) return undefined;
    return {
      text: formatBatesNumber(batesConfig, 0),
      x: batesConfig.margin.x * 72,
      y: 792 - batesConfig.margin.y * 72 - batesConfig.fontSize,
      fontSize: batesConfig.fontSize,
      color: batesConfig.fontColor,
      secondaryText: batesConfig.secondaryStampEnabled ? batesConfig.secondaryStamp : undefined,
    };
  }, [selectedFile, batesConfig]);

  if (files.length === 0 && processingStage === 'idle') {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 flex items-center justify-center p-8">
          <FileDropzone
            files={[]}
            onFilesSelected={handleFileSelect}
            onRemoveFile={() => {}}
            onClearFiles={() => {}}
            maxFiles={preset === 'batch' ? 50 : 10}
          />
        </div>
        <div className="border-t border-nordic-border p-4 text-center">
          <p className="text-nordic-caption text-nordic-muted">
            Drag & drop PDF files or click to browse • 50 MB max per file
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {files.length > 0 && (
        <div className="border-b border-nordic-border bg-nordic-off-white">
          <div className="container-page">
            <div className="flex flex-wrap items-center justify-between gap-4 py-3">
              <div className="flex items-center gap-4">
                <span className="text-nordic-heading font-medium">Files:</span>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {files.map((file, index) => (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => setSelectedFileIndex(index)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-editorial text-sm font-medium transition-colors whitespace-nowrap ${
                        index === selectedFileIndex
                          ? 'bg-nordic-accent-navy text-white'
                          : 'bg-white text-nordic-heading border border-nordic-border hover:border-nordic-accent-navy'
                      }`}
                    >
                      <FileText className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate max-w-[150px]">{file.name}</span>
                      {file.pageCount && (
                        <span className="text-nordic-caption opacity-70">{file.pageCount}p</span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveFile(file.id);
                        }}
                        className="p-1 rounded hover:bg-nordic-border/50"
                        aria-label={`Remove ${file.name}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClearFiles}
                  disabled={isProcessing}
                  className="btn-ghost text-nordic-accent-crimson"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span className="hidden sm:inline">Clear All</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  className={`btn-ghost ${showPreview ? 'bg-nordic-accent-navy/10 text-nordic-accent-navy' : ''}`}
                >
                  {showPreview ? <Settings className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                  <span className="hidden sm:inline">{showPreview ? 'Hide Preview' : 'Show Preview'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        {showPreview && selectedFile && (
          <div className="w-full lg:w-1/2 border-r border-nordic-border flex flex-col">
            <PreviewViewer
              file={selectedFile}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
              onRotate={setRotation}
              onZoom={setScale}
              scale={scale}
              rotation={rotation}
              redactionBoxes={redactionConfig.boxes}
              batesPreview={activeTab === 'bates' ? getBatesPreview() : undefined}
              disabled={isProcessing}
            />
          </div>
        )}

        <div className={`flex-1 ${showPreview && selectedFile ? 'lg:w-1/2' : ''} flex flex-col overflow-hidden`}>
          {processingStage !== 'idle' && (
            <div className="border-b border-nordic-border p-4 bg-nordic-off-white">
              <ProgressIndicator
                stage={processingStage}
                progress={processingProgress}
                message={processingMessage}
                details={processingDetails}
                onCancel={() => { setIsProcessing(false); setProcessingStage('idle'); }}
                showCancel={processingStage !== 'complete' && processingStage !== 'error'}
              />
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4 lg:p-6">
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="flex border-b border-nordic-border" role="tablist">
                {availableTabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab}
                    onClick={() => setActiveTab(tab)}
                    className={`tab ${activeTab === tab ? 'tab-active' : ''} ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}
                  >
                    {tab === 'bates' && 'Bates Numbering'}
                    {tab === 'redaction' && 'Redaction'}
                    {tab === 'metadata' && 'Metadata'}
                    {tab === 'batch' && 'Batch Processing'}
                  </button>
                ))}
              </div>

              {activeTab === 'bates' && (
                <BatesConfigPanel
                  config={batesConfig}
                  onConfigChange={(partial) => setBatesConfig(prev => ({ ...prev, ...partial }))}
                  disabled={isProcessing}
                  previewText={formatBatesNumber(batesConfig, 0)}
                />
              )}

              {activeTab === 'redaction' && selectedFile && (
                <RedactionTool
                  config={redactionConfig}
                  onConfigChange={(partial) => setRedactionConfig(prev => ({ ...prev, ...partial }))}
                  files={files.map(f => ({ id: f.id, name: f.name, pageCount: f.pageCount || 0 }))}
                  currentPage={currentPage}
                  onPageChange={setCurrentPage}
                  canvasRef={canvasRef}
                  containerRef={containerRef}
                  pdfWidth={pdfWidthRef.current}
                  pdfHeight={pdfHeightRef.current}
                  disabled={isProcessing}
                />
              )}

              {activeTab === 'metadata' && selectedFile && (
                <MetadataPanel
                  file={selectedFile}
                  onStripMetadata={handleProcessMetadata}
                  disabled={isProcessing}
                />
              )}

              {activeTab === 'batch' && (
                <div className="space-y-6">
                  <div className="card p-4">
                    <h3 className="text-nordic-heading font-medium mb-4">Batch Bates Numbering</h3>
                    <p className="text-nordic-body text-nordic-muted mb-4">
                      Apply sequential Bates numbers across all uploaded files. Files will be merged into a single PDF with continuous numbering.
                    </p>
                    <BatesConfigPanel
                      config={batesConfig}
                      onConfigChange={(partial) => setBatesConfig(prev => ({ ...prev, ...partial }))}
                      disabled={isProcessing}
                      previewText={formatBatesNumber(batesConfig, 0)}
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-nordic-border">
                {activeTab === 'bates' && files.length > 0 && (
                  <button
                    type="button"
                    onClick={handleProcessBates}
                    disabled={isProcessing}
                    className="btn-primary flex-1 justify-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    {isProcessing ? 'Processing...' : files.length > 1 ? `Apply Bates to ${files.length} Files` : 'Apply Bates Numbering'}
                  </button>
                )}

                {activeTab === 'redaction' && files.length > 0 && (
                  <button
                    type="button"
                    onClick={handleProcessRedaction}
                    disabled={isProcessing || redactionConfig.boxes.length === 0}
                    className="btn-danger flex-1 justify-center gap-2"
                  >
                    <Shield className="w-4 h-4" />
                    {isProcessing ? 'Redacting...' : 'Apply Permanent Redaction'}
                  </button>
                )}

                {activeTab === 'metadata' && files.length > 0 && (
                  <button
                    type="button"
                    onClick={handleProcessMetadata}
                    disabled={isProcessing}
                    className="btn-primary flex-1 justify-center gap-2"
                  >
                    <Shield className="w-4 h-4" />
                    {isProcessing ? 'Stripping...' : 'Strip Metadata'}
                  </button>
                )}

                {activeTab === 'batch' && files.length > 1 && (
                  <button
                    type="button"
                    onClick={handleProcessBates}
                    disabled={isProcessing}
                    className="btn-primary flex-1 justify-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    {isProcessing ? 'Processing...' : `Batch Process ${files.length} Files`}
                  </button>
                )}

                {showResults && results.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={handleDownloadAll}
                      className="btn-secondary flex-1 justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download All ({results.length})
                    </button>
                    <button
                      type="button"
                      onClick={handleTryAnother}
                      className="btn-ghost flex-1 justify-center gap-2"
                    >
                      <RotateCw className="w-4 h-4" />
                      Try Another File
                    </button>
                  </>
                )}
              </div>

              {showResults && results.length > 0 && (
                <div className="card p-4 animate-slide-up">
                  <h3 className="text-nordic-heading font-medium mb-3 flex items-center gap-2">
                    <Check className="w-5 h-5 text-emerald-600" />
                    Ready for Download
                  </h3>
                  <div className="space-y-2">
                    {results.map((result, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-nordic-off-white rounded-editorial">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-nordic-accent-navy" />
                          <span className="text-nordic-body font-medium truncate max-w-[200px]">{result.filename}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDownload(result.blob, result.filename)}
                          className="btn-secondary text-sm"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div className="border-t border-nordic-border bg-nordic-off-white p-4">
          <div className="container-page">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="trust-badge">
                <Shield className="trust-badge-icon" />
                100% Client-Side — Files Never Leave Your Browser
              </div>
              <p className="text-nordic-caption text-nordic-muted">
                {files.length} file{files.length !== 1 ? 's' : ''} •{' '}
                {files.reduce((sum, f) => sum + f.size, 0).toLocaleString()} bytes total
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getAvailableTabs(preset: string): Array<'bates' | 'redaction' | 'metadata' | 'batch'> {
  switch (preset) {
    case 'bates':
      return ['bates'];
    case 'redaction':
      return ['redaction'];
    case 'metadata':
      return ['metadata'];
    case 'batch':
      return ['batch', 'bates'];
    case 'full':
    default:
      return ['bates', 'redaction', 'metadata'];
  }
}