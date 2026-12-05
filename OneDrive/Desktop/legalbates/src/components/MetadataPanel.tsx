import React, { useEffect, useState } from 'react';
import { Shield, Eye, EyeOff, Download, Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import type { PDFFile, PDFMetadata } from '../types';
import { extractMetadata, stripMetadata, formatMetadataForDisplay, hasMetadata } from '../lib/metadataEngine';

interface MetadataPanelProps {
  file: PDFFile | null;
  onStripMetadata: () => Promise<void>;
  disabled?: boolean;
}

export function MetadataPanel({ file, onStripMetadata, disabled = false }: MetadataPanelProps) {
  const [metadata, setMetadata] = useState<PDFMetadata | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showValues, setShowValues] = useState(false);
  const [stripStatus, setStripStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (file) {
      loadMetadata();
    } else {
      setMetadata(null);
    }
  }, [file]);

  const loadMetadata = async () => {
    if (!file) return;
    setIsLoading(true);
    try {
      const meta = await extractMetadata(file);
      setMetadata(meta);
    } catch (error) {
      console.error('Failed to load metadata:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStrip = async () => {
    setStripStatus('processing');
    try {
      await onStripMetadata();
      setStripStatus('success');
      setTimeout(() => loadMetadata(), 500);
      setTimeout(() => setStripStatus('idle'), 3000);
    } catch (error) {
      setStripStatus('error');
      setTimeout(() => setStripStatus('idle'), 3000);
    }
  };

  if (!file) {
    return (
      <div className="panel p-6 text-center">
        <Shield className="w-12 h-12 mx-auto text-nordic-border mb-4" />
        <p className="text-nordic-heading font-medium">No file selected</p>
        <p className="text-nordic-body text-nordic-muted mt-1">Upload a PDF to inspect metadata</p>
      </div>
    );
  }

  const displayFields = metadata ? formatMetadataForDisplay(metadata) : [];
  const hasMeta = metadata && hasMetadata(metadata);

  return (
    <div className="space-y-6">
      <div className="panel p-4">
        <h3 className="text-nordic-heading font-medium mb-4 flex items-center gap-2">
          <span className="w-8 h-8 bg-nordic-accent-navy/10 rounded-editorial flex items-center justify-center">
            <Shield className="w-5 h-5 text-nordic-accent-navy" />
          </span>
          Document Metadata
        </h3>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-8 h-8 border-2 border-nordic-accent-navy border-t-transparent rounded-full animate-spin" />
            <span className="ml-3 text-nordic-body">Loading metadata...</span>
          </div>
        ) : !hasMeta ? (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 mx-auto text-emerald-500 mb-3" />
            <p className="text-nordic-heading">No metadata found</p>
            <p className="text-nordic-body text-nordic-muted mt-1">
              This PDF appears to have no embedded document information or XMP metadata.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayFields.map((field, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-white border border-nordic-border rounded-editorial"
              >
                <span className="text-nordic-body font-medium text-nordic-heading">{field.label}</span>
                <div className="flex items-center gap-2">
                  <span className={`font-mono text-sm ${showValues ? 'text-nordic-body' : 'text-nordic-muted'}`}>
                    {showValues ? field.value : '••••••••'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowValues(!showValues)}
                    className="p-1 text-nordic-muted hover:text-nordic-heading"
                    aria-label={showValues ? 'Hide values' : 'Show values'}
                  >
                    {showValues ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {hasMeta && stripStatus !== 'success' && (
          <div className="mt-4 p-3 bg-nordic-accent-crimson/5 border border-nordic-accent-crimson/20 rounded-editorial">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-nordic-accent-crimson mt-0.5" />
              <div>
                <p className="text-nordic-body font-medium text-nordic-accent-crimson">Metadata detected</p>
                <p className="text-nordic-caption text-nordic-muted mt-1">
                  This PDF contains document information that may be visible in court filings.
                  Use the button below to permanently remove all metadata.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="panel p-4">
        <h3 className="text-nordic-heading font-medium mb-4">Actions</h3>
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleStrip}
            disabled={disabled || stripStatus === 'processing' || !hasMeta}
            className={`btn-danger w-full justify-center gap-2 ${stripStatus === 'success' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}`}
          >
            {stripStatus === 'processing' && <Loader2 className="w-4 h-4 animate-spin" />}
            {stripStatus === 'success' && <CheckCircle className="w-4 h-4" />}
            {stripStatus === 'error' && <AlertCircle className="w-4 h-4" />}
            <span>
              {stripStatus === 'processing'
                ? 'Stripping metadata...'
                : stripStatus === 'success'
                ? 'Metadata stripped successfully'
                : stripStatus === 'error'
                ? 'Failed - try again'
                : 'Strip All Metadata'}
            </span>
          </button>

          <p className="text-nordic-caption text-nordic-muted text-center">
            Removes Title, Author, Subject, Keywords, Creator, Producer, Creation/Modification dates, and XMP metadata.
          </p>
        </div>
      </div>

      <div className="card p-4 border-emerald-200 bg-emerald-50">
        <h3 className="text-nordic-heading font-medium mb-3 flex items-center gap-2">
          <Shield className="w-5 h-5 text-emerald-600" />
          Privacy Guarantee
        </h3>
        <ul className="space-y-2 text-nordic-body text-sm text-emerald-800">
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-600" />
            All processing happens in your browser — zero server uploads
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-600" />
            Original file never leaves your device
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-600" />
            No tracking, analytics, or third-party requests
          </li>
        </ul>
      </div>
    </div>
  );
}

function Loader2({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  );
}