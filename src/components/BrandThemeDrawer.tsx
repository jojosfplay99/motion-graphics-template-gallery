import React, { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_BRAND_THEME,
  PRESET_BRAND_THEMES,
  contrastRatio,
  flipThemePolarity,
  generateRandomBrandCombo,
  readableTextOn,
  themeToCssVars,
  type BrandIdentity,
  type BrandTheme,
} from '../types/brandTheme';

interface BrandThemeDrawerProps {
  theme: BrandTheme;
  identity: BrandIdentity;
  customThemes: BrandTheme[];
  applyToGallery: boolean;
  applyLogoToTemplates: boolean;
  onChangeTheme: (next: BrandTheme) => void;
  onChangeIdentity: (next: BrandIdentity) => void;
  onToggleApplyToGallery: (next: boolean) => void;
  onToggleApplyLogoToTemplates: (next: boolean) => void;
  onSaveCustomTheme: (theme: BrandTheme) => void;
  onDeleteCustomTheme: (id: string) => void;
  onClose: () => void;
}

const COLOR_FIELDS: Array<{
  key: keyof Pick<BrandTheme, 'accent' | 'lineColor' | 'surface' | 'background' | 'pillBg' | 'pillText' | 'text'>;
  label: string;
}> = [
  { key: 'accent', label: 'Primary Accent' },
  { key: 'lineColor', label: 'Line / Rule' },
  { key: 'surface', label: 'Card Surface' },
  { key: 'background', label: 'Backdrop' },
  { key: 'pillBg', label: 'Pill Fill' },
  { key: 'pillText', label: 'Pill Text' },
  { key: 'text', label: 'Headline Text' },
];

export const BrandThemeDrawer: React.FC<BrandThemeDrawerProps> = ({
  theme,
  identity,
  customThemes,
  applyToGallery,
  applyLogoToTemplates,
  onChangeTheme,
  onChangeIdentity,
  onToggleApplyToGallery,
  onToggleApplyLogoToTemplates,
  onSaveCustomTheme,
  onDeleteCustomTheme,
  onClose,
}) => {
  const [newName, setNewName] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2000);
  };

  const handleLogoFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setLogoError('Please upload a PNG, SVG, JPG, or WebP logo.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setLogoError('Logo file is too large (max 2 MB).');
      return;
    }
    setLogoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeIdentity({ ...identity, logoUrl: reader.result });
        flash('Logo updated!');
      }
    };
    reader.onerror = () => setLogoError('Could not read logo file.');
    reader.readAsDataURL(file);
  };

  const pillContrast = contrastRatio(theme.pillText, theme.pillBg);
  const textContrast = contrastRatio(theme.text, theme.surface);
  const contrastLabel = (ratio: number) => (ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'Large' : 'Low');

  const updateColor = (
    key: 'accent' | 'lineColor' | 'surface' | 'background' | 'pillBg' | 'pillText' | 'text',
    val: string
  ) => {
    const next: BrandTheme = { ...theme, [key]: val.toUpperCase() };
    if (key === 'accent' && /^#[0-9A-F]{6}$/.test(next.accent)) {
      next.accentDark = next.accent;
    }
    onChangeTheme(next);
  };

  const handleSaveCombo = () => {
    const trimmed = newName.trim() || `Custom Theme ${customThemes.length + 1}`;
    const saved: BrandTheme = {
      ...theme,
      id: `custom_${Date.now()}`,
      name: trimmed,
      isCustom: true,
    };
    onSaveCustomTheme(saved);
    onChangeTheme(saved);
    setNewName('');
    flash(`Saved "${trimmed}"`);
  };

  const handleCopyCss = async () => {
    try {
      await navigator.clipboard.writeText(themeToCssVars(theme));
      flash('CSS variables copied!');
    } catch {
      flash('Copy blocked by browser');
    }
  };

  const allThemes = [...PRESET_BRAND_THEMES, ...customThemes];

  return (
    <div
      className="drawer-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Brand Theme and Identity"
    >
      <aside className="brand-drawer" onClick={(e) => e.stopPropagation()}>
        <header className="brand-drawer-header">
          <div>
            <h2>Brand Theme</h2>
            <div className="brand-drawer-sub">Colors, company name, and logo</div>
          </div>
          <div className="modal-header-actions">
            {notice && <span className="toast-inline">{notice}</span>}
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close Brand Theme"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </header>

        <div className="brand-drawer-body">
          {/* Live Preview Card */}
          <div
            className="brand-live-preview"
            style={{
              backgroundColor: theme.background,
              borderColor: theme.accent,
            }}
          >
            <div
              className="brand-preview-card"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.accent,
              }}
            >
              <div className="brand-preview-top">
                <div className="brand-preview-identity">
                  {identity.logoUrl && (
                    <img
                      src={identity.logoUrl}
                      alt={identity.companyName || 'Company logo'}
                      className="brand-preview-logo"
                    />
                  )}
                  <span
                    className="brand-preview-pill"
                    style={{
                      backgroundColor: theme.pillBg,
                      color: theme.pillText,
                    }}
                  >
                    {identity.companyName ? identity.companyName.toUpperCase() : 'YOUR BRAND'}
                  </span>
                </div>
                <span className="brand-preview-meta">
                  Pill {pillContrast.toFixed(1)} ({contrastLabel(pillContrast)}) · Text {textContrast.toFixed(1)} ({contrastLabel(textContrast)})
                </span>
              </div>
              <div className="brand-preview-headline" style={{ color: theme.text }}>
                {identity.tagline ? identity.tagline : 'Live color combination preview'}
              </div>
              <div
                className="brand-preview-line"
                style={{ backgroundColor: theme.lineColor }}
              />
            </div>
          </div>

          {/* Company Identity & Logo */}
          <section className="brand-section">
            <div className="brand-section-title">Company Identity &amp; Logo</div>
            <div className="brand-section-hint">
              Shown in the header and optionally inside compatible templates.
            </div>
            <div className="brand-identity-card">
              <div className="icon-upload-box">
                {identity.logoUrl ? (
                  <img
                    src={identity.logoUrl}
                    alt="Company logo preview"
                    className="icon-upload-thumb"
                  />
                ) : (
                  <div className="icon-upload-thumb icon-upload-empty">LOGO</div>
                )}
                <div className="icon-upload-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ height: 34, fontSize: 12 }}
                    onClick={() => logoInputRef.current?.click()}
                  >
                    {identity.logoUrl ? 'Replace Logo…' : 'Upload Logo…'}
                  </button>
                  {identity.logoUrl && (
                    <button
                      type="button"
                      className="btn-mini-del"
                      onClick={() => {
                        setLogoError(null);
                        onChangeIdentity({ ...identity, logoUrl: '' });
                      }}
                    >
                      Clear
                    </button>
                  )}
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/svg+xml,image/jpeg,image/webp"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleLogoFile(file);
                      e.target.value = '';
                    }}
                  />
                </div>
              </div>
              {logoError && <div className="download-error">{logoError}</div>}
              <input
                type="text"
                placeholder="Company or channel name…"
                value={identity.companyName}
                onChange={(e) => onChangeIdentity({ ...identity, companyName: e.target.value })}
              />
              <input
                type="text"
                placeholder="Short tagline (optional)…"
                value={identity.tagline}
                onChange={(e) => onChangeIdentity({ ...identity, tagline: e.target.value })}
              />
              <input
                type="text"
                placeholder={
                  identity.logoUrl.startsWith('data:')
                    ? 'Uploaded logo active (Clear to remove)'
                    : 'Or paste logo URL (PNG, SVG, WebP)…'
                }
                value={identity.logoUrl.startsWith('data:') ? '' : identity.logoUrl}
                onChange={(e) => {
                  setLogoError(null);
                  onChangeIdentity({ ...identity, logoUrl: e.target.value });
                }}
              />
              <label className="brand-inline-check">
                <input
                  type="checkbox"
                  checked={applyLogoToTemplates}
                  onChange={(e) => onToggleApplyLogoToTemplates(e.target.checked)}
                />
                <span>Use this logo inside Name Intro and Chapter Card templates</span>
              </label>
            </div>
          </section>

          {/* Quick Mix Actions */}
          <section className="brand-section">
            <div className="brand-section-title">Quick Mix</div>
            <div className="brand-action-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onChangeTheme(generateRandomBrandCombo())}
              >
                Shuffle Combo
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onChangeTheme(flipThemePolarity(theme))}
              >
                Flip Light / Dark
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  onChangeTheme({
                    ...theme,
                    pillBg: theme.accent,
                    pillText: readableTextOn(theme.accent),
                    lineColor: theme.accent,
                  })
                }
              >
                Sync Accent
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onChangeTheme(DEFAULT_BRAND_THEME)}
              >
                Reset
              </button>
            </div>

            <label className="brand-toggle-row">
              <div>
                <div className="panel-title">Preview colors on gallery cards</div>
                <div className="video-status">
                  Applies without overwriting templates you already saved
                </div>
              </div>
              <input
                type="checkbox"
                checked={applyToGallery}
                onChange={(e) => onToggleApplyToGallery(e.target.checked)}
              />
            </label>
          </section>

          {/* Preset & Saved Themes */}
          <section className="brand-section">
            <div className="brand-section-title">Presets &amp; Saved</div>
            <div className="brand-preset-grid">
              {allThemes.map((preset) => {
                const isActive = preset.id === theme.id;
                return (
                  <div
                    key={preset.id}
                    className={`brand-preset-card ${isActive ? 'active' : ''}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => onChangeTheme(preset)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onChangeTheme(preset);
                      }
                    }}
                  >
                    <div className="brand-preset-dots">
                      <span style={{ backgroundColor: preset.accent }} />
                      <span style={{ backgroundColor: preset.lineColor }} />
                      <span style={{ backgroundColor: preset.surface }} />
                      <span style={{ backgroundColor: preset.pillBg }} />
                      <span style={{ backgroundColor: preset.text }} />
                    </div>
                    <div className="brand-preset-name-row">
                      <span>{preset.name}</span>
                      {preset.isCustom && (
                        <button
                          type="button"
                          className="brand-preset-del"
                          title="Delete saved theme"
                          aria-label={`Delete ${preset.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteCustomTheme(preset.id);
                          }}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Individual Color Mixers */}
          <section className="brand-section">
            <div className="brand-section-title">Fine-Tune Colors</div>
            <div className="brand-color-grid">
              {COLOR_FIELDS.map(({ key, label }) => {
                const val = theme[key];
                const safeHex = /^#[0-9A-Fa-f]{6}$/.test(val) ? val : '#8FA814';
                return (
                  <div key={key} className="brand-color-item">
                    <span>{label}</span>
                    <div className="prop-color-wrap">
                      <input
                        type="color"
                        value={safeHex}
                        onChange={(e) => updateColor(key, e.target.value)}
                      />
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => updateColor(key, e.target.value)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Save Custom Combo */}
          <section className="brand-section">
            <div className="brand-section-title">Save Combination</div>
            <div className="brand-save-row">
              <input
                type="text"
                placeholder="Theme name (e.g. Brand Refresh)…"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveCombo();
                }}
              />
              <button type="button" className="btn btn-primary" onClick={handleSaveCombo}>
                Save
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleCopyCss}>
                CSS
              </button>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
};
