import React, { useRef, useState } from 'react';
import { z } from 'zod';
import { BRAND_SWATCHES } from '../types/cueSchema';

interface ZodPropControlsProps {
  schema: z.ZodObject<z.ZodRawShape>;
  values: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  brandSwatches?: ReadonlyArray<{ label: string; hex: string }>;
  brandThemeName?: string;
  onApplyBrandTheme?: () => void;
}

type SectionId = 'content' | 'motion' | 'typography' | 'line' | 'colors' | 'transform';

const SECTION_META: Array<{ id: SectionId; title: string }> = [
  { id: 'content', title: 'Content & Timing' },
  { id: 'motion', title: 'Motion & Easing' },
  { id: 'typography', title: 'Typography' },
  { id: 'line', title: 'Lines & Corners' },
  { id: 'colors', title: 'Colors & Surface' },
  { id: 'transform', title: 'Position & Size' },
];

const KEY_TO_SECTION: Record<string, SectionId> = {
  enable_transition_in: 'motion',
  enable_transition_out: 'motion',
  easing_curve: 'motion',
  bezier_x1: 'motion',
  bezier_y1: 'motion',
  bezier_x2: 'motion',
  bezier_y2: 'motion',
  item_1_text_time: 'motion',
  item_2_text_time: 'motion',
  item_3_text_time: 'motion',
  item_1_check_time: 'motion',
  item_2_check_time: 'motion',
  item_3_check_time: 'motion',
  enable_camera_motion: 'motion',
  enable_light_sweep: 'motion',
  enable_push_glow: 'motion',
  step2_start_sec: 'motion',
  step4_start_sec: 'motion',
  push_duration_sec: 'motion',

  font_family: 'typography',
  headline_font_size: 'typography',
  sub_font_size: 'typography',
  letter_spacing: 'typography',
  text_color: 'typography',

  line_length: 'line',
  line_thickness: 'line',
  line_color: 'line',
  border_width: 'line',
  border_radius: 'line',
  outer_border_radius: 'line',
  pill_border_radius: 'line',
  split_ratio_pct: 'line',
  vertical_split_pct: 'line',
  outer_padding: 'line',

  accent_color: 'colors',
  surface_color: 'colors',
  pill_bg_color: 'colors',
  pill_text_color: 'colors',
  transparent_bg: 'colors',
  transparent_panels: 'colors',

  pos_x: 'transform',
  pos_y: 'transform',
  headline_x: 'transform',
  headline_y: 'transform',
  pill_x: 'transform',
  pill_y: 'transform',
  scale: 'transform',
  checklist_size: 'transform',
  box_width_pct: 'transform',
  box_height_pct: 'transform',
  box_padding: 'transform',
};

const NUMBER_RANGES: Record<string, { min: number; max: number; step: number; unit: string }> = {
  duration_sec: { min: 1.5, max: 25, step: 0.1, unit: 's' },
  exit_buffer_sec: { min: 0.3, max: 0.5, step: 0.05, unit: 's' },
  bezier_x1: { min: 0, max: 1, step: 0.02, unit: '' },
  bezier_y1: { min: -0.5, max: 1.5, step: 0.02, unit: '' },
  bezier_x2: { min: 0, max: 1, step: 0.02, unit: '' },
  bezier_y2: { min: -0.5, max: 1.5, step: 0.02, unit: '' },
  headline_font_size: { min: 16, max: 190, step: 1, unit: 'px' },
  sub_font_size: { min: 10, max: 48, step: 1, unit: 'px' },
  letter_spacing: { min: -4, max: 14, step: 0.5, unit: 'px' },
  line_length: { min: 0, max: 600, step: 4, unit: 'px' },
  line_thickness: { min: 0, max: 16, step: 1, unit: 'px' },
  border_width: { min: 0, max: 12, step: 0.5, unit: 'px' },
  border_radius: { min: 0, max: 48, step: 1, unit: 'px' },
  outer_border_radius: { min: 0, max: 80, step: 1, unit: 'px' },
  pill_border_radius: { min: 0, max: 50, step: 1, unit: 'px' },
  split_ratio_pct: { min: 30, max: 70, step: 1, unit: '%' },
  vertical_split_pct: { min: 25, max: 75, step: 1, unit: '%' },
  pos_x: { min: -400, max: 400, step: 2, unit: 'px' },
  pos_y: { min: -300, max: 300, step: 2, unit: 'px' },
  headline_x: { min: -300, max: 300, step: 2, unit: 'px' },
  headline_y: { min: -200, max: 200, step: 2, unit: 'px' },
  pill_x: { min: -300, max: 300, step: 2, unit: 'px' },
  pill_y: { min: -200, max: 200, step: 2, unit: 'px' },
  scale: { min: 0.5, max: 1.5, step: 0.02, unit: 'x' },
  checklist_size: { min: 0.5, max: 1.8, step: 0.05, unit: 'x' },
  box_width_pct: { min: 30, max: 250, step: 2, unit: '%' },
  box_height_pct: { min: 50, max: 220, step: 2, unit: '%' },
  box_padding: { min: 0, max: 80, step: 2, unit: 'px' },
  item_1_text_time: { min: 0, max: 20, step: 0.05, unit: 's' },
  item_2_text_time: { min: 0, max: 20, step: 0.05, unit: 's' },
  item_3_text_time: { min: 0, max: 20, step: 0.05, unit: 's' },
  item_1_check_time: { min: 0, max: 20, step: 0.05, unit: 's' },
  item_2_check_time: { min: 0, max: 20, step: 0.05, unit: 's' },
  item_3_check_time: { min: 0, max: 20, step: 0.05, unit: 's' },
  top_video_start_sec: { min: 0, max: 300, step: 0.1, unit: 's' },
  left_video_start_sec: { min: 0, max: 300, step: 0.1, unit: 's' },
  right_video_start_sec: { min: 0, max: 300, step: 0.1, unit: 's' },
  step2_start_sec: { min: 0.4, max: 15, step: 0.1, unit: 's' },
  step4_start_sec: { min: 1.0, max: 20, step: 0.1, unit: 's' },
  push_duration_sec: { min: 0.25, max: 3.0, step: 0.05, unit: 's' },
  outer_padding: { min: 0, max: 60, step: 2, unit: 'px' },
};

function unwrapZodType(defType: z.ZodTypeAny): z.ZodTypeAny {
  let current = defType;
  while (
    current instanceof z.ZodDefault ||
    current instanceof z.ZodOptional ||
    current instanceof z.ZodNullable
  ) {
    current = current._def.innerType;
  }
  return current;
}

function prettyLabel(key: string, description?: string): string {
  if (description) return description;
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Single-open accordion inspector auto-generated from each template's Zod schema.
 */
export const ZodPropControls: React.FC<ZodPropControlsProps> = ({
  schema,
  values,
  onChange,
  brandSwatches,
  brandThemeName,
  onApplyBrandTheme,
}) => {
  const activeSwatches = brandSwatches && brandSwatches.length > 0 ? brandSwatches : BRAND_SWATCHES;
  const [openSection, setOpenSection] = useState<SectionId | null>('content');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const shape = schema.shape;
  const grouped: Record<SectionId, Array<[string, z.ZodTypeAny]>> = {
    content: [],
    motion: [],
    typography: [],
    line: [],
    colors: [],
    transform: [],
  };

  for (const [key, rawField] of Object.entries(shape)) {
    if (key === 'start_time') continue;
    if (key.startsWith('bezier_') && values.easing_curve !== 'custom_bezier') continue;
    const sec = KEY_TO_SECTION[key] ?? 'content';
    grouped[sec].push([key, rawField as z.ZodTypeAny]);
  }

  const toggleSection = (id: SectionId) => {
    setOpenSection((prev) => (prev === id ? null : id));
  };

  const renderField = (key: string, field: z.ZodTypeAny) => {
    const inner = unwrapZodType(field);
    const label = prettyLabel(key, field.description ?? inner.description);
    const val = values[key];

    if (inner instanceof z.ZodArray) {
      const list = Array.isArray(val)
        ? (val as Array<{ text: string; text_time: number; check_time: number }>)
        : [];

      const updateItem = (
        index: number,
        patch: Partial<{ text: string; text_time: number; check_time: number }>
      ) => {
        const next = list.map((it, i) => (i === index ? { ...it, ...patch } : it));
        onChange(key, next);
      };

      const addItem = () => {
        const last = list[list.length - 1];
        const nextTextTime = last ? Number((last.text_time + 0.3).toFixed(2)) : 0.3;
        const nextCheckTime = last ? Number((last.check_time + 0.3).toFixed(2)) : 0.55;
        onChange(key, [
          ...list,
          {
            text: `Checklist Item ${list.length + 1}`,
            text_time: nextTextTime,
            check_time: nextCheckTime,
          },
        ]);
      };

      const removeItem = (index: number) => {
        if (list.length <= 1) return;
        onChange(
          key,
          list.filter((_, i) => i !== index)
        );
      };

      return (
        <div key={key} className="prop-row">
          <div className="prop-label-split">
            <span>
              {label} ({list.length})
            </span>
            <button type="button" className="btn-mini-add" onClick={addItem}>
              + Add Item
            </button>
          </div>
          <div className="checklist-editor">
            {list.map((it, idx) => (
              <div key={idx} className="checklist-item-card">
                <div className="checklist-item-top">
                  <span className="checklist-idx">#{idx + 1}</span>
                  <input
                    type="text"
                    value={it.text}
                    onChange={(e) => updateItem(idx, { text: e.target.value })}
                    placeholder="Checklist text"
                  />
                  <button
                    type="button"
                    className="btn-mini-del"
                    onClick={() => removeItem(idx)}
                    disabled={list.length <= 1}
                    title="Remove item"
                  >
                    Remove
                  </button>
                </div>
                <div className="checklist-item-times">
                  <label>
                    <span>Text (s)</span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      step={0.05}
                      value={it.text_time}
                      onChange={(e) => {
                        const n = parseFloat(e.target.value);
                        if (!Number.isNaN(n)) updateItem(idx, { text_time: Math.max(0, n) });
                      }}
                    />
                  </label>
                  <label>
                    <span>Check (s)</span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      step={0.05}
                      value={it.check_time}
                      onChange={(e) => {
                        const n = parseFloat(e.target.value);
                        if (!Number.isNaN(n)) updateItem(idx, { check_time: Math.max(0, n) });
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (inner instanceof z.ZodBoolean) {
      return (
        <label key={key} className="prop-row prop-checkbox">
          <span>{label}</span>
          <input
            type="checkbox"
            checked={Boolean(val)}
            onChange={(e) => onChange(key, e.target.checked)}
          />
        </label>
      );
    }

    if (inner instanceof z.ZodEnum) {
      const options: string[] = inner._def.values;
      return (
        <label key={key} className="prop-row">
          <span>{label}</span>
          <select
            value={String(val ?? options[0])}
            onChange={(e) => onChange(key, e.target.value)}
          >
            {options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      );
    }

    if (inner instanceof z.ZodNumber) {
      const cfg = NUMBER_RANGES[key] ?? { min: 0, max: 3600, step: 0.1, unit: '' };
      const isExitBuf = key === 'exit_buffer_sec';
      const numVal = Number(val ?? cfg.min);
      const display =
        cfg.step >= 1
          ? `${Math.round(numVal)}${cfg.unit}`
          : `${numVal.toFixed(cfg.step === 0.5 ? 1 : 2)}${cfg.unit}`;

      return (
        <div key={key} className="prop-row">
          <div className="prop-label-split">
            <span>{label}</span>
            <code>{display}</code>
          </div>
          <div className="prop-range-wrap">
            <input
              type="range"
              min={cfg.min}
              max={cfg.max}
              step={cfg.step}
              value={numVal}
              onChange={(e) => {
                const next = parseFloat(e.target.value);
                const clamped = isExitBuf ? Math.min(0.5, Math.max(0.3, next)) : next;
                onChange(key, clamped);
              }}
            />
            <input
              type="number"
              min={cfg.min}
              max={cfg.max}
              step={cfg.step}
              value={numVal}
              onChange={(e) => {
                const parsed = parseFloat(e.target.value);
                if (Number.isNaN(parsed)) return;
                const clamped = isExitBuf
                  ? Math.min(0.5, Math.max(0.3, parsed))
                  : Math.min(cfg.max, Math.max(cfg.min, parsed));
                onChange(key, clamped);
              }}
            />
          </div>
        </div>
      );
    }

    if (key.includes('color')) {
      const hex = String(val || '#8FA814');
      return (
        <div key={key} className="prop-row">
          <span>{label}</span>
          <div className="prop-color-wrap">
            <input
              type="color"
              value={/^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : '#8FA814'}
              onChange={(e) => onChange(key, e.target.value.toUpperCase())}
            />
            <input
              type="text"
              value={hex}
              onChange={(e) => onChange(key, e.target.value)}
            />
          </div>
          <div className="swatch-row">
            {activeSwatches.map((sw) => (
              <button
                key={sw.hex}
                type="button"
                className={`swatch-btn ${hex.toUpperCase() === sw.hex.toUpperCase() ? 'active' : ''}`}
                style={{ backgroundColor: sw.hex }}
                title={`${sw.label} (${sw.hex})`}
                onClick={() => onChange(key, sw.hex)}
              />
            ))}
          </div>
        </div>
      );
    }

    if (
      key === 'top_video_url' ||
      key === 'left_video_url' ||
      key === 'right_video_url'
    ) {
      const currentUrl = String(val ?? '');
      const isBlob = currentUrl.startsWith('blob:');
      const handleVideoFile = (file: File) => {
        if (!file.type.startsWith('video/')) {
          setUploadError('Please upload an MP4, WebM, or MOV video file.');
          return;
        }
        setUploadError(null);
        if (isBlob) {
          URL.revokeObjectURL(currentUrl);
        }
        const nextUrl = URL.createObjectURL(file);
        onChange(key, nextUrl);
      };

      return (
        <div key={key} className="prop-row">
          <span>{label}</span>
          <div className="icon-upload-box">
            <div className="icon-upload-thumb icon-upload-empty" style={{ color: currentUrl ? 'var(--accent)' : undefined }}>
              {currentUrl ? 'VID' : 'MP4'}
            </div>
            <div className="icon-upload-actions">
              <button
                type="button"
                className="btn btn-secondary"
                style={{ height: 34, fontSize: 12 }}
                onClick={() => fileInputRefs.current[key]?.click()}
              >
                {currentUrl ? 'Replace Video…' : 'Upload Video…'}
              </button>
              {currentUrl && (
                <button
                  type="button"
                  className="btn-mini-del"
                  onClick={() => {
                    setUploadError(null);
                    if (isBlob) {
                      URL.revokeObjectURL(currentUrl);
                    }
                    onChange(key, '');
                  }}
                  title="Remove uploaded video"
                >
                  Clear
                </button>
              )}
              <input
                ref={(el) => {
                  fileInputRefs.current[key] = el;
                }}
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleVideoFile(file);
                  e.target.value = '';
                }}
              />
            </div>
          </div>
          {uploadError && <div className="download-error">{uploadError}</div>}
          <input
            type="text"
            value={isBlob ? '' : currentUrl}
            onChange={(e) => {
              setUploadError(null);
              onChange(key, e.target.value);
            }}
            placeholder={
              isBlob
                ? 'Local video loaded (preview & export ready)'
                : 'Or paste direct video URL (.mp4/.webm)…'
            }
          />
          {isBlob && (
            <span className="video-status">
              Temporary only — cleared when you close the editor or refresh, and never saved to the database.
            </span>
          )}
        </div>
      );
    }

    if (
      key === 'custom_icon_url' ||
      key === 'logo_url' ||
      key === 'cover_url' ||
      key === 'top_image_url' ||
      key === 'left_image_url' ||
      key === 'right_image_url'
    ) {
      const currentUrl = String(val ?? '');
      const handleIconFile = (file: File) => {
        if (!file.type.startsWith('image/')) {
          setUploadError('Please upload a PNG, SVG, JPG, or WebP image.');
          return;
        }
        if (file.size > 2 * 1024 * 1024) {
          setUploadError('Image file is too large (max 2 MB).');
          return;
        }
        setUploadError(null);
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            onChange(key, reader.result);
          }
        };
        reader.onerror = () => setUploadError('Could not read image file.');
        reader.readAsDataURL(file);
      };

      return (
        <div key={key} className="prop-row">
          <span>{label}</span>
          <div className="icon-upload-box">
            {currentUrl ? (
              <img src={currentUrl} alt="Custom icon preview" className="icon-upload-thumb" />
            ) : (
              <div className="icon-upload-thumb icon-upload-empty">SVG</div>
            )}
            <div className="icon-upload-actions">
              <button
                type="button"
                className="btn btn-secondary"
                style={{ height: 34, fontSize: 12 }}
                onClick={() => fileInputRefs.current[key]?.click()}
              >
                {currentUrl ? 'Replace…' : 'Upload…'}
              </button>
              {currentUrl && (
                <button
                  type="button"
                  className="btn-mini-del"
                  onClick={() => {
                    setUploadError(null);
                    onChange(key, '');
                  }}
                  title="Revert to built-in icon"
                >
                  Clear
                </button>
              )}
              <input
                ref={(el) => {
                  fileInputRefs.current[key] = el;
                }}
                type="file"
                accept="image/png,image/svg+xml,image/jpeg,image/webp"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleIconFile(file);
                  e.target.value = '';
                }}
              />
            </div>
          </div>
          {uploadError && <div className="download-error">{uploadError}</div>}
          <input
            type="text"
            value={currentUrl.startsWith('data:') ? '' : currentUrl}
            onChange={(e) => {
              setUploadError(null);
              onChange(key, e.target.value);
            }}
            placeholder={
              currentUrl.startsWith('data:')
                ? 'Uploaded image active (Clear to revert)'
                : 'Or paste image URL (PNG/SVG/WebP)…'
            }
          />
        </div>
      );
    }

    return (
      <label key={key} className="prop-row">
        <span>{label}</span>
        <input
          type="text"
          value={String(val ?? '')}
          onChange={(e) => onChange(key, e.target.value)}
        />
      </label>
    );
  };

  return (
    <div className="eg-accordion">
      {SECTION_META.map((sec) => {
        const fields = grouped[sec.id];
        if (fields.length === 0) return null;
        const isOpen = openSection === sec.id;
        return (
          <div key={sec.id} className={`eg-section ${isOpen ? 'is-open' : ''}`}>
            <button
              type="button"
              className="eg-section-header"
              onClick={() => toggleSection(sec.id)}
              aria-expanded={isOpen}
            >
              <span className="eg-section-title-wrap">
                <span>{sec.title}</span>
                <span className="eg-field-count">{fields.length}</span>
              </span>
              <span className="eg-chevron" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </button>
            {isOpen && (
              <div className="eg-section-body">
                {sec.id === 'colors' && onApplyBrandTheme && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-apply-theme"
                    onClick={onApplyBrandTheme}
                  >
                    Apply Brand Theme{brandThemeName ? ` (${brandThemeName})` : ''}
                  </button>
                )}
                {fields.map(([k, f]) => renderField(k, f))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
