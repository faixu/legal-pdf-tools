import React from 'react';
import { Minus, Plus, Copy, Check } from 'lucide-react';
import type { BatesConfig, BatesPlacement } from '../types';
import {
  BATES_PLACEMENTS,
  ZERO_PADDING_OPTIONS,
  FONT_SIZE_OPTIONS,
  MARGIN_OPTIONS,
  BATES_FONT_COLORS,
  formatBatesNumber,
} from '../lib/piiPatterns';

interface BatesConfigPanelProps {
  config: BatesConfig;
  onConfigChange: (config: Partial<BatesConfig>) => void;
  disabled?: boolean;
  previewText?: string;
}

const PLACEMENT_ICONS: Record<BatesPlacement, React.ReactNode> = {
  'top-left': (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="7" cy="7" r="2" />
    </svg>
  ),
  'top-center': (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="12" cy="7" r="2" />
    </svg>
  ),
  'top-right': (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="17" cy="7" r="2" />
    </svg>
  ),
  'bottom-left': (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="7" cy="17" r="2" />
    </svg>
  ),
  'bottom-center': (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="12" cy="17" r="2" />
    </svg>
  ),
  'bottom-right': (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="17" cy="17" r="2" />
    </svg>
  ),
};

export function BatesConfigPanel({
  config,
  onConfigChange,
  disabled = false,
  previewText,
}: BatesConfigPanelProps) {
  const displayPreview = previewText || formatBatesNumber(config, 0);

  return (
    <div className="space-y-6">
      <div className="panel p-4">
        <h3 className="text-nordic-heading font-medium mb-4 flex items-center gap-2">
          <span className="w-8 h-8 bg-nordic-accent-navy/10 rounded-editorial flex items-center justify-center">
            <svg className="w-5 h-5 text-nordic-accent-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </span>
          Bates Numbering Configuration
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="label">Prefix</label>
            <div className="relative">
              <input
                type="text"
                value={config.prefix}
                onChange={(e) => onConfigChange({ prefix: e.target.value.toUpperCase() })}
                disabled={disabled}
                className="input pr-12"
                placeholder="EXH-"
                maxLength={20}
                aria-label="Bates prefix"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-nordic-muted text-sm font-mono">
                {config.prefix}
              </span>
            </div>
          </div>

          <div>
            <label className="label">Suffix <span className="text-nordic-muted font-normal">(optional)</span></label>
            <input
              type="text"
              value={config.suffix}
              onChange={(e) => onConfigChange({ suffix: e.target.value.toUpperCase() })}
              disabled={disabled}
              className="input"
              placeholder="Optional"
              maxLength={20}
              aria-label="Bates suffix"
            />
          </div>

          <div>
            <label className="label">Start Number</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onConfigChange({ startNumber: Math.max(1, config.startNumber - 1) })}
                disabled={disabled || config.startNumber <= 1}
                className="p-2 bg-nordic-off-white border border-nordic-border rounded-editorial text-nordic-heading hover:bg-nordic-border disabled:opacity-50"
                aria-label="Decrease start number"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                value={config.startNumber}
                onChange={(e) => onConfigChange({ startNumber: Math.max(1, parseInt(e.target.value) || 1) })}
                disabled={disabled}
                className="input text-center flex-1"
                min="1"
                max="99999999"
                aria-label="Start number"
              />
              <button
                type="button"
                onClick={() => onConfigChange({ startNumber: config.startNumber + 1 })}
                disabled={disabled}
                className="p-2 bg-nordic-off-white border border-nordic-border rounded-editorial text-nordic-heading hover:bg-nordic-border"
                aria-label="Increase start number"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="label">Zero Padding</label>
            <select
              value={config.zeroPadding}
              onChange={(e) => onConfigChange({ zeroPadding: parseInt(e.target.value) })}
              disabled={disabled}
              className="select"
              aria-label="Zero padding digits"
            >
              {ZERO_PADDING_OPTIONS.map((pad) => (
                <option key={pad} value={pad}>
                  {pad} digits (e.g., {formatBatesNumber({ ...config, zeroPadding: pad }, 0)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Font Size</label>
            <select
              value={config.fontSize}
              onChange={(e) => onConfigChange({ fontSize: parseInt(e.target.value) })}
              disabled={disabled}
              className="select"
              aria-label="Font size in points"
            >
              {FONT_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size} pt
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Font Color</label>
            <select
              value={config.fontColor}
              onChange={(e) => onConfigChange({ fontColor: e.target.value as BatesConfig['fontColor'] })}
              disabled={disabled}
              className="select"
              aria-label="Font color"
            >
              {BATES_FONT_COLORS.map((color) => (
                <option key={color.value} value={color.value}>
                  {color.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="panel p-4">
        <h3 className="text-nordic-heading font-medium mb-4">Placement</h3>

        <div className="grid grid-cols-3 gap-3">
          {BATES_PLACEMENTS.map((placement) => (
            <button
              key={placement.value}
              type="button"
              onClick={() => onConfigChange({ placement: placement.value as BatesPlacement })}
              disabled={disabled}
              className={`relative p-4 rounded-editorial-lg border-2 transition-all duration-editorial ${
                config.placement === placement.value
                  ? 'border-nordic-accent-navy bg-nordic-accent-navy/5'
                  : 'border-nordic-border hover:border-nordic-accent-navy/50'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              aria-pressed={config.placement === placement.value}
              aria-label={`Place at ${placement.label}`}
            >
              <div className="w-16 h-16 mx-auto mb-2 relative bg-white border border-nordic-border rounded-editorial flex items-center justify-center">
                {PLACEMENT_ICONS[placement.value as BatesPlacement]}
                <span
                  className="absolute text-bates-preview font-mono text-nordic-accent-navy"
                  style={{
                    top: placement.y === 'top' ? '4px' : 'auto',
                    bottom: placement.y === 'bottom' ? '4px' : 'auto',
                    left: placement.x === 'left' ? '4px' : 'auto',
                    right: placement.x === 'right' ? '4px' : 'auto',
                    transform:
                      placement.x === 'center' && placement.y === 'top'
                        ? 'translateX(-50%)'
                        : placement.x === 'center' && placement.y === 'bottom'
                        ? 'translateX(-50%)'
                        : undefined,
                  }}
                >
                  {displayPreview}
                </span>
              </div>
              <span className="text-sm font-medium text-nordic-heading text-center block">
                {placement.label}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Horizontal Margin</label>
            <select
              value={config.margin.x}
              onChange={(e) => onConfigChange({ margin: { ...config.margin, x: parseFloat(e.target.value) } })}
              disabled={disabled}
              className="select"
              aria-label="Horizontal margin in inches"
            >
              {MARGIN_OPTIONS.map((margin) => (
                <option key={margin} value={margin}>
                  {margin} in
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Vertical Margin</label>
            <select
              value={config.margin.y}
              onChange={(e) => onConfigChange({ margin: { ...config.margin, y: parseFloat(e.target.value) } })}
              disabled={disabled}
              className="select"
              aria-label="Vertical margin in inches"
            >
              {MARGIN_OPTIONS.map((margin) => (
                <option key={margin} value={margin}>
                  {margin} in
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="panel p-4">
        <h3 className="text-nordic-heading font-medium mb-4">Secondary Stamp <span className="text-nordic-muted font-normal text-sm">(Optional)</span></h3>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={config.secondaryStampEnabled}
              onChange={(e) => onConfigChange({ secondaryStampEnabled: e.target.checked })}
              disabled={disabled}
              className="checkbox"
              aria-label="Enable secondary stamp"
            />
            <span className="text-nordic-body">Add secondary stamp text</span>
          </label>
        </div>

        {config.secondaryStampEnabled && (
          <div className="mt-3">
            <label className="label">Secondary Text</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={config.secondaryStamp || ''}
                onChange={(e) => onConfigChange({ secondaryStamp: e.target.value.toUpperCase() })}
                disabled={disabled}
                className="input flex-1"
                placeholder="CONFIDENTIAL"
                maxLength={30}
                aria-label="Secondary stamp text"
              />
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(config.secondaryStamp || '')}
                disabled={disabled || !config.secondaryStamp}
                className="btn-ghost"
                aria-label="Copy secondary stamp"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="card p-4">
        <h3 className="text-nordic-heading font-medium mb-3">Live Preview</h3>
        <div className="bg-nordic-off-white border border-nordic-border rounded-editorial p-6 font-mono text-bates-preview text-center">
          <span
            className={`inline-block px-3 py-1.5 ${
              config.fontColor === 'black' ? 'text-black' :
              config.fontColor === 'navy' ? 'text-nordic-accent-navy' :
              config.fontColor === 'red' ? 'text-nordic-accent-crimson' :
              'text-nordic-muted'
            }`}
            style={{ fontSize: `${config.fontSize}px` }}
          >
            {displayPreview}
          </span>
          {config.secondaryStampEnabled && config.secondaryStamp && (
            <div className="mt-2">
              <span
                className={`inline-block px-2 py-0.5 text-xs ${
                  config.fontColor === 'black' ? 'text-black' :
                  config.fontColor === 'navy' ? 'text-nordic-accent-navy' :
                  config.fontColor === 'red' ? 'text-nordic-accent-crimson' :
                  'text-nordic-muted'
                }`}
                style={{ fontSize: `${config.fontSize * 0.7}px` }}
              >
                {config.secondaryStamp}
              </span>
            </div>
          )}
        </div>
        <p className="text-nordic-caption text-nordic-muted text-center mt-2">
          This is how the Bates stamp will appear on your PDF pages
        </p>
      </div>
    </div>
  );
}