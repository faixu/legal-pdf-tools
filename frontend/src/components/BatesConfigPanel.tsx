import { useState, useEffect } from 'react';
import { Minus, Plus, Hash, Type, AlignLeft, AlignCenter, AlignRight, Palette, Settings } from 'lucide-react';

export interface BatesConfig {
  prefix: string;
  suffix: string;
  startNumber: number;
  zeroPadding: number;
  fontSize: number;
  position: 'top_left' | 'top_center' | 'top_right' | 'bottom_left' | 'bottom_center' | 'bottom_right';
  color: string;
  fontName: 'helv' | 'tiro' | 'cou';
  enableBates: boolean;
  scrubMetadata: boolean;
}

const DEFAULT_CONFIG: BatesConfig = {
  prefix: 'CASE-',
  suffix: '',
  startNumber: 1,
  zeroPadding: 4,
  fontSize: 11,
  position: 'bottom_right',
  color: '#000000',
  fontName: 'tiro',
  enableBates: true,
  scrubMetadata: true,
};

const POSITIONS = [
  { value: 'top_left', label: 'Top Left', icon: AlignLeft },
  { value: 'top_center', label: 'Top Center', icon: AlignCenter },
  { value: 'top_right', label: 'Top Right', icon: AlignRight },
  { value: 'bottom_left', label: 'Bottom Left', icon: AlignLeft },
  { value: 'bottom_center', label: 'Bottom Center', icon: AlignCenter },
  { value: 'bottom_right', label: 'Bottom Right', icon: AlignRight },
] as const;

const FONTS = [
  { value: 'helv', label: 'Helvetica' },
  { value: 'tiro', label: 'Times Roman' },
  { value: 'cour', label: 'Courier' },
] as const;

interface BatesConfigPanelProps {
  initialConfig?: Partial<BatesConfig>;
  onChange: (config: BatesConfig) => void;
  disabled?: boolean;
}

export function BatesConfigPanel({ initialConfig, onChange, disabled = false }: BatesConfigPanelProps) {
  const [config, setConfig] = useState<BatesConfig>(() => ({
    ...DEFAULT_CONFIG,
    ...initialConfig,
  }));

  useEffect(() => {
    onChange(config);
  }, [config, onChange]);

  const incrementNumber = () => setConfig(prev => ({ ...prev, startNumber: prev.startNumber + 1 }));
  const decrementNumber = () => setConfig(prev => ({ ...prev, startNumber: Math.max(1, prev.startNumber - 1) }));

  return (
    <div className="card tool-config">
      <div className="card-header">
        <h3 className="flex items-center gap-2 text-lg font-semibold">
          <Settings className="w-5 h-5" />
          Bates Stamp Configuration
        </h3>
      </div>
      <div className="card-body space-y-5">
        {/* Enable Bates Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <label className="form-label">Enable Bates Numbering</label>
            <p className="text-xs text-slate-500 mt-0.5">Add sequential page numbers to each page</p>
          </div>
          <input
            type="checkbox"
            className="checkbox-input"
            checked={config.enableBates}
            onChange={e => setConfig(prev => ({ ...prev, enableBates: e.target.checked }))}
            disabled={disabled}
          />
        </div>

        {config.enableBates && (
          <>
            {/* Prefix & Suffix */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label flex items-center gap-2">
                  <Hash className="w-4 h-4" />
                  Prefix
                </label>
                <input
                  type="text"
                  className="form-input font-mono"
                  placeholder="CASE-"
                  value={config.prefix}
                  onChange={e => setConfig(prev => ({ ...prev, prefix: e.target.value.slice(0, 50) }))}
                  disabled={disabled || !config.enableBates}
                  maxLength={50}
                />
              </div>
              <div>
                <label className="form-label">Suffix (optional)</label>
                <input
                  type="text"
                  className="form-input font-mono"
                  placeholder=""
                  value={config.suffix}
                  onChange={e => setConfig(prev => ({ ...prev, suffix: e.target.value }))}
                  disabled={disabled || !config.enableBates}
                />
              </div>
            </div>

            {/* Start Number & Zero Padding */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label flex items-center gap-2">
                  <Type className="w-4 h-4" />
                  Starting Number
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={decrementNumber}
                    disabled={disabled || config.startNumber <= 1}
                    aria-label="Decrease starting number"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    className="form-input text-center w-32"
                    value={config.startNumber}
                    onChange={e => {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val) && val >= 1) setConfig(prev => ({ ...prev, startNumber: val }));
                    }}
                    onBlur={e => {
                      const val = parseInt(e.target.value, 10);
                      if (isNaN(val) || val < 1) setConfig(prev => ({ ...prev, startNumber: 1 }));
                    }}
                    min={1}
                    max={999999}
                    disabled={disabled || !config.enableBates}
                  />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={incrementNumber}
                    disabled={disabled || !config.enableBates}
                    aria-label="Increase starting number"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className="form-label">Zero Padding</label>
                <select
                  className="form-select"
                  value={config.zeroPadding}
                  onChange={e => setConfig(prev => ({ ...prev, zeroPadding: parseInt(e.target.value) }))}
                  disabled={disabled || !config.enableBates}
                >
                  <option value={4}>4 digits (0001)</option>
                  <option value={6}>6 digits (000001)</option>
                  <option value={7}>7 digits (0000001)</option>
                </select>
              </div>
            </div>

            {/* Font & Font Size */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label flex items-center gap-2">
                  <Type className="w-4 h-4" />
                  Font
                </label>
                <select
                  className="form-select"
                  value={config.fontName}
                  onChange={e => setConfig(prev => ({ ...prev, fontName: e.target.value as BatesConfig['fontName'] }))}
                  disabled={disabled || !config.enableBates}
                >
                  {FONTS.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Font Size</label>
                <select
                  className="form-select"
                  value={config.fontSize}
                  onChange={e => setConfig(prev => ({ ...prev, fontSize: parseInt(e.target.value) }))}
                  disabled={disabled || !config.enableBates}
                >
                  <option value={9}>9pt</option>
                  <option value={10}>10pt</option>
                  <option value={11}>11pt</option>
                  <option value={12}>12pt</option>
                  <option value={14}>14pt</option>
                </select>
              </div>
            </div>

            {/* Color & Position */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label flex items-center gap-2">
                  <Palette className="w-4 h-4" />
                  Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    className="w-10 h-10 rounded-lg border border-slate-300 cursor-pointer"
                    value={config.color}
                    onChange={e => setConfig(prev => ({ ...prev, color: e.target.value }))}
                    disabled={disabled || !config.enableBates}
                  />
                  <input
                    type="text"
                    className="form-input font-mono text-sm flex-1"
                    value={config.color}
                    onChange={e => {
                      if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
                        setConfig(prev => ({ ...prev, color: e.target.value }));
                      }
                    }}
                    disabled={disabled || !config.enableBates}
                    placeholder="#000000"
                    pattern="#[0-9A-Fa-f]{6}"
                  />
                </div>
              </div>
              <div>
                <label className="form-label flex items-center gap-2">
                  <Type className="w-4 h-4" />
                  Position
                </label>
                <select
                  className="form-select"
                  value={config.position}
                  onChange={e => setConfig(prev => ({ ...prev, position: e.target.value as BatesConfig['position'] }))}
                  disabled={disabled || !config.enableBates}
                >
                  {POSITIONS.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
            </div>
          </>
        )}

        {/* Live Preview */}
        <div className="live-preview">
          <div className="live-preview-title">Live Preview</div>
          <div className="live-preview-value">
            {config.enableBates
              ? `${config.prefix}${String(config.startNumber).padStart(config.zeroPadding, '0')}${config.suffix}`
              : 'Bates numbering disabled'}
          </div>
        </div>

        {/* Scrub Metadata */}
        <div className="checkbox-wrapper">
          <input
            type="checkbox"
            className="checkbox-input"
            checked={config.scrubMetadata}
            onChange={e => setConfig(prev => ({ ...prev, scrubMetadata: e.target.checked }))}
            disabled={disabled}
          />
          <label className="checkbox-label">
            <strong>Scrub Document Metadata & Annotations</strong>
            <span className="text-slate-500"> — Removes author, creation date, comments, and hidden layers.</span>
          </label>
        </div>
      </div>
    </div>
  );
}