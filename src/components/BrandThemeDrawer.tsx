import React, { useState } from 'react';
import {
  DEFAULT_BRAND_THEME,
  PRESET_BRAND_THEMES,
  contrastRatio,
  flipThemePolarity,
  generateRandomBrandCombo,
  readableTextOn,
  themeToCssVars,
  type BrandTheme,
} from '../types/brandTheme';

interface BrandThemeDrawerProps {
  theme: BrandTheme;
  customThemes: BrandTheme[];
  applyToGallery: boolean;
  onChangeTheme: (next: BrandTheme) => void;
  onToggleApplyToGallery: (next: boolean) => void;
  onSaveCustomTheme: (theme: BrandTheme) => void;
  onDeleteCustomTheme: (id: string) => void;
  onClose: () => void;
}

const COLOR_FIELDS: Array<{ key: keyof Pick<BrandTheme, 'accent' | 'lineColor' | 'surface' | 'background' | 'pillBg' | 'pillText' | 'text'>; label: string }> = [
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
  customThemes,
  applyToGallery,
  onChangeTheme,
  onToggleApplyToGallery,
  onSaveCustomTheme,
  onDeleteCustomTheme,
  onClose,
}) => {
  const [newName, setNewName] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2000);
  };

  const pillContrast = contrastRatio(theme.pillText, theme.pillBg);
  const textContrast = contrastRatio(theme.text, theme.surface);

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
    const trimmed = newName.trim() || `Custom Combo ${customThemes.length + 1}`;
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
    <div className="modal-backdrop" onClick={onClose}>
      <aside className="brand-drawer" onClick={(e) => e.stopPropagation()} aria-label="Branding Theme Studio">
        <div className="brand-drawer-header">
          <div>
            <span className="modal-cat">Branding Theme</span>
            <h2>Color Combiner</h2>
          </div>
          <div className="modal-header-actions">
            {notice && <span className="copied-pill">{notice}</span>}
            <button type="button" className="btn btn-close" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>
        </div>

        <div className="brand-drawer-body">
          {/* Live miniature combination preview */}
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
                <span
                  className="brand-preview-pill"
                  style={{
                    backgroundColor: theme.pillBg,
                    color: theme.pillText,
                  }}
                >
                  REASON 01
                </span>
                <span className="brand-preview-meta">
                  Pill {pillContrast.toFixed(1)}:1 · Text {textContrast.toFixed(1)}:1
                </span>
              </div>
              <div className="brand-preview-headline" style={{ color: theme.text }}>
                LIVE BRAND COMBINATION
              </div>
              <div
                className="brand-preview-line"
                style={{ backgroundColor: theme.lineColor }}
              />
            </div>
          </div>

          {/* Playful Mix Actions */}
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
              <div className="panel-title">Preview theme on gallery templates</div>
              <div className="video-status">
                Live-applies this color combo to template cards without overwriting saved props
              </div>
            </div>
            <input
              type="checkbox"
              checked={applyToGallery}
              onChange={(e) => onToggleApplyToGallery(e.target.checked)}
            />
          </label>

          {/* Preset & Saved Themes */}
          <div className="brand-section">
            <div className="brand-section-title">Presets &amp; Saved Themes</div>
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
          </div>

          {/* Individual Color Mixers */}
          <div className="brand-section">
            <div className="brand-section-title">Combine Colors</div>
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
          </div>

          {/* Save Custom Combo */}
          <div className="brand-section">
            <div className="brand-section-title">Save Combination</div>
            <div className="brand-save-row">
              <input
                type="text"
                placeholder="Theme name (e.g. Summer Real Estate)…"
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
                Copy CSS
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
