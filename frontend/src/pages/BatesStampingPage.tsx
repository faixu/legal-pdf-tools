import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FileText, AlertCircle, Info } from 'lucide-react';
import { FileDropzone } from '../components/FileDropzone';
import { BatesConfigPanel, type BatesConfig } from '../components/BatesConfigPanel';
import { PreviewViewer } from '../components/PreviewViewer';
import { ProgressIndicator } from '../components/ProgressIndicator';
import { useBatesStamp } from '../hooks/useFileProcessing';

export function BatesStampingPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [config, setConfig] = useState<BatesConfig>({
    prefix: '',
    startNumber: 1,
    fontSize: 12,
    position: 'bottom_center',
    color: '#000000',
    fontName: 'helv',
    suffix: '',
    zeroPadding: 4,
    enableBates: true,
    scrubMetadata: true,
  });

  const { isProcessing, progress, result, error, process, reset } = useBatesStamp();

  const handleFileSelect = useCallback((newFile: File) => {
    setFile(newFile);
    setPreviewUrl(URL.createObjectURL(newFile));
    reset();
  }, [reset]);

  const handleFileClear = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    reset();
  }, [previewUrl, reset]);

  const handleProcess = async () => {
    if (!file) return;

    try {
      const processingResult = await process({
        file,
        config: {
          prefix: config.prefix,
          suffix: config.suffix,
          startNumber: config.startNumber,
          zeroPadding: config.zeroPadding,
          fontName: config.fontName as 'helv' | 'tiro' | 'cou',
          fontSize: config.fontSize,
          position: config.position,
          color: config.color,
          enableBates: true,
          scrubMetadata: true,
        },
      });

      setPreviewUrl(processingResult.objectUrl);
    } catch (err) {
      // Error handled by hook
      console.error('Bates stamping failed:', err);
    }
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    reset();
  };

  const canProcess = file && !isProcessing && !previewUrl;

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className="navbar" role="navigation" aria-label="Main navigation">
        <div className="container navbar-inner">
          <Link to="/" className="navbar-brand" aria-label="LegalPDFTools Home">
            <svg className="navbar-brand-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            LegalPDFTools
          </Link>
          <div className="navbar-nav">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/bates" className="nav-link active" aria-current="page">Bates Stamping</Link>
            <Link to="/redact" className="nav-link">Redaction</Link>
          </div>
        </div>
      </nav>

      <main className="main-content">
        <div className="container">
          {/* Page Header */}
          <header className="page-header">
            <Link to="/" className="btn btn-outline btn-sm mb-4" style={{ alignSelf: 'flex-start' }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              Back to Home
            </Link>
            <h1 className="page-title">Bates Stamping</h1>
            <p className="page-description">
              Add sequential page numbers to your legal documents with customizable formatting options.
            </p>
          </header>

          {/* Progress Indicator */}
          <ProgressIndicator
            progress={progress}
            status={isProcessing ? 'processing' : previewUrl ? 'complete' : error ? 'error' : 'idle'}
            message={isProcessing ? 'Applying Bates numbers to all pages...' : error || undefined}
            details={result ? { pageCount: result.pageCount, processingTimeMs: result.processingTimeMs, fileSize: result.blob.size } : undefined}
            onReset={handleReset}
          />

          {/* Error Alert */}
          {error && !isProcessing && (
            <div className="alert alert-error mb-6" role="alert">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Processing failed</p>
                <p className="text-sm mt-1">{error}</p>
              </div>
            </div>
          )}

          <div className="tool-layout">
            {/* Left Panel - Configuration */}
            <div className="tool-panel">
              {/* File Upload */}
              <div className="card">
                <div className="card-header">
                  <h3 className="flex items-center gap-2 text-lg font-semibold">
                    <FileText className="w-5 h-5" />
                    PDF Document
                  </h3>
                </div>
                <div className="card-body">
                  <FileDropzone
                    onFileSelect={handleFileSelect}
                    onClear={handleFileClear}
                    currentFile={file}
                    disabled={isProcessing || !!previewUrl}
                  />
                </div>
              </div>

              {/* Configuration Panel */}
              <BatesConfigPanel
                initialConfig={config}
                onChange={setConfig}
                disabled={isProcessing || !!previewUrl || !file}
              />

              {/* Action Buttons */}
              <div className="card">
                <div className="card-body">
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      className="btn btn-primary btn-lg flex-1 min-w-[200px]"
                      onClick={handleProcess}
                      disabled={!canProcess}
                    >
                      {isProcessing ? (
                        <>
                          <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Processing...
                        </>
                      ) : previewUrl ? (
                        <>
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 12.586 7.707 11.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                          Done - Preview Below
                        </>
                      ) : (
                        <>
                          <FileText className="w-5 h-5" />
                          Apply Bates Stamp
                        </>
                      )}
                    </button>

                    {previewUrl && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-lg flex-1 min-w-[200px]"
                        onClick={() => {}}
                      >
                        Preview Ready
                      </button>
                    )}

                    {(previewUrl || file) && (
                      <button
                        type="button"
                        className="btn btn-outline btn-lg"
                        onClick={handleReset}
                        disabled={isProcessing}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                        Start Over
                      </button>
                    )}
                  </div>

                  {!file && (
                    <p className="text-center text-sm text-muted mt-4">
                      Upload a PDF to enable Bates stamping
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Right Panel - Preview */}
            <div className="tool-panel">
              <PreviewViewer
                fileUrl={previewUrl || undefined}
                fileName={file?.name}
                title="Processed Document"
                processing={false}
                error={error}
              />

              {/* Info Box */}
              <div className="card mt-4">
                <div className="card-body">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-gray-600 space-y-2">
                      <p>
                        <strong>Bates Stamping</strong> adds sequential page numbers to each page of your PDF.
                        The format is: <code className="bg-gray-100 px-1 rounded font-mono text-xs">{config.prefix}{String(config.startNumber).padStart(4, '0')}</code>,
                        <code className="bg-gray-100 px-1 rounded font-mono text-xs">{config.prefix}{String(config.startNumber + 1).padStart(4, '0')}</code>, etc.
                      </p>
                      <p>
                        <strong>Position:</strong> Numbers are placed 0.5 inch from the selected edge.
                        <strong>Font:</strong> Standard PDF fonts (Helvetica, Times, Courier) are embedded automatically.
                      </p>
                      <p>
                        <strong>Security:</strong> Files are processed in browser memory only—never sent to a server.
                        Maximum file size: 50MB.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-inner">
          <p className="footer-text">&copy; 2024 LegalPDFTools. Built for legal professionals.</p>
          <div className="footer-links">
            <Link to="/bates" className="footer-link">Bates Stamping</Link>
            <Link to="/redact" className="footer-link">Redaction</Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="footer-link">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}