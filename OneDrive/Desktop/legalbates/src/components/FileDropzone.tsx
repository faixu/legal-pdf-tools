import React from 'react';
import { Upload, X, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import type { PDFFile } from '../types';
import { formatFileSize, MAX_FILE_SIZE } from '../lib/metadataEngine';

interface FileDropzoneProps {
  files: PDFFile[];
  onFilesSelected: (files: File[]) => void;
  onRemoveFile: (id: string) => void;
  onClearFiles: () => void;
  isProcessing?: boolean;
  maxFiles?: number;
  accept?: string;
  disabled?: boolean;
}

export function FileDropzone({
  files,
  onFilesSelected,
  onRemoveFile,
  onClearFiles,
  isProcessing = false,
  maxFiles = 10,
  accept = '.pdf',
  disabled = false,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = React.useState(false);
  const dragCounter = React.useRef(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current = 0;
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const newFiles = Array.from(e.dataTransfer.files);
      if (files.length + newFiles.length > maxFiles) {
        alert(`Maximum ${maxFiles} files allowed`);
        return;
      }
      onFilesSelected(newFiles);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      if (files.length + newFiles.length > maxFiles) {
        alert(`Maximum ${maxFiles} files allowed`);
        e.target.value = '';
        return;
      }
      onFilesSelected(newFiles);
      e.target.value = '';
    }
  };

  const openFileDialog = () => {
    inputRef.current?.click();
  };

  const hasFiles = files.length > 0;
  const isAtMax = files.length >= maxFiles;

  return (
    <div className="file-dropzone relative">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple
        onChange={handleFileChange}
        className="sr-only"
        disabled={disabled || isProcessing || isAtMax}
        aria-label="Select PDF files"
      />

      {!hasFiles ? (
        <div
          className={`file-dropzone ${isDragging ? 'file-dropzone-active' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={disabled || isProcessing || isAtMax ? undefined : openFileDialog}
          role="button"
          tabIndex={disabled || isProcessing || isAtMax ? -1 : 0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !disabled && !isProcessing && !isAtMax) {
              e.preventDefault();
              openFileDialog();
            }
          }}
        >
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-nordic-off-white border border-nordic-border flex items-center justify-center">
              <Upload className="w-8 h-8 text-nordic-muted" />
            </div>
            <div className="text-center">
              <p className="text-nordic-heading font-medium text-lg">Drop PDF files here</p>
              <p className="text-nordic-body mt-1">or click to browse</p>
              <p className="text-nordic-caption text-nordic-muted mt-2">
                Maximum {maxFiles} files • 50 MB each • PDF only
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-nordic-heading font-medium">Selected Files ({files.length}/{maxFiles})</h3>
            {files.length > 0 && (
              <button
                type="button"
                onClick={onClearFiles}
                disabled={isProcessing}
                className="btn-ghost text-nordic-accent-crimson hover:bg-nordic-accent-crimson/5"
                aria-label="Clear all files"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Clear All</span>
              </button>
            )}
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {files.map((file, index) => (
              <div
                key={file.id}
                className="flex items-center gap-3 p-3 bg-white border border-nordic-border rounded-editorial"
              >
                <div className="w-10 h-10 flex-shrink-0 bg-nordic-off-white border border-nordic-border rounded-editorial flex items-center justify-center">
                  <FileText className="w-5 h-5 text-nordic-accent-navy" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-nordic-heading truncate">{file.name}</p>
                  <div className="flex items-center gap-3 mt-1 text-nordic-caption text-nordic-muted">
                    <span>{formatFileSize(file.size)}</span>
                    {file.pageCount && <span>{file.pageCount} page{file.pageCount !== 1 ? 's' : ''}</span>}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveFile(file.id)}
                  disabled={isProcessing}
                  className="p-2 text-nordic-muted hover:text-nordic-accent-crimson hover:bg-nordic-accent-crimson/5 rounded-editorial transition-colors"
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {!isAtMax && !isProcessing && (
            <button
              type="button"
              onClick={openFileDialog}
              className="btn-secondary w-full justify-center"
            >
              <Upload className="w-4 h-4" />
              Add More Files
            </button>
          )}
        </div>
      )}

      {isProcessing && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-editorial-lg">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-nordic-accent-navy border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-nordic-heading font-medium">Processing files...</p>
          </div>
        </div>
      )}

      {isAtMax && !hasFiles && (
        <div className="mt-4 p-3 bg-nordic-accent-crimson/5 border border-nordic-accent-crimson/20 rounded-editorial">
          <p className="text-nordic-caption text-nordic-accent-crimson flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            Maximum file limit reached
          </p>
        </div>
      )}
    </div>
  );
}